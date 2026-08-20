<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenRouterService
{
    protected string $apiKey;
    protected string $baseUrl = 'https://openrouter.ai/api/v1';

    /**
     * Free models available on OpenRouter.
     * These rotate availability but google/gemma and meta-llama are generally stable.
     */
    protected array $freeModels = [
        'google/gemma-2-9b-it:free',
        'meta-llama/llama-3.1-8b-instruct:free',
        'qwen/qwen-2-7b-instruct:free',
    ];

    public function __construct()
    {
        $this->apiKey = config('services.openrouter.key', '');
    }

    /**
     * Send a chat completion request to OpenRouter using a free model.
     */
    public function chat(array $messages, ?string $model = null): ?string
    {
        if (empty($this->apiKey)) {
            return null;
        }

        $model = $model ?? $this->freeModels[0];

        try {
            $response = Http::withToken($this->apiKey)
                ->withHeaders([
                    'HTTP-Referer' => config('app.url', 'http://localhost'),
                    'X-Title' => config('app.name', 'ItLogs'),
                    'Content-Type' => 'application/json',
                ])
                ->timeout(15)
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => $messages,
                    'max_tokens' => 512,
                    'temperature' => 0.7,
                ]);

            if ($response->successful()) {
                $body = $response->json();

                return $body['choices'][0]['message']['content'] ?? null;
            }

            // If the first model fails, try the next free model
            if ($model === $this->freeModels[0] && count($this->freeModels) > 1) {
                return $this->chat($messages, $this->freeModels[1]);
            }

            Log::warning('OpenRouter API error', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('OpenRouter request failed', [
                'message' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Check if the OpenRouter API key is configured.
     */
    public function isConfigured(): bool
    {
        return ! empty($this->apiKey);
    }
}
