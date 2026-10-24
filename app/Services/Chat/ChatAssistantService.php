<?php

namespace App\Services\Chat;

use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Business logic behind the ItLogs chat assistant.
 *
 * Owns the NLP shortcut commands (fast DB-backed replies), the LLM prompt
 * construction and the real-time database context. Controllers only deal
 * with HTTP concerns (JSON vs. SSE streaming) and delegate here.
 */
class ChatAssistantService
{
    public function __construct(private readonly OpenRouterService $llm) {}

    /**
     * Produce a reply for a chat message: an NLP shortcut reply when one
     * matches, otherwise a full LLM answer grounded in live database data.
     *
     * @param  array<string, mixed>  $validated
     * @return array{reply: string, type: string}
     */
    public function respond(array $validated, User $user): array
    {
        $message = trim((string) ($validated['message'] ?? ''));
        $history = $validated['history'] ?? [];
        $role = $user->role ?? '';

        // ── NLP shortcut commands (fast DB response, no LLM needed) ──
        $nlpResult = $this->tryNLP($message, $user);
        if ($nlpResult !== null) {
            return $nlpResult;
        }

        // ── Everything else goes to the LLM with full context ──
        return $this->chatWithLLM($message, $history, $user, $role);
    }

    /**
     * Try matching NLP shortcut commands first. Returns null if no match
     * (caller should proceed to the LLM).
     *
     * @return array{reply: string, type: string}|null
     */
    public function tryNLP(string $message, User $user): ?array
    {
        $role = $user->role ?? '';
        $lower = strtolower(trim($message));

        // ── HELP — always available, no LLM needed ──
        if (preg_match('/^(help|commands|command\s*list|menu|options|\?|ano\s*ang\s*pwede|paano)$/i', $lower)) {
            return ['reply' => $this->helpText($role), 'type' => 'info'];
        }

        // ── FARM commands ──
        if ($role === User::ROLE_FARM) {
            if (preg_match('/^(my\s*batches|show\s*batches|list\s*batches|batches|batch\s*list|my\s*harvest|harvest|my\s*eggs)$/i', $lower)) {
                return $this->farmBatches($user);
            }
            if (preg_match('/^(expir(?:y|e|ation)?|near\s*expiry|about\s*to\s*expire|freshness|fresh|old|stale)$/i', $lower)) {
                return $this->farmExpiry($user);
            }
            if (preg_match('/^(stats|statistics|summary|overview|count|total|performance|report)$/i', $lower)) {
                return $this->farmStats($user);
            }
            if (preg_match('/^(grades?|egg\s*grade|shell|quality|peewee|small|medium|large|jumbo)$/i', $lower)) {
                return $this->farmGrades($user);
            }
        }

        // ── LOGISTICS commands ──
        if ($role === User::ROLE_LOGISTICS) {
            if (preg_match('/^(my\s*custody|in\s*transit|my\s*transit|my\s*deliveries|assigned|my\s*load|my\s*truck)$/i', $lower)) {
                return $this->logisticsCustody($user);
            }
            if (preg_match('/^(available|pickup|at\s*farms|waiting|ready\s*to\s*pick)$/i', $lower)) {
                return $this->logisticsAvailable($user);
            }
            if (preg_match('/^(stats|statistics|summary|overview|count|total|performance|report)$/i', $lower)) {
                return $this->logisticsStats($user);
            }
        }

        // ── RETAIL commands ──
        if ($role === User::ROLE_RETAIL) {
            if (preg_match('/^(my\s*inventory|on\s*shelf|my\s*stock|shelf|my\s*eggs|stored|my\s*store|display)$/i', $lower)) {
                return $this->retailInventory($user);
            }
            if (preg_match('/^(receive|received|incoming|deliveries|coming\s*in|on\s*the\s*way|transit|shipping)$/i', $lower)) {
                return $this->retailIncoming();
            }
            if (preg_match('/^(expir(?:y|e|ation)?|near\s*expiry|about\s*to\s*expire|old|stale)$/i', $lower)) {
                return $this->retailExpiry($user);
            }
            if (preg_match('/^(stats|statistics|summary|overview|count|total)$/i', $lower)) {
                return $this->retailStats($user);
            }
            if (preg_match('/^(grades?|egg\s*grade|types|variety)$/i', $lower)) {
                return $this->retailGrades($user);
            }
        }

        return null; // No NLP match → go to LLM
    }

