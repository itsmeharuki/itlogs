import { Head, router, usePage } from '@inertiajs/react';
import { ArrowUp } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

type ChatMessage = {
    id: string;
    role: 'user' | 'bot';
    content: string;
    type?: string;
    timestamp: Date;
};

type ChatState = 'idle' | 'loading';

const QUICK_ACTIONS: Record<string, string[]> = {
    FARM: ['my batches', 'expiring soon', 'stats'],
    LOGISTICS: ['my custody', 'available', 'stats'],
    RETAIL: ['my inventory', 'incoming', 'expiring'],
    AUDITOR: ['help'],
};

const ROLE_LABELS: Record<string, string> = {
    FARM: 'Farm',
    LOGISTICS: 'Distributor',
    RETAIL: 'Retailer',
    AUDITOR: 'Auditor',
};

export default function ChatPage() {
    const pageProps = usePage().props as Record<string, unknown>;
    const auth = pageProps.auth as
        | { user?: { name?: string; role?: string } }
        | undefined;
    const role: UserRole = (auth?.user?.role as UserRole) || 'AUDITOR';
    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        const roleLabel = ROLE_LABELS[role] || 'User';

        return [
            {
                id: 'welcome',
                role: 'bot',
                content: `Hi there! 👋 I'm **ItLogs Assistant**, your personal egg tracking chatbot! 🥚\n\nYou're logged in as **${roleLabel}**. I have access to your real-time egg tracking data, so you can ask me anything — about your batches, egg grades, freshness tips, or even just say hi!\n\nI understand Tagalog, English, or Taglish. 🇵🇭`,
                type: 'greeting',
                timestamp: new Date(),
            },
        ];
    });
    const [input, setInput] = useState('');
    const [state, setState] = useState<ChatState>('idle');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const idCounterRef = useRef(0);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // Block desktop access — redirect to dashboard
    useEffect(() => {
        if (window.innerWidth >= 768) {
            router.visit('/dashboard', { replace: true });
        }
    }, []);

    // Note: no auto-focus — the keyboard should NOT pop up automatically
    // when the page loads (native mobile chat apps only focus after the
    // user taps the composer).

    const hasAsked = messages.some((m) => m.role === 'user');

    const autoGrow = (el: HTMLTextAreaElement) => {
        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 176)}px`;
    };

    const sendMessage = async (text: string) => {
        if (!text.trim() || state === 'loading') {
            return;
        }

        const userMessage: ChatMessage = {
            id: `user-${++idCounterRef.current}`,
            role: 'user',
            content: text.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');

        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
        }

        setState('loading');

        try {
            const history = messages
                .filter((m) => m.id !== 'welcome')
                .slice(-20)
                .map((m) => ({
                    role: m.role === 'bot' ? 'assistant' : 'user',
                    content: m.content,
                }));

            const botMsgId = `bot-${++idCounterRef.current}`;

            const response = await fetch('/api/chat/stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': decodeURIComponent(
                        document.cookie
                            .split('; ')
                            .find((row) => row.startsWith('XSRF-TOKEN='))
                            ?.split('=')[1] ?? '',
                    ),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ message: text.trim(), history }),
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const reader = response.body?.getReader();

            if (!reader) {
                throw new Error('No stream reader');
            }

            const decoder = new TextDecoder();
            let fullReply = '';
            let buffer = '';
            let bubbleAdded = false;

            const addOrUpdateBubble = (text: string) => {
                if (!text.trim()) {
                    return;
                }

                setMessages((prev) => {
                    const idx = prev.findIndex((m) => m.id === botMsgId);

                    if (idx !== -1) {
                        const updated = [...prev];
                        updated[idx] = { ...updated[idx], content: text };

                        return updated;
                    }

                    return [
                        ...prev,
                        {
                            id: botMsgId,
                            role: 'bot',
                            content: text,
                            type: 'ai',
                            timestamp: new Date(),
                        },
                    ];
                });
                bubbleAdded = true;
            };

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const line of lines) {
                    if (!line.startsWith('data: ')) {
                        continue;
                    }

                    const payload = line.slice(6).trim();

                    if (payload === '[DONE]') {
                        break;
                    }

                    try {
                        const parsed = JSON.parse(payload);

                        if (parsed.type === 'nlp') {
                            fullReply = parsed.reply.trim();
                        } else if (parsed.type === 'chunk') {
                            const chunk = fullReply
                                ? parsed.content
                                : parsed.content.replace(/^\s+/, '');
                            fullReply += chunk;
                        }

                        addOrUpdateBubble(fullReply);
                    } catch {
                        // Skip malformed JSON lines
                    }
                }
            }

            if (!bubbleAdded) {
                addOrUpdateBubble('Naku, walang response. 😅 Subukan mo ulit!');
            }
        } catch (err) {
            const errorMsg =
                err instanceof Error ? err.message : 'Unknown error';
            console.error('Chat error:', errorMsg);
            setMessages((prev) => [
                ...prev,
                {
                    id: `error-${Date.now()}`,
                    role: 'bot',
                    content: `Sorry, something went wrong. Please try again. 😅\n(${errorMsg})`,
                    type: 'error',
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setState('idle');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    const canSend = input.trim().length > 0 && state !== 'loading';

    return (
        <>
            <Head title="ItLogs Assistant" />

            <div className="flex h-full flex-col bg-grid-paper md:hidden">
                {/* ── Messages ── */}
                <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-4">
                    <div className="mx-auto flex max-w-2xl flex-col gap-4">
                        {messages.map((msg) => (
                            <ChatBubble key={msg.id} message={msg} />
                        ))}
                        {state === 'loading' && (
                            <div className="flex items-center gap-2 pl-10">
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_0.15s_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_0.3s_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* ── Quick suggestions — only before the first ask ── */}
                {!hasAsked && (
                    <div className="shrink-0 px-3 pb-1">
                        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-1.5">
                            {(QUICK_ACTIONS[role] || QUICK_ACTIONS['AUDITOR']).map(
                                (action) => (
                                    <button
                                        key={action}
                                        type="button"
                                        onClick={() => sendMessage(action)}
                                        disabled={state === 'loading'}
                                        className="rounded-full border border-zinc-200 bg-white/90 px-3.5 py-2 text-xs font-semibold text-zinc-900/70 shadow-sm transition-all hover:border-orange-500/40 hover:bg-orange-50 hover:text-zinc-900 active:scale-95 disabled:opacity-50 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-100/70 dark:hover:bg-orange-500/10"
                                    >
                                        {action}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>
                )}

                {/* ── Gemini-style composer ── */}
                <form
                    onSubmit={handleSubmit}
                    className="shrink-0 px-3 pt-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))]"
                >
                    <div className="mx-auto max-w-2xl rounded-3xl border border-zinc-200/90 bg-white/95 shadow-[0_10px_34px_-12px_rgba(0,0,0,0.18)] backdrop-blur-md dark:border-white/15 dark:bg-zinc-800/95">
                        <textarea
                            ref={inputRef}
                            rows={1}
                            value={input}
                            onChange={(e) => {
                                setInput(e.target.value);
                                autoGrow(e.currentTarget);
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask ItLogs anything…"
                            disabled={state === 'loading'}
                            className="block max-h-44 w-full resize-none rounded-t-3xl bg-transparent px-4.5 pt-3.5 pb-1 text-[15px] leading-relaxed font-medium text-zinc-900 placeholder:text-zinc-900/40 focus:outline-none disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                        />
                        <div className="flex items-center justify-end px-3 pt-1 pb-2.5">
                            <button
                                type="submit"
                                aria-label="Send message"
                                disabled={!canSend}
                                className={cn(
                                    'flex size-10 shrink-0 items-center justify-center rounded-full transition-all active:scale-90 disabled:active:scale-100',
                                    canSend
                                        ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30'
                                        : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-700 dark:text-zinc-500',
                                )}
                            >
                                {state === 'loading' ? (
                                    <Spinner className="size-4.5" />
                                ) : (
                                    <ArrowUp
                                        className="size-5"
                                        strokeWidth={2.5}
                                    />
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Desktop: hidden — user gets redirected above */}
            <div className="hidden md:block" />
        </>
    );
}

function ChatBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'user';
    const isError = message.type === 'error';

    const renderContent = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);

        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <strong key={i} className="font-bold">
                        {part.slice(2, -2)}
                    </strong>
                );
            }

            return part;
        });
    };

    return (
        <div
            className={cn(
                'flex animate-chat-slide-in items-end gap-2',
                isUser && 'flex-row-reverse',
            )}
        >
            {!isUser && (
                <span className="mb-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-yellow-400 shadow-sm dark:border-zinc-100/25">
                    <img src="/images/Itlogs.png" alt="" className="size-4.5" />
                </span>
            )}
            <div
                className={cn(
                    'max-w-[82%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed',
                    isUser
                        ? 'rounded-br-md bg-orange-500 text-zinc-900'
                        : cn(
                              'rounded-bl-md border',
                              isError
                                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'
                                  : 'border-zinc-200 bg-white text-zinc-900 dark:border-white/15 dark:bg-zinc-700 dark:text-zinc-100',
                          ),
                )}
            >
                <div className="font-sans font-medium break-words whitespace-pre-wrap">
                    {renderContent(message.content.trim())}
                </div>
            </div>
        </div>
    );
}
