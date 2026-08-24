import { Head, router } from '@inertiajs/react';
import { Package, Search, ShoppingBasket } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { FreshnessBadge } from '@/components/freshness-badge';
import { Pagination } from '@/components/pagination';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { BatchFilters, EggBatch, PaginationMeta } from '@/types';

type Props = {
    inventory: EggBatch[];
    inventoryPagination: PaginationMeta;
    filters: BatchFilters;
};

const SHELF_TABS = [
    { value: 'ALL', label: 'All' },
    { value: 'FRESH', label: 'Fresh' },
    { value: 'NEAR_EXPIRY', label: 'Near Expiry' },
    { value: 'EXPIRED', label: 'Expired' },
] as const;

export default function RetailIndex({
    inventory,
    inventoryPagination,
    filters,
}: Props) {
    const [search, setSearch] = useState('');

    const filtered = inventory.filter((batch) => {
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

    const setShelfTab = (tab: string) => {
        router.get(
            window.location.pathname,
            { shelf_status: tab === 'ALL' ? undefined : tab },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['inventory', 'inventoryPagination', 'filters'],
            },
        );
    };

    return (
        <>
            <Head title="Shelf Inventory" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ═══════════════════════════════════════════════════════════
                    DESKTOP LAYOUT — untouched, hidden on mobile
                ═══════════════════════════════════════════════════════════ */}
                <div className="hidden flex-col gap-8 lg:flex lg:gap-10">
                    {/* ── Page header ── */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                Inventory
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Batches currently on your shelf.
                            </p>
                        </div>
                    </div>

                    {/* ── Shelf inventory ── */}
                    <section>
                        <div className="mb-5 flex items-center gap-2">
                            <ShoppingBasket className="size-5 stroke-[2.5] text-orange-500" />
                            <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                On your shelf
                            </h2>
                            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                                {inventoryPagination.total}
                            </span>
                        </div>

                        {/* Shelf tabs */}
                        <div className="mb-4 flex flex-wrap gap-1.5">
                            {SHELF_TABS.map((tab) => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => setShelfTab(tab.value)}
                                    className={`min-h-[44px] cursor-pointer rounded-xl px-3 text-sm font-semibold transition-colors ${
                                        (filters.shelf_status ?? 'ALL') ===
                                        tab.value
                                            ? 'bg-orange-500 text-zinc-900'
                                            : 'border border-zinc-200 bg-brand-white text-zinc-900/60 hover:bg-yellow-100/70 dark:border-white/10 dark:bg-zinc-800/50 dark:text-zinc-100/60 dark:hover:bg-yellow-400/10'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <div className="mb-4">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search reference, farm..."
                                    className="rounded-xl border border-zinc-200 bg-brand-white pl-10 font-sans text-sm text-zinc-900 placeholder:text-zinc-900/40 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                />
                            </div>
                        </div>

                        {inventory.length === 0 ? (
                            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-16 text-center dark:bg-yellow-400/5">
                                <span className="flex size-14 items-center justify-center rounded-xl bg-yellow-400">
                                    <ShoppingBasket className="size-7 stroke-[2.5] text-zinc-900" />
                                </span>
                                <div>
                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        Shelf is empty
                                    </p>
                                    <p className="mt-1 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                        Receive a delivery to add batches here.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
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
                                                            {batch.farm?.name} ·{' '}
                                                            {batch.egg_grade} ·{' '}
                                                            {batch.quantity_trays}{' '}
                                                            trays · Expires{' '}
                                                            {formatDate(
                                                                batch.expiry_date,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <FreshnessBadge
                                                        daysRemaining={
                                                            batch.days_remaining
                                                        }
                                                    />
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>
                                <Pagination meta={inventoryPagination} />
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
                            Inventory
                        </h1>
                        <p className="mt-1 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                            Batches currently on your shelf.
                        </p>
                        <div className="mt-2 overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 p-4 text-white shadow-lg shadow-orange-500/20">
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/mascot.png"
                                    alt="ItLogs Mascot"
                                    className="size-12 shrink-0 rounded-xl object-cover"
                                />
                                <div>
                                    <p className="text-sm font-bold">On Your Shelf</p>
                                    <p className="mt-0.5 text-xs text-white/70">
                                        {inventoryPagination.total} batch{inventoryPagination.total !== 1 ? 'es' : ''} tracked
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Zone 3: Quick Actions Horizontal Scroller ── */}
                    <div className="flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                        {SHELF_TABS.map((tab) => (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => setShelfTab(tab.value)}
                                className="flex shrink-0 flex-col items-center gap-1.5"
                            >
                                <span
                                    className={`flex size-[52px] items-center justify-center rounded-2xl border shadow-sm shadow-black/[0.04] ${
                                        (filters.shelf_status ?? 'ALL') ===
                                        tab.value
                                            ? 'border-orange-500 bg-orange-500 text-white'
                                            : 'border-zinc-100 bg-white text-zinc-900/60'
                                    }`}
                                >
                                    <span className="text-[11px] font-bold">
                                        {tab.label.slice(0, 4)}
                                    </span>
                                </span>
                                <span className="text-[11px] font-semibold text-zinc-900/60">
                                    {tab.label}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* ── Zone 4: Split Summary Grid (2-Columns) ── */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-2xl bg-orange-50">
                                    <ShoppingBasket className="size-[18px] text-orange-500" />
                                </span>
                                <div>
                                    <p className="text-xl font-extrabold leading-tight text-zinc-900 dark:text-zinc-100">
                                        {inventoryPagination.total}
                                    </p>
                                    <p className="text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                        On Shelf
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-2xl bg-orange-50">
                                    <Package className="size-[18px] text-orange-500" />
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
                    {inventory.length === 0 ? (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                    <ShoppingBasket className="size-5 text-orange-500" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        Shelf is empty
                                    </p>
                                    <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                        Receive a delivery to add batches here.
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
                                                    <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                        {batch.reference_code}
                                                    </p>
                                                    <BatchStatusBadge
                                                        status={batch.status}
                                                    />
                                                </div>
                                                <p className="mt-1.5 truncate pl-10 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                                    {batch.farm?.name} · {batch.egg_grade} · {batch.quantity_trays} trays · Expires {formatDate(batch.expiry_date)}
                                                </p>
                                            </div>
                                            <FreshnessBadge
                                                daysRemaining={batch.days_remaining}
                                            />
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}

                    <Pagination meta={inventoryPagination} />
                </div>
            </div>
        </>
    );
}

RetailIndex.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: '/retail',
        },
    ],
};