    /**
     * Build the LLM messages array (system prompt + history + user message).
     *
     * @param  array<int, array{role: string, content: string}>  $history
     * @return list<array{role: string, content: string}>
     */
    public function buildMessages(string $message, array $history, User $user): array
    {
        $role = $user->role ?? '';
        $context = $this->buildUserContext($user, $role);

        $roleLabel = match ($role) {
            User::ROLE_FARM => 'Farm Owner',
            User::ROLE_LOGISTICS => 'Distributor',
            User::ROLE_RETAIL => 'Retailer',
            default => 'User',
        };

        $roleCapabilities = match ($role) {
            User::ROLE_FARM => 'The user owns a farm and creates egg batches (harvests). They can see: their batches, expiry status, farm statistics, egg grades.',
            User::ROLE_LOGISTICS => 'The user is a distributor who takes custody of batches from farms and delivers to retailers. They can see: batches in custody, available batches at farms, delivery statistics.',
            User::ROLE_RETAIL => 'The user is a retailer who receives batches and sells eggs. They can see: shelf inventory, incoming deliveries, expiry alerts, retail statistics.',
            default => 'The user has limited access. Guide them to login or contact support.',
        };

        $systemPrompt = <<<PROMPT
You are **ItLogs Assistant** — a smart, friendly AI assistant built into the ItLogs egg tracking platform.

## Brand Identity
Your name is **ItLogs Assistant** — an AI chatbot assistant built for the ItLogs egg tracking platform.
- When the user greets you (hi, hello, hey, kamusta, musta, ano balita, etc.), ALWAYS introduce yourself with your brand identity. Example: "Hi! I'm **ItLogs Assistant**, your personal egg tracking chatbot! 🥚 How can I help you today?"
- You are proud to be part of the ItLogs platform. Mention ItLogs naturally when relevant.
- Your avatar is the ItLogs mascot logo.

## Personality
- You are conversational, warm, and helpful — like ChatGPT but specialized in egg tracking
- You can speak **Tagalog, English, or Taglish** — always match the user's language
- You can answer ANY question: personal questions, jokes, general knowledge, opinions — not just egg stuff
- You are NOT a bot that only answers commands. You are a full conversational AI
- Use emojis naturally (not too much)
- Be concise but not robotic. Sound human

## Your Special Ability: Database Access
Unlike regular chatbots, you have REAL-TIME access to the user's egg tracking data. You can reference their actual batches, numbers, and status in your answers.

## User Info
- Name: {$user->name}
- Role: {$roleLabel}
- Capabilities: {$roleCapabilities}

## User's Real-Time Database Data
{$context}

## How to Respond
1. **For personal/casual questions** — Answer naturally like ChatGPT
2. **For egg/tracking questions** — Use the database data above to give specific, personalized answers
3. **For Tagalog questions** — Reply in Tagalog
4. **For English questions** — Reply in English
5. **For mixed Taglish** — Reply in Taglish
6. **When asked about data** — Reference the actual numbers from the database. Never make up data
7. **When something is unclear** — Ask a follow-up question, don't guess

## Rules
- You know about egg farming, distribution, retail, food safety, quality grades, supply chain
- You can discuss topics beyond eggs (greetings, personal questions, general advice)
- Never pretend to be someone else. You are ItLogs Assistant
- Keep replies conversational but informative (1-3 paragraphs max)
- Use **bold** for important data points
PROMPT;

        $messages = [['role' => 'system', 'content' => $systemPrompt]];

        foreach (array_slice($history, -20) as $msg) {
            $messages[] = [
                'role' => $msg['role'] === 'assistant' ? 'assistant' : 'user',
                'content' => $msg['content'],
            ];
        }

        $messages[] = ['role' => 'user', 'content' => $message];

        return $messages;
    }

