<?php

namespace App\Http\Controllers;

use App\Models\EggBatch;
use App\Services\OpenRouterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

class ChatController extends Controller
{
    protected OpenRouterService $llm;

    public function __construct(OpenRouterService $llm)
    {
        $this->llm = $llm;
    }

    /**
     * ChatGPT-like endpoint: accepts conversation history, sends to LLM with DB context.
     */
    public function handle(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'message' => ['required', 'string', 'max:500'],
                'history' => ['sometimes', 'array', 'max:20'],
                'history.*.role' => ['required_with:history', 'string', 'in:user,assistant'],
                'history.*.content' => ['required_with:history', 'string', 'max:2000'],
            ]);

            $message = trim($request->input('message', ''));
            $history = $request->input('history', []);
            $user = $request->user();
            $role = $user->role ?? 'AUDITOR';

            // ── NLP shortcut commands (fast DB response, no LLM needed) ──
            $nlpResult = $this->tryNLPCommand($message, $role, $user);
            if ($nlpResult !== null) {
                return $nlpResult;
            }

            // ── Everything else goes to the LLM with full context ──
            return $this->chatWithLLM($message, $history, $user, $role);

        } catch (Throwable $e) {
            Log::error('ChatController error', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response()->json([
                'reply' => "Naku, may naging problema sandali. 😅 Subukan mo ulit or type **help** para makita ang mga commands.",
                'type' => 'error',
            ]);
        }
    }

    /**
     * Streaming endpoint — text appears word-by-word via Server-Sent Events.
     */
    public function stream(Request $request): StreamedResponse
    {
        $request->validate([
            'message' => ['required', 'string', 'max:500'],
            'history' => ['sometimes', 'array', 'max:20'],
            'history.*.role' => ['required_with:history', 'string', 'in:user,assistant'],
            'history.*.content' => ['required_with:history', 'string', 'max:2000'],
        ]);

        $message = trim($request->input('message', ''));
        $history = $request->input('history', []);
        $user = $request->user();
        $role = $user->role ?? 'AUDITOR';

        // NLP commands don't need streaming — return as JSON event
        $nlpResult = $this->tryNLPCommand($message, $role, $user);
        if ($nlpResult !== null) {
            $nlpData = json_decode($nlpResult->getContent(), true);

            return response()->stream(function () use ($nlpData) {
                echo "data: " . json_encode(['type' => 'nlp', 'reply' => $nlpData['reply']]) . "\n\n";
                echo "data: [DONE]\n\n";
                ob_flush();
                flush();
            }, 200, [
                'Content-Type' => 'text/event-stream',
                'Cache-Control' => 'no-cache',
                'X-Accel-Buffering' => 'no',
            ]);
        }

        // Build LLM messages
        $llmMessages = $this->buildLLMMessages($message, $history, $user, $role);

        if (! $this->llm->isConfigured()) {
            $fallback = "AI model is not configured yet. Please add your OpenRouter API key to the .env file.";

            return response()->stream(function () use ($fallback) {
                echo "data: " . json_encode(['type' => 'chunk', 'content' => $fallback]) . "\n\n";
                echo "data: [DONE]\n\n";
                ob_flush();
                flush();
            }, 200, [
                'Content-Type' => 'text/event-stream',
                'Cache-Control' => 'no-cache',
                'X-Accel-Buffering' => 'no',
            ]);
        }

        return response()->stream(function () use ($llmMessages) {
            try {
                $this->llm->streamToOutput($llmMessages);
            } catch (Throwable $e) {
                Log::error('Stream error', ['message' => $e->getMessage()]);
                echo "data: " . json_encode(['type' => 'chunk', 'content' => "\n\nNaku, may problema sandali. 😅 Subukan mo ulit!"]) . "\n\n";
                echo "data: [DONE]\n\n";
                ob_flush();
                flush();
            }
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    /**
     * Build the LLM messages array (system prompt + history + user message).
     */
    private function buildLLMMessages(string $message, array $history, $user, string $role): array
    {
        $context = $this->buildUserContext($user, $role);

        $roleLabel = match ($role) {
            'FARM' => 'Farm Owner',
            'LOGISTICS' => 'Distributor',
            'RETAIL' => 'Retailer',
            default => 'User',
        };

        $roleCapabilities = match ($role) {
            'FARM' => 'The user owns a farm and creates egg batches (harvests). They can see: their batches, expiry status, farm statistics, egg grades.',
            'LOGISTICS' => 'The user is a distributor who takes custody of batches from farms and delivers to retailers. They can see: batches in custody, available batches at farms, delivery statistics.',
            'RETAIL' => 'The user is a retailer who receives batches and sells eggs. They can see: shelf inventory, incoming deliveries, expiry alerts, retail statistics.',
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
     * Try matching NLP shortcut commands first. Returns null if no match (proceed to LLM).
     */
    private function tryNLPCommand(string $message, string $role, $user): ?JsonResponse
    {
        $lower = strtolower(trim($message));

        // ── FARM commands ──
        if ($role === 'FARM') {
            if (preg_match('/^(my\s*batches|show\s*batches|list\s*batches|batches|batch\s*list|my\s*harvest|harvest|my\s*eggs)$/i', $lower)) {
                return $this->farmBatches($user);
            }
            if (preg_match('/^(expir|near\s*expiry|about\s*to\s*expire|freshness|fresh|old|stale)$/i', $lower)) {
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
        if ($role === 'LOGISTICS') {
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
        if ($role === 'RETAIL') {
            if (preg_match('/^(my\s*inventory|on\s*shelf|my\s*stock|shelf|my\s*eggs|stored|my\s*store|display)$/i', $lower)) {
                return $this->retailInventory($user);
            }
            if (preg_match('/^(incoming|deliveries|coming\s*in|on\s*the\s*way|transit|shipping)$/i', $lower)) {
                return $this->retailIncoming();
            }
            if (preg_match('/^(expir|near\s*expiry|about\s*to\s*expire|old|stale)$/i', $lower)) {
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
     * Send ANY message to the LLM with conversation history + real-time DB context.
     * This is what makes it feel like ChatGPT — just with your data.
     */
    private function chatWithLLM(string $message, array $history, $user, string $role): JsonResponse
    {
        $messages = $this->buildLLMMessages($message, $history, $user, $role);

        if (! $this->llm->isConfigured()) {
            return response()->json([
                'reply' => "AI model is not configured yet. Please add your OpenRouter API key to the .env file.\n\nFor now, you can use these commands:\n• **my batches** / **my inventory** / **my custody**\n• **stats** — View statistics\n• **help** — Full command list",
                'type' => 'ai',
            ]);
        }

        $response = $this->llm->chat($messages);

        if ($response === null) {
            return response()->json([
                'reply' => "Naku, na-temporarily disconnect ang AI. 😅 Subukan mo ulit in a few seconds!\n\nOr try: **my batches**, **stats**, or **help**",
                'type' => 'ai',
            ]);
        }

        return response()->json([
            'reply' => $response,
            'type' => 'ai',
        ]);
    }

    /**
     * Build real-time data context from the database (role-based, only their data).
     */
    private function buildUserContext($user, string $role): string
    {
        $lines = [];

        try {
            switch ($role) {
                case 'FARM':
                    $totalBatches = EggBatch::where('farm_id', $user->id)->count();
                    $totalEggs = EggBatch::where('farm_id', $user->id)->sum('total_egg_count');
                    $totalTrays = EggBatch::where('farm_id', $user->id)->sum('quantity_trays');
                    $byStatus = EggBatch::where('farm_id', $user->id)->pluck('status')->countBy()->toArray();

                    $lines[] = "SUMMARY: {$totalBatches} batches, {$totalEggs} eggs, {$totalTrays} trays";
                    $lines[] = "STATUS: " . json_encode($byStatus);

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

                case 'LOGISTICS':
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
                            $farmName = $b->farm?->name ?? 'Unknown';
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
                            $farmName = $b->farm?->name ?? 'Unknown';
                            $lines[] = "  {$b->reference_code} | {$farmName} | {$b->egg_grade} | {$b->quantity_trays} trays";
                        }
                    }
                    break;

                case 'RETAIL':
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
                            $ownerName = $b->currentOwner?->name ?? 'Distributor';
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

    // ═══════════════════════════════════════════
    // NLP Command Shortcuts (fast DB responses)
    // ═══════════════════════════════════════════

    private function farmBatches($user): JsonResponse
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name', 'currentOwner:id,name'])
            ->where('farm_id', $user->id)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return response()->json([
                'reply' => "Wala ka pang batches! Go to **My Batches** and click **New Batch** para mag-record ng first harvest mo. 🥚",
                'type' => 'info',
            ]);
        }

        $totalEggs = $batches->sum('total_egg_count');
        $totalTrays = $batches->sum('quantity_trays');
        $statuses = $batches->pluck('status')->countBy();
        $statusBreakdown = collect($statuses)->map(fn ($c, $s) => "• {$s}: {$c}")->implode("\n");
        $batchList = $batches->map(fn ($b) => "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs), {$b->status}")->implode("\n");

        return response()->json([
            'reply' => "📦 **Your Batches** (showing {$batches->count()})\n\n{$batchList}\n\n📊 **Summary:** {$totalTrays} trays · {$totalEggs} eggs\n\n**Status:**\n{$statusBreakdown}",
            'type' => 'data',
        ]);
    }

    private function farmExpiry($user): JsonResponse
    {
        $expiring = EggBatch::where('farm_id', $user->id)
            ->where('expiry_date', '>=', now()->toDateString())
            ->where('expiry_date', '<', now()->addDays(7)->toDateString())
            ->where('status', 'ON_SHELF')
            ->latest('expiry_date')
            ->get();

        $expired = EggBatch::where('farm_id', $user->id)
            ->where('expiry_date', '<', now()->toDateString())
            ->where('status', 'ON_SHELF')
            ->count();

        if ($expiring->isEmpty() && $expired === 0) {
            return response()->json(['reply' => "Good news! Walang batches na near expiry ngayon. 🎉", 'type' => 'info']);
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

        return response()->json(['reply' => $reply, 'type' => 'data']);
    }

    private function farmStats($user): JsonResponse
    {
        $total = EggBatch::where('farm_id', $user->id)->count();
        $eggs = EggBatch::where('farm_id', $user->id)->sum('total_egg_count');
        $trays = EggBatch::where('farm_id', $user->id)->sum('quantity_trays');
        $transit = EggBatch::where('farm_id', $user->id)->where('status', 'IN_TRANSIT')->count();
        $shelf = EggBatch::where('farm_id', $user->id)->where('status', 'ON_SHELF')->count();
        $created = EggBatch::where('farm_id', $user->id)->where('status', 'CREATED')->count();

        return response()->json([
            'reply' => "📊 **Farm Statistics**\n\n• Total batches: **{$total}**\n• Total eggs: **{$eggs}**\n• Total trays: **{$trays}**\n• Created: **{$created}** | In transit: **{$transit}** | On shelf: **{$shelf}**",
            'type' => 'data',
        ]);
    }

    private function farmGrades($user): JsonResponse
    {
        $grades = EggBatch::where('farm_id', $user->id)
            ->selectRaw('egg_grade, count(*) as cnt, sum(total_egg_count) as eggs')
            ->groupBy('egg_grade')
            ->get();

        if ($grades->isEmpty()) {
            return response()->json(['reply' => "Wala pang batches para sa grade data. 🥚", 'type' => 'info']);
        }

        $list = $grades->map(fn ($g) => "• **{$g->egg_grade}**: {$g->cnt} batches ({$g->eggs} eggs)")->implode("\n");
        return response()->json(['reply' => "🥚 **Egg Grade Breakdown**\n\n{$list}", 'type' => 'data']);
    }

    private function logisticsCustody($user): JsonResponse
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name'])
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->get();

        if ($batches->isEmpty()) {
            return response()->json(['reply' => "Walang batches sa custody mo. Go to **Distributor** page and scan para mag-take custody! 🚚", 'type' => 'info']);
        }

        $totalEggs = $batches->sum('total_egg_count');
        $list = $batches->map(function ($b) {
            $farmName = $b->farm?->name ?? 'Unknown';
            return "• **{$b->reference_code}** — From {$farmName}, {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs)";
        })->implode("\n");

        return response()->json([
            'reply' => "🚚 **Batches In Your Custody** ({$batches->count()})\n\n{$list}\n\n📦 **Total:** {$totalEggs} eggs",
            'type' => 'data',
        ]);
    }

    private function logisticsAvailable($user): JsonResponse
    {
        $batches = EggBatch::query()
            ->with(['farm:id,name'])
            ->where('status', EggBatch::STATUS_CREATED)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return response()->json(['reply' => "Walang batches sa farms ngayon. Check back later! 🌾", 'type' => 'info']);
        }

        $list = $batches->map(fn ($b) => "• **{$b->reference_code}** — {$b->farm?->name}, {$b->egg_grade}, {$b->quantity_trays} trays, Laid {$b->laying_date->format('M d, Y')}")->implode("\n");
        return response()->json(['reply' => "🌾 **Available at Farms** ({$batches->count()})\n\n{$list}", 'type' => 'data']);
    }

    private function logisticsStats($user): JsonResponse
    {
        $custody = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_IN_CUSTODY)->count();
        $delivered = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $total = EggBatch::where('current_owner_id', $user->id)->count();

        return response()->json([
            'reply' => "📊 **Distributor Statistics**\n\n• In custody: **{$custody}**\n• Delivered: **{$delivered}**\n• Total handled: **{$total}**",
            'type' => 'data',
        ]);
    }

    private function retailInventory($user): JsonResponse
    {
        $batches = EggBatch::query()
            ->where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->latest('created_at')
            ->get();

        if ($batches->isEmpty()) {
            return response()->json(['reply' => "Empty ang shelf mo! Go to **Retail** page and scan para mag-receive. 🛒", 'type' => 'info']);
        }

        $fresh = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining >= 3)->count();
        $near = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining < 3 && $b->days_remaining >= 0)->count();
        $expired = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining < 0)->count();
        $totalEggs = $batches->sum('total_egg_count');

        $list = $batches->take(10)->map(function ($b) {
            $tag = match (true) {
                $b->days_remaining === null => '',
                $b->days_remaining < 0 => ' ⚠️',
                $b->days_remaining < 3 => ' ⏰',
                default => ' ✅',
            };
            return "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays, Expires {$b->expiry_date->format('M d, Y')}{$tag}";
        })->implode("\n");

        return response()->json([
            'reply' => "🛒 **Shelf Inventory** ({$batches->count()} batches)\n\n{$list}\n\n📦 Total: **{$totalEggs}** eggs | ✅ Fresh: **{$fresh}** | ⏰ Near: **{$near}** | ⚠️ Expired: **{$expired}**",
            'type' => 'data',
        ]);
    }

    private function retailIncoming(): JsonResponse
    {
        $batches = EggBatch::query()
            ->with(['currentOwner:id,name'])
            ->where('status', EggBatch::STATUS_IN_CUSTODY)
            ->latest('created_at')
            ->limit(10)
            ->get();

        if ($batches->isEmpty()) {
            return response()->json(['reply' => "Walang incoming deliveries ngayon. Check back later! 🚚", 'type' => 'info']);
        }

        $list = $batches->map(function ($b) {
            $ownerName = $b->currentOwner?->name ?? 'Distributor';
            return "• **{$b->reference_code}** — From {$ownerName}, {$b->egg_grade}, {$b->quantity_trays} trays";
        })->implode("\n");
        return response()->json(['reply' => "🚚 **Incoming Deliveries** ({$batches->count()})\n\n{$list}", 'type' => 'data']);
    }

    private function retailExpiry($user): JsonResponse
    {
        $near = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->where('expiry_date', '>=', now()->toDateString())
            ->where('expiry_date', '<', now()->addDays(3)->toDateString())
            ->get();

        $expired = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->where('expiry_date', '<', now()->toDateString())
            ->count();

        if ($near->isEmpty() && $expired === 0) {
            return response()->json(['reply' => "Walang near expiry sa shelf. All good! 🎉", 'type' => 'info']);
        }

        $reply = "⏰ **Expiry Report**\n\n";
        if ($near->isNotEmpty()) {
            $list = $near->map(fn ($b) => "• **{$b->reference_code}** — Expires {$b->expiry_date->format('M d, Y')} ({$b->days_remaining} days left)")->implode("\n");
            $reply .= "**Near Expiry:**\n{$list}\n\n";
        }
        if ($expired > 0) {
            $reply .= "⚠️ **{$expired} batch(es) expired** — tanggalin sa shelf!";
        }

        return response()->json(['reply' => $reply, 'type' => 'data']);
    }

    private function retailStats($user): JsonResponse
    {
        $onShelf = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->count();
        $eggs = EggBatch::where('current_owner_id', $user->id)->where('status', EggBatch::STATUS_DELIVERED)->sum('total_egg_count');

        return response()->json([
            'reply' => "📊 **Retail Statistics**\n\n• On shelf: **{$onShelf}** batches\n• Total eggs: **{$eggs}**",
            'type' => 'data',
        ]);
    }

    private function retailGrades($user): JsonResponse
    {
        $grades = EggBatch::where('current_owner_id', $user->id)
            ->where('status', EggBatch::STATUS_DELIVERED)
            ->selectRaw('egg_grade, count(*) as cnt, sum(total_egg_count) as eggs')
            ->groupBy('egg_grade')
            ->get();

        if ($grades->isEmpty()) {
            return response()->json(['reply' => "Wala pang eggs sa shelf. 🥚", 'type' => 'info']);
        }

        $list = $grades->map(fn ($g) => "• **{$g->egg_grade}**: {$g->cnt} batches ({$g->eggs} eggs)")->implode("\n");
        return response()->json(['reply' => "🥚 **Shelf Grade Breakdown**\n\n{$list}", 'type' => 'data']);
    }
}
