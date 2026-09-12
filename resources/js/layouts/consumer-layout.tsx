import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

export default function ConsumerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="flex min-h-screen w-full flex-col bg-brand-white bg-grid-paper font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            {/* Gradient accent strip at very top */}
            <div
                className="h-1 w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400"
                aria-hidden
            />

            <header
                className={cn(
                    'sticky top-0 z-40 transition-all duration-300',
                    scrolled
                        ? 'border-b-2 border-zinc-900/10 bg-brand-white/90 shadow-cartoon-sm backdrop-blur-lg dark:border-zinc-100/10 dark:bg-zinc-900/80'
                        : 'bg-brand-white/70 backdrop-blur-sm dark:bg-zinc-900/50',
                )}
            >
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-3 py-2.5 sm:px-4">
                    <Link href="/" className="flex items-center gap-2">
                        <img
                            src="/images/Itlogs.png"
                            alt="ItLogs"
                            className="size-9 shrink-0 sm:size-11"
                        />
                        <span className="font-cartoon text-base font-bold tracking-wider text-zinc-900 uppercase sm:text-lg dark:text-zinc-100">
                            ItLogs{' '}
                            <span className="text-orange-600">Trace</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <span className="hidden rounded-lg border-2 border-transparent bg-yellow-400 px-3 py-1.5 font-pixel text-sm tracking-wide text-zinc-900 sm:inline-block">
                            VERIFIED &amp; FRESH
                        </span>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-4xl flex-1 px-2 py-5 sm:px-4 sm:py-8">
                {children}
            </main>

            <footer className="border-t-2 border-zinc-900/15 bg-brand-white/80 backdrop-blur-sm dark:border-zinc-100/15 dark:bg-zinc-900/85">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    <p className="font-sans text-xs font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                        © 2026 ItLogs · Egg Traceability
                    </p>
                </div>
            </footer>
        </div>
    );
}
