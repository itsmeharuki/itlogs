import { usePage } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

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

export function ChatBot({ open, onOpenChange }: Props) {
    const pageProps = usePage().props as Record<string, unknown>;
    const auth = pageProps.auth as
        { user?: { name?: string; role?: string } } | undefined;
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
    const inputRef = useRef<HTMLInputElement>(null);
    const idCounterRef = useRef(0);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 150);
        }
    }, [open]);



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
        setState('loading');

        try {
            // Build conversation history for multi-turn context (last 20 messages, skip welcome)
            const history = messages
                .filter((m) => m.id !== 'welcome')
                .slice(-20)
                .map((m) => ({
                    role: m.role === 'bot' ? 'assistant' : 'user',
                    content: m.content,
                }));

            const botMsgId = `bot-${++idCounterRef.current}`;

            // Start streaming — text appears word by word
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
                // Skip empty/whitespace-only content — no bubble yet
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
                            // Trim leading whitespace only if we haven't started yet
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

            // If stream ended with no content, add a fallback message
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

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!flex max-h-[85vh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white p-0 shadow-cartoon-xl sm:max-w-md dark:border-zinc-100/25 dark:bg-zinc-800">
                {/* Header */}
                <DialogHeader className="border-b-2 border-zinc-900 px-5 py-3.5 text-left dark:border-zinc-100/25">
                    <div className="flex items-center gap-3">
                        <span className="flex size-14 shrink-0 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner dark:border-zinc-100/25">
                            <img
                                src="/images/Itlogs.png"
                                alt="ItLogs"
                                className="size-10"
                            />
                        </span>
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="font-cartoon text-base font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                                Talk with{' '}
                                <span className="uppercase">ItLogs</span>
                            </DialogTitle>
                            <DialogDescription className="font-sans text-sm font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                Your personal assistant
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Messages */}
                <div
                    className="min-h-0 flex-1 overflow-y-auto bg-grid-paper px-5 py-4"
                    style={{ minHeight: '280px', maxHeight: '380px' }}
                >
                    <div className="flex flex-col gap-3">
                        {messages.map((msg) => (
                            <ChatBubble key={msg.id} message={msg} />
                        ))}
                        {state === 'loading' && (
                            <div className="flex items-center gap-1.5 pl-9">
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_0.15s_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_0.3s_infinite] rounded-full bg-zinc-400 dark:bg-zinc-500" />
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="border-t border-zinc-100 bg-brand-white px-5 py-2.5 dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="flex flex-wrap gap-1.5">
                        {(QUICK_ACTIONS[role] || QUICK_ACTIONS['AUDITOR']).map(
                            (action) => (
                                <button
                                    key={action}
                                    type="button"
                                    onClick={() => sendMessage(action)}
                                    disabled={state === 'loading'}
                                    className="rounded-lg border border-zinc-200 bg-brand-white px-2.5 py-1 text-xs font-semibold text-zinc-900/70 transition-colors hover:bg-yellow-100 hover:text-zinc-900 disabled:opacity-50 dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100/70 dark:hover:bg-yellow-400/20"
                                >
                                    {action}
                                </button>
                            ),
                        )}
                    </div>
                </div>

                {/* Input */}
                <form
                    onSubmit={handleSubmit}
                    className="border-t-2 border-zinc-900 bg-brand-white px-5 py-3 dark:border-zinc-100/25 dark:bg-zinc-800"
                >
                    <div className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything..."
                            disabled={state === 'loading'}
                            className="flex-1 rounded-xl border border-zinc-200 bg-brand-white px-4 py-2.5 text-sm font-medium text-zinc-900 placeholder:text-zinc-900/40 focus:ring-2 focus:ring-orange-500 focus:outline-none disabled:opacity-50 dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={!input.trim() || state === 'loading'}
                            className="shrink-0 rounded-xl"
                        >
                            <Send className="size-4" />
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ChatBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'user';

    // Parse markdown-like bold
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
                'flex animate-chat-slide-in items-start gap-2',
                isUser && 'flex-row-reverse',
            )}
        >
            {!isUser && (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-yellow-400 dark:border-zinc-100/25">
                    <img src="/images/Itlogs.png" alt="" className="size-5" />
                </span>
            )}
            <div
                className={cn(
                    'max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed',
                    isUser
                        ? 'rounded-tr-none bg-orange-500 text-zinc-900'
                        : 'rounded-tl-none border border-zinc-200 bg-brand-white text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100',
                )}
            >
                <div className="font-sans font-medium break-words whitespace-pre-wrap">
                    {renderContent(message.content.trim())}
                </div>
            </div>
        </div>
    );
}
