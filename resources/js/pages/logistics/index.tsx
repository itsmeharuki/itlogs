import { Head, router } from '@inertiajs/react';
import { ArrowRight, Egg, Package, Search, Truck } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    myCustody: EggBatch[];
};

export default function LogisticsIndex({ myCustody }: Props) {
    const [search, setSearch] = useState('');

    const filtered = myCustody.filter((batch) => {
        if (!search.trim()) {
            return true;
        }

        const q = search.toLowerCase();

        return (
            batch.reference_code.toLowerCase().includes(q) ||
            batch.farm?.name?.toLowerCase().includes(q) ||
            batch.egg_grade?.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head title="Distributor" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ═══════════════════════════════════════════════════════════
                    DESKTOP LAYOUT — untouched, hidden on mobile
                ═══════════════════════════════════════════════════════════ */}
                <div className="hidden flex-col gap-8 md:flex md:gap-10">
                    {/* ── Page header ── */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                Distributor
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Batches currently in your custody.
                            </p>
                        </div>
                    </div>

                    {/* ── In my custody ── */}
                    <section>
                        <div className="mb-5 flex items-center gap-2">
                            <Truck className="size-5 stroke-[2.5] text-orange-500" />
                            <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                In your custody
                            </h2>
                            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                                {myCustody.length}
                            </span>
                        </div>

                        {myCustody.length === 0 ? (
                            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-16 text-center dark:bg-yellow-400/5">
                                <span className="flex size-14 items-center justify-center rounded-xl bg-yellow-400">
                                    <Truck className="size-7 stroke-[2.5] text-zinc-900" />
                                </span>
                                <div>
                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        No batches in custody
                                    </p>
                                    <p className="mt-1 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                        Go to Available to pick up batches from
                                        farms.
                                    </p>
                                </div>
                                <Button
                                    onClick={() =>
                                        router.get('/logistics/available')
                                    }
                                    className="mt-1 rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
                                >
                                    <Egg className="size-4" />
                                    Browse Available
                                    <ArrowRight className="size-4" />
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Search */}
                                <div className="mb-4">
                                    <div className="relative w-full sm:max-w-xs">
                                        <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                                        <Input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Search reference, farm..."
                                            className="rounded-xl border border-zinc-200 bg-brand-white pl-10 font-sans text-sm text-zinc-900 placeholder:text-zinc-900/40 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                        />
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white dark:border-zinc-100/25">
                                    <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                        {filtered.length === 0 ? (
                                            <li className="px-5 py-10 text-center">
                                                <p className="text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                                    No batches match "{search}"
                                                </p>
                                            </li>
                                        ) : (
                                            filtered.map((batch) => (
                                                <li
                                                    key={batch.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                                                <Package className="size-3.5 text-zinc-900" />
                                                            </span>
                                                            <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                                {
                                                                    batch.reference_code
                                                                }
                                                            </p>
                                                            <BatchStatusBadge
                                                                status={
                                                                    batch.status
                                                                }
                                                            />
                                                        </div>
                                                        <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                            From {batch.farm?.name}{' '}
                                                            · {batch.egg_grade} ·{' '}
                                                            {batch.quantity_trays}{' '}
                                                            trays ·{' '}
                                                            {batch.total_egg_count.toLocaleString()}{' '}
                                                            eggs
                                                        </p>
                                                        <p className="mt-1 text-xs text-zinc-900/40 dark:text-zinc-100/40">
                                                            Laid{' '}
                                                            {formatDate(
                                                                batch.laying_date,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="hidden text-xs font-medium text-zinc-900/50 sm:inline dark:text-zinc-100/50">
                                                            Awaiting retailer
                                                        </span>
                                                    </div>
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>
                            </>
                        )}
                    </section>
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    MOBILE LAYOUT — 6-Zone Structure (< 768px)
                ═══════════════════════════════════════════════════════════ */}
                <div className="flex flex-col gap-4 md:hidden">
                    {/* ── Zone 2: Hero Title & Banner Card ── */}
                    <div className="mt-1">
                        <h1 className="font-cartoon text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                            Distributor
                        </h1>
                        <p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-zinc-900/50 dark:text-zinc-100/50">
                            Batches currently in your custody.
                        </p>
                        <div className="mt-2 overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 p-4 text-white shadow-lg shadow-orange-500/20">
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/mascot.png"
                                    alt="ItLogs Mascot"
                                    className="size-12 shrink-0 rounded-xl object-cover"
                                />
                                <div>
                                    <p className="text-sm font-bold">In Your Custody</p>
                                    <p className="mt-0.5 text-xs text-white/70">
                                        {myCustody.length} batch{myCustody.length !== 1 ? 'es' : ''} awaiting delivery
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Zone 3: Quick Actions Horizontal Scroller ── */}
                    <div className="flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                        <button
                            type="button"
                            onClick={() => router.get('/logistics/available')}
                            className="flex shrink-0 flex-col items-center gap-1.5"
                        >
                            <span className="flex size-[52px] items-center justify-center rounded-2xl border border-orange-100 bg-orange-50 shadow-sm shadow-orange-500/[0.06]">
                                <Package className="size-5 text-orange-600" />
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-900/60">
                                Available
                            </span>
                        </button>
                    </div>

                    {/* ── Zone 4: Split Summary Grid (2-Columns) ── */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-2xl bg-orange-50">
                                    <Truck className="size-[18px] text-orange-500" />
                                </span>
                                <div>
                                    <p className="text-xl font-extrabold leading-tight text-zinc-900 dark:text-zinc-100">
                                        {myCustody.length}
                                    </p>
                                    <p className="text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                        In Custody
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-2xl bg-orange-50">
                                    <Egg className="size-[18px] text-orange-500" />
                                </span>
                                <div>
                                    <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                        {filtered.length}
                                    </p>
                                    <p className="text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                        Results
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Zone 5: Highlight Widget & Stacked Card List ── */}
                    {myCustody.length === 0 ? (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                    <Truck className="size-5 text-orange-500" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        No batches in custody
                                    </p>
                                    <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                        Go to Available to pick up batches from farms.
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Search */}
                            <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                                <div className="relative">
                                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40" />
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search reference, farm..."
                                        className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5">
                                {filtered.length === 0 ? (
                                    <div className="rounded-2xl border border-zinc-100 bg-white p-5 text-center shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                                        <p className="text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                            No batches match "{search}"
                                        </p>
                                    </div>
                                ) : (
                                    filtered.map((batch) => (
                                        <div
                                            key={batch.id}
                                            className="flex items-center justify-between rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                                        <Package className="size-[18px] text-orange-500" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                                {batch.reference_code}
                                                            </p>
                                                            <BatchStatusBadge
                                                                status={batch.status}
                                                            />
                                                        </div>
                                                        <p className="mt-0.5 truncate text-[11px] text-zinc-900/50 dark:text-zinc-100/50">
                                                            From {batch.farm?.name} · {batch.egg_grade} · {batch.quantity_trays} trays
                                                        </p>
                                                        <p className="mt-0.5 text-[10px] text-zinc-900/40 dark:text-zinc-100/40">
                                                            Laid {formatDate(batch.laying_date)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

LogisticsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Distributor',
            href: '/logistics',
        },
    ],
};
