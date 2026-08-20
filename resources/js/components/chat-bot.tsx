import { usePage } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    const auth = pageProps.auth as { user?: { role?: string } } | undefined;
    const role: UserRole = (auth?.user?.role as UserRole) || 'AUDITOR';
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [state, setState] = useState<ChatState>('idle');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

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

    // Initialize welcome message when opened for the first time
    useEffect(() => {
        if (open && messages.length === 0) {
            const roleLabel = ROLE_LABELS[role] || 'User';
            setMessages([
                {
                    id: 'welcome',
                    role: 'bot',
                    content: `Hello! 👋 I'm **ItLogs**, your egg tracking assistant.\n\nYou're logged in as **${roleLabel}**. I can help you check batches, inventory, and more — or answer any question about egg tracking.\n\nTry a quick action below, or just type anything!`,
                    type: 'greeting',
                    timestamp: new Date(),
                },
            ]);
        }
    }, [open, messages.length, role]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || state === 'loading') return;

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: text.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setState('loading');

        try {
            const response = await fetch('/api/chat', {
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
                body: JSON.stringify({ message: text.trim() }),
            });

            if (!response.ok) throw new Error('Failed');

            const data = await response.json();

            setMessages((prev) => [
                ...prev,
                {
                    id: `bot-${Date.now()}`,
                    role: 'bot',
                    content: data.reply,
                    type: data.type,
                    timestamp: new Date(),
                },
            ]);
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    id: `error-${Date.now()}`,
                    role: 'bot',
                    content: "Sorry, I couldn't process that right now. Please try again later. 😅",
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
                        <span className="flex size-10 shrink-0 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner dark:border-zinc-100/25">
                            <img src="/images/Itlogs.png" alt="ItLogs" className="size-6" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="font-cartoon text-lg font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                ItLogs
                            </DialogTitle>
                            <DialogDescription className="font-sans text-[11px] font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                Ask me anything about egg tracking
                            </DialogDescription>
                        </div>

                    </div>
                </DialogHeader>

                {/* Messages */}
                <div className="min-h-0 flex-1 overflow-y-auto bg-grid-paper px-5 py-4" style={{ minHeight: '280px', maxHeight: '380px' }}>
                    <div className="flex flex-col gap-3">
                        {messages.map((msg) => (
                            <ChatBubble key={msg.id} message={msg} />
                        ))}
                        {state === 'loading' && (
                            <div className="flex items-start gap-2">
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-yellow-400 dark:border-zinc-100/25">
                                    <img src="/images/Itlogs.png" alt="" className="size-5" />
                                </span>
                                <div className="rounded-xl rounded-tl-none border border-zinc-200 bg-brand-white px-4 py-3 dark:border-zinc-100/25 dark:bg-zinc-700">
                                    <Spinner className="size-4" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="border-t border-zinc-100 bg-brand-white px-5 py-2.5 dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="flex flex-wrap gap-1.5">
                        {(QUICK_ACTIONS[role] || QUICK_ACTIONS['AUDITOR']).map((action) => (
                            <button
                                key={action}
                                type="button"
                                onClick={() => sendMessage(action)}
                                disabled={state === 'loading'}
                                className="rounded-lg border border-zinc-200 bg-brand-white px-2.5 py-1 text-xs font-semibold text-zinc-900/70 transition-colors hover:bg-yellow-100 hover:text-zinc-900 disabled:opacity-50 dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100/70 dark:hover:bg-yellow-400/20"
                            >
                                {action}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Input */}
                <form onSubmit={handleSubmit} className="border-t-2 border-zinc-900 bg-brand-white px-5 py-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything..."
                            disabled={state === 'loading'}
                            className="flex-1 rounded-xl border border-zinc-200 bg-brand-white px-4 py-2.5 text-sm font-medium text-zinc-900 placeholder:text-zinc-900/40 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50 dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                        />
                        <Button type="submit" size="icon" disabled={!input.trim() || state === 'loading'} className="shrink-0 rounded-xl">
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
        <div className={cn('flex items-start gap-2', isUser && 'flex-row-reverse')}>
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
                <div className="whitespace-pre-wrap break-words font-sans font-medium">
                    {renderContent(message.content)}
                </div>
            </div>
        </div>
    );
}