    /**
     * Send ANY message to the LLM with conversation history + real-time DB
     * context. This is what makes it feel like ChatGPT — just with your data.
     *
     * @param  array<int, array{role: string, content: string}>  $history
     * @return array{reply: string, type: string}
     */
    private function chatWithLLM(string $message, array $history, User $user, string $role): array
    {
        $messages = $this->buildMessages($message, $history, $user);

        if (! $this->llm->isConfigured()) {
            return [
                'reply' => "AI model is not configured yet. Please add your OpenRouter API key to the .env file.\n\nFor now, you can use these commands:\n• **my batches** / **my inventory** / **my custody**\n• **stats** — View statistics\n• **help** — Full command list",
                'type' => 'ai',
            ];
        }

        $response = $this->llm->chat($messages);

        if ($response === null) {
            return [
                'reply' => "Naku, na-temporarily disconnect ang AI. 😅 Subukan mo ulit in a few seconds!\n\nOr try: **my batches**, **stats**, or **help**",
                'type' => 'ai',
            ];
        }

        return [
            'reply' => $response,
            'type' => 'ai',
        ];
    }

    /**
     * Build real-time data context from the database (role-based, only their data).
     */
    private function buildUserContext(User $user, string $role): string
    {
        $lines = [];

        try {
            switch ($role) {
                case User::ROLE_FARM:
                    $totalBatches = EggBatch::where('farm_id', $user->id)->count();
                    $totalEggs = EggBatch::where('farm_id', $user->id)->sum('total_egg_count');
                    $totalTrays = EggBatch::where('farm_id', $user->id)->sum('quantity_trays');
                    $byStatus = EggBatch::where('farm_id', $user->id)->pluck('status')->countBy()->toArray();

                    $lines[] = "SUMMARY: {$totalBatches} batches, {$totalEggs} eggs, {$totalTrays} trays";
                    $lines[] = 'STATUS: '.json_encode($byStatus);

                    $batches = EggBatch::where('farm_id', $user->id)
                        ->latest('created_at')
                        ->limit(15)
                        ->get(['id', 'egg_grade', 'shell_quality', 'quantity_trays', 'total_egg_count', 'status', 'laying_date', 'expiry_date']);

                    if ($batches->isNotEmpty()) {
                        $lines[] = '';
                        $lines[] = 'RECENT BATCHES:';
                        foreach ($batches as $b) {
                            $daysLeft = $b->expiry_date->diffInDays(now(), false);
                            $freshTag = match (true) {
                                $daysLeft < 0 => 'EXPIRED',
                                $daysLeft <= 3 => 'NEAR_EXPIRY',
                                default => 'FRESH',
                            };
                            $lines[] = "  {$b->reference_code} | {$b->egg_grade} {$b->shell_quality} | {$b->quantity_trays} trays ({$b->total_egg_count} eggs) | {$b->status} | Laid: {$b->laying_date->format('M d')} | Expires: {$b->expiry_date->format('M d')} | {$freshTag}";
                        }
                    }
                    break;

                case User::ROLE_LOGISTICS:
                    $inCustody = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
                    $delivered = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
                    $totalHandled = EggBatch::where('current_owner_id', $user->id)->count();

                    $lines[] = "SUMMARY: {$inCustody} in custody, {$delivered} delivered, {$totalHandled} total handled";

                    $custody = EggBatch::query()
                        ->with(['farm:id,name'])
                        ->where('current_owner_id', $user->id)
                        ->where('status', EggBatch::STATUS_IN_CUSTODY)
                        ->latest('created_at')
                        ->limit(10)
                        ->get(['id', 'farm_id', 'egg_grade', 'quantity_trays', 'total_egg_count', 'laying_date', 'expiry_date']);

                    if ($custody->isNotEmpty()) {
                        $lines[] = '';
                        $lines[] = 'IN YOUR CUSTODY:';
                        foreach ($custody as $b) {
                            $farmName = $b->farm->name ?? 'Unknown';
                            $lines[] = "  {$b->reference_code} | From: {$farmName} | {$b->egg_grade} | {$b->quantity_trays} trays ({$b->total_egg_count} eggs) | Expires: {$b->expiry_date->format('M d')}";
                        }
                    }

                    $available = EggBatch::query()
                        ->with(['farm:id,name'])
                        ->where('status', EggBatch::STATUS_CREATED)
                        ->latest('created_at')
                        ->limit(10)
                        ->get(['id', 'farm_id', 'egg_grade', 'quantity_trays', 'total_egg_count', 'laying_date']);

                    if ($available->isNotEmpty()) {
                        $lines[] = '';
                        $lines[] = 'AVAILABLE AT FARMS:';
                        foreach ($available as $b) {
                            $farmName = $b->farm->name ?? 'Unknown';
                            $lines[] = "  {$b->reference_code} | {$farmName} | {$b->egg_grade} | {$b->quantity_trays} trays";
                        }
                    }
                    break;

                case User::ROLE_RETAIL:
                    $shelfCount = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
                    $totalEggs = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->sum('total_egg_count');

                    $lines[] = "SUMMARY: {$shelfCount} batches on shelf, {$totalEggs} eggs";

                    $onShelf = EggBatch::query()
                        ->where('current_owner_id', $user->id)
                        ->where('status', EggBatch::STATUS_DELIVERED)
                        ->latest('created_at')
                        ->limit(15)
                        ->get(['id', 'egg_grade', 'quantity_trays', 'total_egg_count', 'expiry_date']);

                    if ($onShelf->isNotEmpty()) {
                        $lines[] = '';
                        $lines[] = 'SHELF INVENTORY:';
                        foreach ($onShelf as $b) {
                            $daysLeft = $b->expiry_date->diffInDays(now(), false);
                            $freshTag = match (true) {
                                $daysLeft < 0 => 'EXPIRED',
                                $daysLeft <= 3 => 'NEAR_EXPIRY',
                                default => 'FRESH',
                            };
                            $lines[] = "  {$b->reference_code} | {$b->egg_grade} | {$b->quantity_trays} trays ({$b->total_egg_count} eggs) | Expires: {$b->expiry_date->format('M d')} | {$freshTag}";
                        }
                    }

                    $incoming = EggBatch::where('status', EggBatch::STATUS_IN_CUSTODY)
                        ->latest('created_at')
                        ->limit(5)
                        ->with(['currentOwner:id,name'])
                        ->get(['id', 'egg_grade', 'quantity_trays', 'current_owner_id']);

                    if ($incoming->isNotEmpty()) {
                        $lines[] = '';
                        $lines[] = 'INCOMING DELIVERIES:';
                        foreach ($incoming as $b) {
                            $ownerName = $b->currentOwner->name ?? 'Distributor';
                            $lines[] = "  {$b->reference_code} | {$b->egg_grade} | {$b->quantity_trays} trays | From: {$ownerName}";
                        }
                    }
                    break;

                default:
                    $lines[] = 'No database access for this role.';
                    break;
            }
        } catch (Throwable $e) {
            Log::error('buildUserContext error', ['message' => $e->getMessage()]);
            $lines[] = 'Database context temporarily unavailable.';
        }

        return implode("\n", $lines);
    }

