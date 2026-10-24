import { Head } from '@inertiajs/react';
import { ArrowRight, PackageCheck } from 'lucide-react';
import { BatchHistoryCard } from '@/components/batch/batch-history-card';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { HistoryFilters } from '@/components/history/history-filters';
import type {
    EggBatch,
    HistoryFilters as HistoryFilterValues,
    PaginationMeta,
} from '@/types';

type Props = {
    batches: EggBatch[];
    pagination: PaginationMeta;
    filters: HistoryFilterValues;
};

export default function DistributorHistory({
    batches,
    pagination,
    filters,
}: Props) {
    return (
        <>
            <Head title="Distributor History" />

            <div className="flex flex-col gap-4 md:gap-6 lg:gap-10">
                {/* ── Mobile Header ── */}
                <div className="md:hidden">
                    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt=""
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                    Delivery History
                                </p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    Review batches picked up from farms and
                                    delivered to retailers.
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
                                Distributor History
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Your scan activity — batches you picked up from
                                farms and delivered to retailers.
                            </p>
                        </div>
                    </div>
                </div>

                <HistoryFilters filters={filters} />

                {/* ── Section Header ── */}
                <div className="flex items-center gap-2">
                    <PackageCheck className="size-5 stroke-[2.5] text-orange-500" />
                    <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        Batch Trail
                    </h2>
                    <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                        {pagination.total}
                    </span>
                </div>

                {/* ── Batch History List ── */}
                {batches.length === 0 ? (
                    <EmptyState
                        title="No history yet"
                        description="Scan batches from farms to start building your history."
                        variant="compact"
                    />
                ) : (
                    <div className="flex flex-col gap-2.5">
                        {batches.map((batch) => (
                            <BatchHistoryCard
                                key={batch.id}
                                batch={batch}
                                subtitle={
                                    <span className="flex items-center gap-1.5">
                                        <span className="truncate">
                                            {batch.farm?.name ?? 'Unknown Farm'}
                                        </span>
                                        <ArrowRight className="size-3 shrink-0 text-orange-500" />
                                        <span className="truncate">
                                            {batch.current_owner?.name ??
                                                'Unknown'}
                                        </span>
                                    </span>
                                }
                            />
                        ))}
                    </div>
                )}

                <Pagination meta={pagination} />
            </div>
        </>
    );
}

DistributorHistory.layout = {
    breadcrumbs: [
        {
            title: 'History',
            href: '/logistics/history',
        },
    ],
};
