import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Boxes,
    PackageCheck,
    ShoppingBasket,
    Truck,
} from 'lucide-react';
import { BatchHistoryCard } from '@/components/batch-history-card';
import { EmptyState } from '@/components/empty-state';
import { Pagination } from '@/components/pagination';
import type { EggBatch, PaginationMeta } from '@/types';

type Stats = {
    total: number;
    pickedUp: number;
    delivered: number;
    rejected: number;
};

type Props = {
    batches: EggBatch[];
    pagination: PaginationMeta;
    stats: Stats;
};

export default function DistributorHistory({ batches, pagination, stats }: Props) {
    const statCards = [
        { label: 'Total Handled', value: stats.total, icon: Boxes, color: 'bg-yellow-400' },
        { label: 'In My Custody', value: stats.pickedUp, icon: Truck, color: 'bg-orange-500' },
        { label: 'Delivered', value: stats.delivered, icon: ShoppingBasket, color: 'bg-yellow-400' },
        { label: 'Rejected', value: stats.rejected, icon: AlertTriangle, color: 'bg-red-100 dark:bg-red-500/20' },
    ];

    return (
        <>
            <Head title="Distributor History" />

            <div className="flex flex-col gap-4 md:gap-6 lg:gap-10">
                {/* ── Mobile Header ── */}
                <div className="md:hidden">
                    <h1 className="font-cartoon text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                        Distributor History
                    </h1>
                    <p className="mt-1 max-w-[280px] text-[11px] leading-relaxed text-zinc-900/50 dark:text-zinc-100/50">
                        Your scan activity — batches you picked up from farms and delivered to retailers.
                    </p>
                    <div className="mt-2 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt=""
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">{stats.total} Batches Handled</p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    {stats.delivered} delivered · {stats.pickedUp} in custody · {stats.rejected} rejected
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
                                Your scan activity — batches you picked up from farms and delivered to retailers.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Stats Grid ── */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {statCards.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-zinc-200 bg-brand-white p-4 dark:border-zinc-100/25"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                    {stat.label}
                                </span>
                                <span className={`flex size-7 items-center justify-center rounded-lg ${stat.color}`}>
                                    <stat.icon className="size-3.5 stroke-[2.5] text-zinc-900" />
                                </span>
                            </div>
                            <p className="mt-2 font-cartoon text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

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
                                        <span className="truncate">{batch.farm?.name ?? 'Unknown Farm'}</span>
                                        <ArrowRight className="size-3 shrink-0 text-orange-500" />
                                        <span className="truncate">{batch.current_owner?.name ?? 'Unknown'}</span>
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
