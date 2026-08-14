import { Link } from '@inertiajs/react';
import { Egg } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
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
        <div className="flex min-h-screen w-full flex-col bg-white bg-grid-paper font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 dark:bg-zinc-900/80 dark:text-zinc-100 dark:selection:text-zinc-900">
            <header
                className={cn(
                    'sticky top-0 z-40 transition-all duration-300',
                    scrolled && 'backdrop-blur-md',
                    'dark:bg-zinc-900/60 dark:backdrop-blur-lg',
                )}
            >
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-10 items-center justify-center rounded-xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-sm dark:border-transparent">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                            itLogs{' '}
                            <span className="text-orange-600">Trace</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <span className="hidden rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1.5 font-pixel text-sm tracking-wide text-zinc-900 sm:inline-block dark:border-zinc-100/25">
                            VERIFIED & FRESH
                        </span>
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
                {children}
            </main>

            <footer className="border-t-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-900/85">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    <p className="font-sans text-sm font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                        © 2026 itLogs · Egg Traceability
                    </p>
                </div>
            </footer>
        </div>
    );
}
