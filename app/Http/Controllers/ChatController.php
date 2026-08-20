<?php

namespace App\Http\Controllers;

use App\Models\EggBatch;
use App\Services\OpenRouterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    protected OpenRouterService $llm;

    public function __construct(OpenRouterService $llm)
    {
        $this->llm = $llm;
    }

    /**
     * Handle a chat message — try NLP commands first, fall back to OpenRouter LLM.
     */
    public function handle(Request $request): JsonResponse
    {
        $request->validate([
            'message' => ['required', 'string', 'max:500'],
        ]);

        $message = trim($request->input('message', ''));
        $lower = strtolower($message);
        $user = $request->user();
        $role = $user->role;

        // ── Greetings ──
        if (preg_match('/^(hi|hello|hey|yo|good\s*(morning|afternoon|evening)|kumusta|musta)/i', $lower)) {
            $name = $user->name ?? 'there';
            $roleLabel = match ($role) {
                'FARM' => 'Farm',
                'LOGISTICS' => 'Distributor',
                'RETAIL' => 'Retailer',
                default => 'User',
            };

            return response()->json([
                'reply' => "Hello {$name}! 👋 I'm **ItLogs**, your egg tracking assistant. You're logged in as a {$roleLabel}. How can I help you today?",
                'type' => 'greeting',
            ]);
        }

        // ── Help ──
        if (preg_match('/^(help|commands|what can you do|options)/i', $lower)) {
            return response()->json([
                'reply' => $this->helpMessage($role),
                'type' => 'help',
            ]);
        }

        // ── Role-specific NLP commands ──
        $nlpResult = match ($role) {
            'FARM' => $this->handleFarmCommand($lower, $user),
            'LOGISTICS' => $this->handleLogisticsCommand($lower, $user),
            'RETAIL' => $this->handleRetailCommand($lower, $user),
            default => null,
        };

        if ($nlpResult !== null) {
            return $nlpResult;
        }

        // ── Fallback to OpenRouter LLM for free-form questions ──
        return $this->handleWithLLM($message, $user, $role);
    }

    /**
     * Send unmatched questions to OpenRouter for a dynamic, role-aware response.
     */
    private function handleWithLLM(string $message, $user, string $role): JsonResponse
    {
        if (! $this->llm->isConfigured()) {
            return response()->json([
                'reply' => $this->fallbackMessage($role),
                'type' => 'suggestion',
            ]);
        }

        $roleLabel = match ($role) {
            'FARM' => 'Farm owner',
            'LOGISTICS' => 'Distributor',
            'RETAIL' => 'Retailer',
            default => 'User',
        };

        $systemPrompt = <<<PROMPT
You are ItLogs, a friendly and helpful egg batch tracking assistant for the ItLogs platform.

The user is a {$roleLabel}. You help with:
- Egg batch tracking (harvesting, shipping, delivery, expiry)
- Inventory management
- Quality and freshness monitoring
- Supply chain visibility for eggs/trays

Rules:
- Keep replies concise (under 150 words)
- Be friendly and helpful
- Use simple language and occasional emojis
- If asked about data you don't have access to, guide them to the right page in the app
- If the question is unrelated to eggs or tracking, politely redirect
- Never make up data or statistics
PROMPT;

        $response = $this->llm->chat([
            ['role' => 'system', 'content' => $systemPrompt],
            ['role' => 'user', 'content' => $message],
        ]);

        if ($response === null) {
            return response()->json([
                'reply' => $this->fallbackMessage($role),
                'type' => 'suggestion',
            ]);
        }

        return response()->json([
            'reply' => $response,
            'type' => 'ai',
        ]);
    }

    /**
     * Fallback when LLM is unavailable or no key is set.
     */
    private function fallbackMessage(string $role): string
    {
        $commands = match ($role) {
            'FARM' => '• **my batches** — View your recent batches' . "\n" . '• **expiring soon** — Check batches nearing expiry' . "\n" . '• **stats** — View your farm statistics',
            'LOGISTICS' => '• **my custody** — See batches assigned to you' . "\n" . '• **available** — Check batches waiting at farms' . "\n" . '• **stats** — View your distributor statistics',
            'RETAIL' => '• **my inventory** — See batches on your shelf' . "\n" . '• **incoming** — Check deliveries on the way' . "\n" . '• **stats** — View your retail statistics',
            default => '• **help** — See what I can do',
        };

        return "I didn't quite understand that. Here's what you can ask me:\n\n{$commands}\n\nYou can also just say **hi** to greet me! 👋";
    }

    /**
     * Farm-specific NLP commands.
     */
    private function handleFarmCommand(string $message, $user): ?JsonResponse
    {
        // "my batches" / "show batches" / "list batches"
        if (preg_match('/(my\s*batches|show\s*batches|list\s*batches|all\s*batches|batches)/i', $message)) {
            $batches = EggBatch::query()
                ->with(['farm:id,name', 'currentOwner:id,name'])
                ->where('farm_id', $user->id)
                ->latest('created_at')
                ->limit(10)
                ->get();

            if ($batches->isEmpty()) {
                return response()->json([
                    'reply' => "You don't have any batches yet. Go to **My Batches** and click **New Batch** to record your first harvest! 🥚",
                    'type' => 'info',
                ]);
            }

            $totalEggs = $batches->sum('total_egg_count');
            $totalTrays = $batches->sum('quantity_trays');
            $statuses = $batches->pluck('status')->countBy();

            $statusBreakdown = collect($statuses)
                ->map(fn ($count, $status) => "• {$status}: {$count}")
                ->implode("\n");

            $batchList = $batches->map(function ($b) {
                return "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs), Status: {$b->status}";
            })->implode("\n");

            $reply = "📦 **Your Batches** (showing {$batches->count()})\n\n{$batchList}\n\n📊 **Summary:** {$totalTrays} total trays · {$totalEggs} total eggs\n\n**Status breakdown:**\n{$statusBreakdown}";

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
                'data' => $batches->map(fn ($b) => [
                    'id' => $b->id,
                    'reference_code' => $b->reference_code,
                    'egg_grade' => $b->egg_grade,
                    'quantity_trays' => $b->quantity_trays,
                    'total_egg_count' => $b->total_egg_count,
                    'status' => $b->status,
                    'laying_date' => $b->laying_date->toDateString(),
                    'expiry_date' => $b->expiry_date->toDateString(),
                ])->all(),
            ]);
        }

        // "expiring soon" / "near expiry"
        if (preg_match('/(expir|near\s*expiry|near\s*expir|about\s*to\s*expire|freshness)/i', $message)) {
            $expiring = EggBatch::query()
                ->with(['farm:id,name'])
                ->where('farm_id', $user->id)
                ->where('expiry_date', '>=', now()->toDateString())
                ->where('expiry_date', '<', now()->addDays(7)->toDateString())
                ->where('status', 'ON_SHELF')
                ->latest('expiry_date')
                ->get();

            $expired = EggBatch::query()
                ->with(['farm:id,name'])
                ->where('farm_id', $user->id)
                ->where('expiry_date', '<', now()->toDateString())
                ->where('status', 'ON_SHELF')
                ->count();

            if ($expiring->isEmpty() && $expired === 0) {
                return response()->json([
                    'reply' => "Good news! None of your batches are near expiry right now. 🎉",
                    'type' => 'info',
                ]);
            }

            $reply = "⏰ **Expiry Report**\n\n";

            if ($expiring->isNotEmpty()) {
                $reply .= "**Near Expiry (within 7 days):**\n";
                $reply .= $expiring->map(fn ($b) => "• **{$b->reference_code}** — Expires {$b->expiry_date->format('M d, Y')} ({$b->days_remaining} days left)")->implode("\n");
                $reply .= "\n\n";
            }

            if ($expired > 0) {
                $reply .= "⚠️ **{$expired} batch(es) already expired** — consider removing them from the shelf.";
            }

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
            ]);
        }

        // "my stats" / "statistics" / "summary"
        if (preg_match('/(stats|statistics|summary|overview|how many|count|total)/i', $message)) {
            $totalBatches = EggBatch::where('farm_id', $user->id)->count();
            $totalEggs = EggBatch::where('farm_id', $user->id)->sum('total_egg_count');
            $totalTrays = EggBatch::where('farm_id', $user->id)->sum('quantity_trays');
            $inTransit = EggBatch::where('farm_id', $user->id)->where('status', 'IN_TRANSIT')->count();
            $onShelf = EggBatch::where('farm_id', $user->id)->where('status', 'ON_SHELF')->count();
            $created = EggBatch::where('farm_id', $user->id)->where('status', 'CREATED')->count();

            $reply = "📊 **Farm Statistics**\n\n";
            $reply .= "• Total batches minted: **{$totalBatches}**\n";
            $reply .= "• Total eggs: **{$totalEggs}**\n";
            $reply .= "• Total trays: **{$totalTrays}**\n";
            $reply .= "• Still at farm (CREATED): **{$created}**\n";
            $reply .= "• In transit: **{$inTransit}**\n";
            $reply .= "• On shelf (delivered): **{$onShelf}**";

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
            ]);
        }

        return null;
    }

    /**
     * Logistics / Distributor-specific NLP commands.
     */
    private function handleLogisticsCommand(string $message, $user): ?JsonResponse
    {
        // "my custody" / "in transit" / "my deliveries"
        if (preg_match('/(my\s*custody|in\s*transit|my\s*transit|my\s*deliveries|batches\s*I\s*have|assigned\s*to\s*me)/i', $message)) {
            $batches = EggBatch::query()
                ->with(['farm:id,name', 'currentOwner:id,name'])
                ->where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_IN_TRANSIT)
                ->latest('created_at')
                ->get();

            if ($batches->isEmpty()) {
                return response()->json([
                    'reply' => "You don't have any batches in your custody right now. Go to the **Distributor** page and scan a farm tray label to take custody! 🚚",
                    'type' => 'info',
                ]);
            }

            $totalEggs = $batches->sum('total_egg_count');
            $batchList = $batches->map(function ($b) {
                $farmName = $b->farm?->name ?? 'Unknown';
                return "• **{$b->reference_code}** — From {$farmName}, {$b->egg_grade}, {$b->quantity_trays} trays ({$b->total_egg_count} eggs)";
            })->implode("\n");

            $reply = "🚚 **Batches In Your Custody** ({$batches->count()})\n\n{$batchList}\n\n📦 **Total:** {$totalEggs} eggs across all batches";

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
                'data' => $batches->map(fn ($b) => [
                    'id' => $b->id,
                    'reference_code' => $b->reference_code,
                    'farm' => $b->farm?->name,
                    'egg_grade' => $b->egg_grade,
                    'quantity_trays' => $b->quantity_trays,
                    'total_egg_count' => $b->total_egg_count,
                ])->all(),
            ]);
        }

        // "available" / "ready for pickup" / "at farms"
        if (preg_match('/(available|pickup|at\s*farms|waiting|ready\s*to\s*pick|not\s*yet\s*taken)/i', $message)) {
            $batches = EggBatch::query()
                ->with(['farm:id,name'])
                ->where('status', EggBatch::STATUS_CREATED)
                ->latest('created_at')
                ->limit(10)
                ->get();

            if ($batches->isEmpty()) {
                return response()->json([
                    'reply' => "No batches are waiting at farms right now. Check back later! 🌾",
                    'type' => 'info',
                ]);
            }

            $batchList = $batches->map(function ($b) {
                return "• **{$b->reference_code}** — {$b->farm?->name}, {$b->egg_grade}, {$b->quantity_trays} trays, Laid {$b->laying_date->format('M d, Y')}";
            })->implode("\n");

            return response()->json([
                'reply' => "🌾 **Available at Farms** (showing {$batches->count()})\n\n{$batchList}\n\nGo to the **Distributor** page to scan and take custody!",
                'type' => 'data',
            ]);
        }

        // "my stats" / "statistics"
        if (preg_match('/(stats|statistics|summary|overview|count|total)/i', $message)) {
            $inCustody = EggBatch::where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_IN_TRANSIT)
                ->count();
            $delivered = EggBatch::where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_ON_SHELF)
                ->count();
            $totalTransferred = EggBatch::where('current_owner_id', $user->id)->count();

            $reply = "📊 **Distributor Statistics**\n\n";
            $reply .= "• Currently in custody: **{$inCustody}** batches\n";
            $reply .= "• Delivered to retailers: **{$delivered}** batches\n";
            $reply .= "• Total batches handled: **{$totalTransferred}**";

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
            ]);
        }

        return null;
    }

    /**
     * Retail-specific NLP commands.
     */
    private function handleRetailCommand(string $message, $user): ?JsonResponse
    {
        // "my inventory" / "on shelf" / "my stock"
        if (preg_match('/(my\s*inventory|on\s*shelf|my\s*stock|shelf|my\s*eggs|stored)/i', $message)) {
            $batches = EggBatch::query()
                ->with(['farm:id,name'])
                ->where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_ON_SHELF)
                ->latest('created_at')
                ->get();

            if ($batches->isEmpty()) {
                return response()->json([
                    'reply' => "Your shelf is empty! Go to the **Retail** page and scan a delivery to receive batches. 🛒",
                    'type' => 'info',
                ]);
            }

            $fresh = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining >= 3)->count();
            $nearExpiry = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining < 3 && $b->days_remaining >= 0)->count();
            $expired = $batches->filter(fn ($b) => $b->days_remaining !== null && $b->days_remaining < 0)->count();
            $totalEggs = $batches->sum('total_egg_count');

            $batchList = $batches->take(10)->map(function ($b) {
                $freshness = match (true) {
                    $b->days_remaining === null => '',
                    $b->days_remaining < 0 => ' ⚠️ EXPIRED',
                    $b->days_remaining < 3 => ' ⏰ Near Expiry',
                    default => ' ✅ Fresh',
                };
                return "• **{$b->reference_code}** — {$b->egg_grade}, {$b->quantity_trays} trays, Expires {$b->expiry_date->format('M d, Y')}{$freshness}";
            })->implode("\n");

            $reply = "🛒 **Your Shelf Inventory** ({$batches->count()} batches)\n\n{$batchList}\n\n📦 **Total:** {$totalEggs} eggs\n";
            $reply .= "✅ Fresh: {$fresh} · ⏰ Near Expiry: {$nearExpiry}";
            if ($expired > 0) {
                $reply .= " · ⚠️ Expired: {$expired}";
            }

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
                'data' => $batches->map(fn ($b) => [
                    'id' => $b->id,
                    'reference_code' => $b->reference_code,
                    'egg_grade' => $b->egg_grade,
                    'quantity_trays' => $b->quantity_trays,
                    'total_egg_count' => $b->total_egg_count,
                    'expiry_date' => $b->expiry_date->toDateString(),
                    'days_remaining' => $b->days_remaining,
                ])->all(),
            ]);
        }

        // "incoming" / "deliveries" / "coming in"
        if (preg_match('/(incoming|deliveries|coming\s*in|on\s*the\s*way|transit)/i', $message)) {
            $batches = EggBatch::query()
                ->with(['farm:id,name', 'currentOwner:id,name'])
                ->where('status', EggBatch::STATUS_IN_TRANSIT)
                ->latest('created_at')
                ->limit(10)
                ->get();

            if ($batches->isEmpty()) {
                return response()->json([
                    'reply' => "No deliveries on the way right now. Check back later! 🚚",
                    'type' => 'info',
                ]);
            }

            $batchList = $batches->map(function ($b) {
                $ownerName = $b->currentOwner?->name ?? 'Distributor';
                return "• **{$b->reference_code}** — From {$ownerName}, {$b->egg_grade}, {$b->quantity_trays} trays";
            })->implode("\n");

            return response()->json([
                'reply' => "🚚 **Incoming Deliveries** (showing {$batches->count()})\n\n{$batchList}\n\nGo to the **Retail** page to scan and receive them!",
                'type' => 'data',
            ]);
        }

        // "expiring" / "near expiry"
        if (preg_match('/(expir|near\s*expiry|about\s*to\s*expire)/i', $message)) {
            $nearExpiry = EggBatch::query()
                ->with(['farm:id,name'])
                ->where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_ON_SHELF)
                ->where('expiry_date', '>=', now()->toDateString())
                ->where('expiry_date', '<', now()->addDays(3)->toDateString())
                ->get();

            if ($nearExpiry->isEmpty()) {
                return response()->json([
                    'reply' => "No batches are near expiry on your shelf. All good! 🎉",
                    'type' => 'info',
                ]);
            }

            $batchList = $nearExpiry->map(function ($b) {
                return "• **{$b->reference_code}** — Expires {$b->expiry_date->format('M d, Y')} ({$b->days_remaining} days left)";
            })->implode("\n");

            return response()->json([
                'reply' => "⏰ **Near Expiry Batches** ({$nearExpiry->count()})\n\n{$batchList}\n\nConsider promoting these for quick sale!",
                'type' => 'data',
            ]);
        }

        // "my stats" / "statistics"
        if (preg_match('/(stats|statistics|summary|overview|count|total)/i', $message)) {
            $onShelf = EggBatch::where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_ON_SHELF)
                ->count();
            $totalEggs = EggBatch::where('current_owner_id', $user->id)
                ->where('status', EggBatch::STATUS_ON_SHELF)
                ->sum('total_egg_count');

            $reply = "📊 **Retail Statistics**\n\n";
            $reply .= "• Batches on shelf: **{$onShelf}**\n";
            $reply .= "• Total eggs in stock: **{$totalEggs}**";

            return response()->json([
                'reply' => $reply,
                'type' => 'data',
            ]);
        }

        return null;
    }

    /**
     * Build the help message based on user role.
     */
    private function helpMessage(string $role): string
    {
        $roleLabel = match ($role) {
            'FARM' => 'Farm',
            'LOGISTICS' => 'Distributor',
            'RETAIL' => 'Retailer',
            default => 'User',
        };

        $commands = match ($role) {
            'FARM' => [
                'my batches' => 'View your recent batches',
                'expiring soon' => 'Check batches nearing expiry',
                'stats' => 'View your farm statistics',
            ],
            'LOGISTICS' => [
                'my custody' => 'See batches assigned to you',
                'available' => 'Check batches waiting at farms',
                'stats' => 'View your distributor statistics',
            ],
            'RETAIL' => [
                'my inventory' => 'See batches on your shelf',
                'incoming' => 'Check deliveries on the way',
                'expiring' => 'Find batches near expiry',
                'stats' => 'View your retail statistics',
            ],
            default => [],
        };

        $help = "🤖 **ItLogs Assistant — {$roleLabel}**\n\n";
        $help .= "I can help you track your egg batches. Just type a command or ask me anything!\n\n";

        foreach ($commands as $cmd => $desc) {
            $help .= "• **{$cmd}** — {$desc}\n";
        }

        $help .= "\nYou can also ask me questions like:\n";
        $help .= "• \"What does egg grade AA mean?\"\n";
        $help .= "• \"How long do eggs stay fresh?\"\n";
        $help .= "• \"Tips for storing eggs\"\n\n";
        $help .= "Say **hi** to greet me! 👋";

        return $help;
    }
}
