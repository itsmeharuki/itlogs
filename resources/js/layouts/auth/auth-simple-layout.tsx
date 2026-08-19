import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
    wide = false,
}: AuthLayoutProps) {
    return (
        <div className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 bg-brand-white p-6 font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 md:p-10 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            {/* Decorative background: subtle grid pattern + pixel art */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-grid-paper" />
            </div>
            {/* Desktop only: zoom out the auth card 6% so it doesn't feel blown up. */}
            <div
                className={cn(
                    wide ? 'w-full max-w-xl' : 'w-full max-w-sm',
                    'md:[zoom:0.94]',
                )}
            >
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-3"
                        >
                            <img
                                src="/images/Itlogs.png"
                                alt="ItLogs"
                                className="size-16 shrink-0"
                            />
                            <span className="font-cartoon text-2xl font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                It<span className="text-orange-600">Logs</span>
                            </span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="font-cartoon text-xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                {title}
                            </h1>
                            {description && (
                                <p className="font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                    {description}
                                </p>
                            )}
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
