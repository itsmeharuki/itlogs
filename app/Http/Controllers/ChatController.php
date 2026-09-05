<?php

namespace App\Http\Controllers;

use App\Http\Requests\ChatRequest;
use App\Services\Chat\ChatAssistantService;
use App\Services\Chat\OpenRouterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

class ChatController extends Controller
{
    /**
     * Shared SSE headers for the streaming endpoint.
     */
    private const SSE_HEADERS = [
        'Content-Type' => 'text/event-stream',
        'Cache-Control' => 'no-cache',
        'X-Accel-Buffering' => 'no',
    ];

    public function __construct(
        private readonly ChatAssistantService $assistant,
        private readonly OpenRouterService $llm,
    ) {}

    /**
     * ChatGPT-like endpoint: accepts conversation history, sends to LLM with DB context.
     */
    public function handle(ChatRequest $request): JsonResponse
    {
        try {
            $reply = $this->assistant->respond($request->validated(), $request->user());

            return response()->json($reply);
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
    public function stream(ChatRequest $request): StreamedResponse
    {
        $message = trim((string) $request->validated('message'));
        $history = $request->validated('history', []);
        $user = $request->user();

        // NLP commands don't need streaming — return as a single JSON event
        $nlp = $this->assistant->tryNLP($message, $user);
        if ($nlp !== null) {
            return $this->streamJson(['type' => 'nlp', 'reply' => $nlp['reply']]);
        }

        // Build LLM messages
        $llmMessages = $this->assistant->buildMessages($message, $history, $user);

        if (! $this->llm->isConfigured()) {
            $fallback = "AI model is not configured yet. Please add your OpenRouter API key to the .env file.";

            return $this->streamJson(['type' => 'chunk', 'content' => $fallback]);
        }

        return response()->stream(function () use ($llmMessages): void {
            try {
                $this->llm->streamToOutput($llmMessages);
            } catch (Throwable $e) {
                Log::error('Stream error', ['message' => $e->getMessage()]);
                echo "data: " . json_encode(['type' => 'chunk', 'content' => "\n\nNaku, may problema sandali. 😅 Subukan mo ulit!"]) . "\n\n";
                echo "data: [DONE]\n\n";
                ob_flush();
                flush();
            }
        }, 200, self::SSE_HEADERS);
    }

    /**
     * Emit a single JSON payload as one SSE event followed by [DONE].
     *
     * @param  array<string, mixed>  $payload
     */
    private function streamJson(array $payload): StreamedResponse
    {
        return response()->stream(function () use ($payload): void {
            echo 'data: ' . json_encode($payload) . "\n\n";
            echo "data: [DONE]\n\n";
            ob_flush();
            flush();
        }, 200, self::SSE_HEADERS);
    }
}