import { Head } from '@inertiajs/react';
import { Truck } from 'lucide-react';
import { BatchHistoryCard } from '@/components/batch-history-card';
import { Pagination } from '@/components/pagination';
import type { EggBatch, PaginationMeta } from '@/types';

type Props = {
    batches: EggBatch[];
    pagination: PaginationMeta;
};

export default function RetailerHistory({ batches, pagination }: Props) {
    return (
        <>
            <Head title="Scan History" />

            <div className="flex flex-col gap-4 md:gap-6 lg:gap-10">
                {/* ── Mobile Header ── */}
                <div className="md:hidden">
                    <h1 className="font-cartoon text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                        History
                    </h1>
                    <p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-zinc-900/50 dark:text-zinc-100/50">
                        Batches you received — full custody trail from farm to shelf.
                    </p>
                    <div className="mt-2 overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 p-4 text-white shadow-lg shadow-orange-500/20">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/mascot.png"
                                alt="ItLogs Mascot"
                                className="size-12 shrink-0 rounded-xl object-cover"
                            />
                            <div>
                                <p className="text-sm font-bold">Retailer History</p>
                                <p className="mt-0.5 text-xs text-white/70">
                                    {pagination.total} batch{pagination.total !== 1 ? 'es' : ''} received
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Desktop Header ── */}
                <div className="hidden md:block">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                Scan History
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Batches you received — full custody trail from farm to shelf.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2">
                        <Truck className="size-5 stroke-[2.5] text-orange-500" />
                        <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            Received batches
                        </h2>
                        <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                            {pagination.total}
                        </span>
                    </div>
                </div>

                {/* ── Batch History List ── */}
                {batches.length === 0 ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                <Truck className="size-5 text-orange-500" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    No history yet
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                    Receive deliveries from distributors to build your history.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2.5">
                        {batches.map((batch) => (
                            <BatchHistoryCard
                                key={batch.id}
                                batch={batch}
                                subtitle={`From: ${batch.farm?.name ?? 'Unknown'} · Delivered by: ${batch.current_owner?.name ?? 'Unknown'}`}
                            />
                        ))}
                    </div>
                )}

                <Pagination meta={pagination} />
            </div>
        </>
    );
}

RetailerHistory.layout = {
    breadcrumbs: [
        {
            title: 'History',
            href: '/retail/history',
        },
    ],
};