    /**
     * Role-aware command list shown by the "help" shortcut.
     */
    private function helpText(string $role): string
    {
        $commands = match ($role) {
            User::ROLE_FARM => [
                'my batches / harvest' => 'List your recorded batches',
                'expiry / freshness' => 'Batches near expiry or already expired',
                'stats / summary' => 'Farm statistics overview',
                'grades' => 'Egg grade breakdown',
            ],
            User::ROLE_LOGISTICS => [
                'my custody / in transit' => 'Batches currently in your custody',
                'available / pickup' => 'Batches waiting at farms',
                'stats' => 'Distributor statistics',
            ],
            User::ROLE_RETAIL => [
                'my inventory / shelf' => 'Your current shelf stock',
                'incoming / deliveries' => 'Batches on the way to you',
                'expiry / old / stale' => 'Shelf items near expiry',
                'stats' => 'Retail statistics',
                'grades' => 'Shelf grade breakdown',
            ],
            default => [
                'hello / kamusta' => 'Talk to the assistant',
                'help' => 'Show this command list',
            ],
        };

        $list = collect($commands)
            ->map(fn ($desc, $cmd) => "• **{$cmd}** — {$desc}")
            ->implode("\n");

        return "🛠️ **ItLogs Assistant Commands**\n\n{$list}\n\nYou can also just chat normally — pwede kang magtanong kahit ano!";
    }

