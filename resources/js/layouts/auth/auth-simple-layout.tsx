import { Link } from '@inertiajs/react';
import { Egg } from 'lucide-react';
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
        <div className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 bg-white p-6 font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 md:p-10 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            {/* Decorative background: subtle grid pattern */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-grid-paper" />
            </div>
            {/* Desktop only: zoom out the auth card 6% so it doesn't feel blown up. */}
            <div className={cn(wide ? 'w-full max-w-xl' : 'w-full max-w-sm', 'md:[zoom:0.94]')}>
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-3"
                        >
                            <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                                <Egg className="size-7 stroke-[2.5] text-zinc-900" />
                            </span>
                            <span className="font-cartoon text-2xl font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                                it<span className="text-orange-600">Logs</span>
                            </span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="font-cartoon text-xl font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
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
