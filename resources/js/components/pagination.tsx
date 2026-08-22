import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

export function Pagination({ meta }: { meta: PaginationMeta }) {
    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t-2 border-zinc-900 px-2 py-4 sm:flex-row dark:border-zinc-100/25">
            <p className="font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Showing{' '}
                <span className="font-pixel text-base">
                    {meta.from ?? 0}-{meta.to ?? 0}
                </span>{' '}
                of <span className="font-pixel text-base">{meta.total}</span>{' '}
                results
            </p>

            <nav
                className="flex flex-wrap items-center gap-2"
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
                        'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-zinc-900 px-3 font-cartoon text-sm font-bold tracking-wide uppercase shadow-cartoon-sm transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-100/25',
                        link.active
                            ? 'bg-orange-500 text-zinc-900'
                            : 'bg-brand-white text-zinc-900 hover:bg-yellow-100 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/15',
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