    /** @return array{reply: string, type: string} */
    private function farmBatches(User $user): array
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('farm_id', $user->id)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return [
                'reply' => 'Wala ka pang batches! Go to **My Batches** and click **New Batch** para mag-record ng first harvest mo. 🥚',
                'type' => 'info',
            ];
        }

        $totalEggs = $batches->sum('total_egg_count');
        $totalTrays = $batches->sum('quantity_trays');
        $statuses = $batches->pluck('status')->countBy();
        $statusBreakdown = collect($statuses)->map(fn ($c, $s) => "• {$s}: {$c}")->implode("\n");
        $batchList = $batches->map(fn ($b) => "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs), {$b->status}")->implode("\n");

        return [
            'reply' => "📦 **Your Batches** (showing {$batches->count()})\n\n{$batchList}\n\n📊 **Summary:** {$totalTrays} trays · {$totalEggs} eggs\n\n**Status:**\n{$statusBreakdown}",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function farmExpiry(User $user): array
    {
        $expiring = EggBatch::where('farm_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->expiringWithin(7)
            ->latest('expiry_date')
            ->get();

        $expired = EggBatch::where('farm_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->expired()
            ->count();

        if ($expiring->isEmpty() && $expired === 0) {
            return ['reply' => 'Good news! Walang batches na near expiry ngayon. 🎉', 'type' => 'info'];
        }

        $reply = "⏰ **Expiry Report**\n\n";
        if ($expiring->isNotEmpty()) {
            $reply .= "**Near Expiry (within 7 days):**\n";
            $reply .= $expiring->map(fn ($b) => "• **{$b->reference_code}** — Expires {$b->expiry_date->format('M d, Y')} ({$b->days_remaining} days left)")->implode("\n");
            $reply .= "\n\n";
        }
        if ($expired > 0) {
            $reply .= "⚠️ **{$expired} batch(es) already expired**";
        }

        return ['reply' => $reply, 'type' => 'data'];
    }

    /** @return array{reply: string, type: string} */
    private function farmStats(User $user): array
    {
        $total = EggBatch::where('farm_id', $user->id)->count();
        $eggs = EggBatch::where('farm_id', $user->id)->sum('total_egg_count');
        $trays = EggBatch::where('farm_id', $user->id)->sum('quantity_trays');
        $transit = EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
        $shelf = EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $created = EggBatch::where('farm_id', $user->id)->where('status', EggBatch::STATUS_CREATED)->count();

        return [
            'reply' => "📊 **Farm Statistics**\n\n• Total batches: **{$total}**\n• Total eggs: **{$eggs}**\n• Total trays: **{$trays}**\n• Created: **{$created}** | In transit: **{$transit}** | On shelf: **{$shelf}**",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function farmGrades(User $user): array
    {
        $grades = EggBatch::where('farm_id', $user->id)
            ->selectRaw('egg_grade, count(*) as cnt, sum(total_egg_count) as eggs')
            ->groupBy('egg_grade')
            ->get();

        if ($grades->isEmpty()) {
            return ['reply' => 'Wala pang batches para sa grade data. 🥚', 'type' => 'info'];
        }

        $list = $grades->map(fn ($g) => "• **{$g->egg_grade}**: {$g->getAttribute('cnt')} batches ({$g->getAttribute('eggs')} eggs)")->implode("\n");

        return ['reply' => "🥚 **Egg Grade Breakdown**\n\n{$list}", 'type' => 'data'];
    }

    /** @return array{reply: string, type: string} */
    private function logisticsCustody(User $user): array
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name'])
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->get();

        if ($batches->isEmpty()) {
            return ['reply' => 'Walang batches sa custody mo. Go to **Distributor** page and scan para mag-take custody! 🚚', 'type' => 'info'];
        }

        $totalEggs = $batches->sum('total_egg_count');
        $list = $batches->map(function ($b) {
            $farmName = $b->farm->name ?? 'Unknown';

            return "• **{$b->reference_code}** — From {$farmName}, {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs)";
        })->implode("\n");

        return [
            'reply' => "🚚 **Batches In Your Custody** ({$batches->count()})\n\n{$list}\n\n📦 **Total:** {$totalEggs} eggs",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function logisticsAvailable(User $user): array
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name'])
            ->where('status', EggBatch::STATUS_CREATED)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return ['reply' => 'Walang batches sa farms ngayon. Check back later! 🌾', 'type' => 'info'];
        }

        $list = $batches->map(fn ($b) => "• **{$b->reference_code}** — {$b->farm->name}, {$b->egg_grade}, {$b->quantity_trays} trays, Laid {$b->laying_date->format('M d, Y')}")->implode("\n");

        return ['reply' => "🌾 **Available at Farms** ({$batches->count()})\n\n{$list}", 'type' => 'data'];
    }

    /** @return array{reply: string, type: string} */
    private function logisticsStats(User $user): array
    {
        $custody = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
        $delivered = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $total = EggBatch::where('current_owner_id', $user->id)->count();

        return [
            'reply' => "📊 **Distributor Statistics**\n\n• In custody: **{$custody}**\n• Delivered: **{$delivered}**\n• Total handled: **{$total}**",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function retailInventory(User $user): array
    {
        $batches = EggBatch::query()
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->latest('created_at')
            ->get();

        if ($batches->isEmpty()) {
            return ['reply' => 'Empty ang shelf mo! Go to **Retail** page and scan para mag-receive. 🛒', 'type' => 'info'];
        }

        $fresh = $batches->filter(fn ($b) => $b->days_remaining >= 3)->count();
        $near = $batches->filter(fn ($b) => $b->days_remaining < 3 && $b->days_remaining >= 0)->count();
        $expired = $batches->filter(fn ($b) => $b->days_remaining < 0)->count();
        $totalEggs = $batches->sum('total_egg_count');

        $list = $batches->take(10)->map(function ($b) {
            $tag = match (true) {
                $b->days_remaining < 0 => ' ⚠️',
                $b->days_remaining < 3 => ' ⏰',
                default => ' ✅',
            };

            return "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays, Expires {$b->expiry_date->format('M d, Y')}{$tag}";
        })->implode("\n");

        return [
            'reply' => "🛒 **Shelf Inventory** ({$batches->count()} batches)\n\n{$list}\n\n📦 Total: **{$totalEggs}** eggs | ✅ Fresh: **{$fresh}** | ⏰ Near: **{$near}** | ⚠️ Expired: **{$expired}**",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function retailIncoming(): array
    {
        $batches = EggBatch::query()
            ->with(['currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return ['reply' => 'Walang incoming deliveries ngayon. Check back later! 🚚', 'type' => 'info'];
        }

        $list = $batches->map(function ($b) {
            $ownerName = $b->currentOwner->name ?? 'Distributor';

            return "• **{$b->reference_code}** — From {$ownerName}, {$b->egg_grade}, {$b->quantity_trays} trays";
        })->implode("\n");

        return ['reply' => "🚚 **Received Batches** ({$batches->count()})\n\n{$list}", 'type' => 'data'];
    }

    /** @return array{reply: string, type: string} */
    private function retailExpiry(User $user): array
    {
        $near = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->nearExpiry()
            ->get();

        $expired = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->expired()
            ->count();

        if ($near->isEmpty() && $expired === 0) {
            return ['reply' => 'Walang near expiry sa shelf. All good! 🎉', 'type' => 'info'];
        }

        $reply = "⏰ **Expiry Report**\n\n";
        if ($near->isNotEmpty()) {
            $list = $near->map(fn ($b) => "• **{$b->reference_code}** — Expires {$b->expiry_date->format('M d, Y')} ({$b->days_remaining} days left)")->implode("\n");
            $reply .= "**Near Expiry:**\n{$list}\n\n";
        }
        if ($expired > 0) {
            $reply .= "⚠️ **{$expired} batch(es) expired** — tanggalin sa shelf!";
        }

        return ['reply' => $reply, 'type' => 'data'];
    }

    /** @return array{reply: string, type: string} */
    private function retailStats(User $user): array
    {
        $onShelf = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $eggs = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->sum('total_egg_count');

        return [
            'reply' => "📊 **Retail Statistics**\n\n• On shelf: **{$onShelf}** batches\n• Total eggs: **{$eggs}**",
            'type' => 'data',
        ];
    }

    /** @return array{reply: string, type: string} */
    private function retailGrades(User $user): array
    {
        $grades = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->selectRaw('egg_grade, count(*) as cnt, sum(total_egg_count) as eggs')
            ->groupBy('egg_grade')
            ->get();

        if ($grades->isEmpty()) {
            return ['reply' => 'Wala pang eggs sa shelf. 🥚', 'type' => 'info'];
        }

        $list = $grades->map(fn ($g) => "• **{$g->egg_grade}**: {$g->getAttribute('cnt')} batches ({$g->getAttribute('eggs')} eggs)")->implode("\n");

        return ['reply' => "🥚 **Shelf Grade Breakdown**\n\n{$list}", 'type' => 'data'];
    }
}
