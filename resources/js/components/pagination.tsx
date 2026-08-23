import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

export function Pagination({ meta }: { meta: PaginationMeta }) {
    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex items-center justify-between border-t border-zinc-200 px-1 py-3 sm:border-t-2 sm:border-zinc-900 sm:px-2 sm:py-4 sm:flex-row dark:border-zinc-100/25">
            <p className="text-xs font-semibold text-zinc-900/60 sm:text-sm sm:font-semibold dark:text-zinc-100/60">
                {meta.from ?? 0}–{meta.to ?? 0} of {meta.total}
            </p>

            <nav
                className="flex items-center gap-1.5 sm:gap-2"
                aria-label="Pagination"
            >
                {meta.links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo; Previous', '')
                        .replace('&raquo; Next', '')
                        .trim();

                    const isPrev = index === 0;
                    const isNext = index === meta.links.length - 1;

                    const classes = cn(
                        'flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg px-2.5 text-xs font-bold transition-all active:scale-95 sm:min-h-[44px] sm:min-w-[44px] sm:rounded-xl sm:border-2 sm:border-zinc-900 sm:px-3 sm:text-sm sm:font-cartoon sm:tracking-wide sm:uppercase sm:shadow-cartoon-sm sm:active:translate-x-[2px] sm:active:translate-y-[2px] sm:active:shadow-none sm:dark:border-zinc-100/25',
                        link.active
                            ? 'bg-orange-500 text-zinc-900'
                            : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 sm:bg-brand-white sm:hover:bg-yellow-100 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 sm:dark:hover:bg-yellow-400/15',
                        !link.url &&
                            'pointer-events-none opacity-40 shadow-none',
                    );

                    if (!link.url) {
                        return (
                            <span
                                key={index}
                                className={classes}
                                aria-disabled="true"
                            >
                                {isPrev ? (
                                    <ChevronLeft className="size-4 stroke-[2.5]" />
                                ) : isNext ? (
                                    <ChevronRight className="size-4 stroke-[2.5]" />
                                ) : (
                                    label
                                )}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            preserveState
                            className={classes}
                            aria-current={link.active ? 'page' : undefined}
                        >
                            {isPrev ? (
                                <ChevronLeft className="size-4 stroke-[2.5]" />
                            ) : isNext ? (
                                <ChevronRight className="size-4 stroke-[2.5]" />
                            ) : (
                                label
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
