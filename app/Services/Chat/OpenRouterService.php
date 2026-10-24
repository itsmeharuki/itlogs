<?php

namespace App\Services\Chat;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenRouterService
{
    protected string $apiKey;

    protected string $baseUrl = 'https://openrouter.ai/api/v1';

    /**
     * Free models — ordered fastest→slowest, most reliable first.
     *
     * These are verified against the live OpenRouter /models endpoint; a
     * stale slug returns 404 ("No endpoints found"), which used to silently
     * kill the streaming path. Keep the list in sync with the models that
     * actually exist: `php artisan tinker` + GET /api/v1/models#:free.
     *
     * @var list<string>
     */
    protected array $freeModels = [
        'nvidia/nemotron-3.5-lightning:free',
        'nvidia/nemotron-3-super-120b-a12b:free',
        'google/gemma-4-26b-a4b-it:free',
        'minimax/minimax-m3:free',
    ];

    public function __construct()
    {
        $this->apiKey = config('services.openrouter.key', '');
    }

    /**
     * Non-streaming chat — tries models in order until one succeeds.
     *
     * @param  list<array{role: string, content: string}>  $messages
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
                ->timeout(30)
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => $messages,
                    'max_tokens' => 1024,
                    'temperature' => 0.7,
                ]);

            if ($response->successful()) {
                $body = $response->json();

                if (isset($body['choices'][0]['message']['content'])) {
                    return $body['choices'][0]['message']['content'];
                }

                return null;
            }

            // Rate limited — try next model
            $currentIndex = array_search($model, $this->freeModels);
            $nextIndex = $currentIndex !== false ? $currentIndex + 1 : count($this->freeModels);

            if ($nextIndex < count($this->freeModels)) {
                return $this->chat($messages, $this->freeModels[$nextIndex]);
            }

            Log::warning('OpenRouter all models failed', [
                'last_model' => $model,
                'status' => $response->status(),
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('OpenRouter request failed', ['message' => $e->getMessage()]);

            return null;
        }
    }

    /**
     * Streaming chat — writes SSE chunks directly to PHP output via curl WRITEFUNCTION.
     * Each chunk is sent as: data: {"type":"chunk","content":"..."}\n\n
     * Ends with: data: [DONE]\n\n
     *
     * @param  list<array{role: string, content: string}>  $messages
     */
    public function streamToOutput(array $messages, ?string $model = null): void
    {
        if (empty($this->apiKey)) {
            echo 'data: '.json_encode(['type' => 'chunk', 'content' => 'AI model not configured.'])."\n\n";
            echo "data: [DONE]\n\n";

            return;
        }

        $model = $model ?? $this->freeModels[0];
        $url = "{$this->baseUrl}/chat/completions";

        $ch = \curl_init($url);
        $buffer = '';
        $self = $this;
        $currentModel = $model;

        \curl_setopt_array($ch, [
            \CURLOPT_POST => true,
            \CURLOPT_RETURNTRANSFER => true,
            \CURLOPT_HTTPHEADER => [
                'Authorization: Bearer '.$this->apiKey,
                'HTTP-Referer: '.config('app.url', 'http://localhost'),
                'X-Title: '.config('app.name', 'ItLogs'),
                'Content-Type: application/json',
            ],
            \CURLOPT_POSTFIELDS => json_encode([
                'model' => $currentModel,
                'messages' => $messages,
                'max_tokens' => 1024,
                'temperature' => 0.7,
                'stream' => true,
            ], JSON_THROW_ON_ERROR),
            \CURLOPT_TIMEOUT => 30,
            \CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$buffer) {
                $buffer .= $chunk;

                // Process complete SSE lines
                while (($pos = strpos($buffer, "\n")) !== false) {
                    $line = substr($buffer, 0, $pos);
                    $buffer = substr($buffer, $pos + 1);
                    $line = trim($line);

                    if (! str_starts_with($line, 'data: ')) {
                        continue;
                    }

                    $data = substr($line, 6);

                    if ($data === '[DONE]') {
                        break;
                    }

                    $json = json_decode($data, true);

                    if (isset($json['choices'][0]['delta']['content'])) {
                        $content = $json['choices'][0]['delta']['content'];
                        echo 'data: '.json_encode(['type' => 'chunk', 'content' => $content])."\n\n";
                        if (ob_get_level()) {
                            ob_flush();
                        }
                        flush();
                    }
                }

                return strlen($chunk);
            },
        ]);

        \curl_exec($ch);
        $httpCode = \curl_getinfo($ch, \CURLINFO_HTTP_CODE);
        \curl_close($ch);

        // Model unusable (404 = no longer exists, 429 = rate limited,
        // 5xx = provider error) — try the next model. 4xx errors like
        // 401/403 are request-level and repeat for every model, so they
        // are intentionally not retried.
        if ($httpCode === 404 || $httpCode === 429 || $httpCode >= 500) {
            $currentIndex = array_search($currentModel, $this->freeModels);
            $nextIndex = $currentIndex !== false ? $currentIndex + 1 : count($this->freeModels);

            if ($nextIndex < count($this->freeModels)) {
                $this->streamToOutput($messages, $this->freeModels[$nextIndex]);

                return;
            }
        }

        // Signal done
        echo "data: [DONE]\n\n";
        if (ob_get_level()) {
            ob_flush();
        }
        flush();
    }

    /**
     * Check if the OpenRouter API key is configured.
     */
    public function isConfigured(): bool
    {
        return ! empty($this->apiKey);
    }
}
