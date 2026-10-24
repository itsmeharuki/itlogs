import { Head } from '@inertiajs/react';
import { Package, Search, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { EmptyState } from '@/components/common/empty-state';
import { MobileDateFilter } from '@/components/common/mobile-date-filter';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { EggBatch } from '@/types';

export type InventoryItem = {
    batch: EggBatch | null;
    moved_at: string | null;
    counterparty: string | null;
    /** Trays in this holding/movement (may differ from the lot's original size). */
    quantity_trays: number;
};

export type InventoryTab = {
    key: string;
    label: string;
    count: number;
    items: InventoryItem[];
    emptyTitle: string;
    emptyDescription: string;
    /** Short text under the reference, e.g. "From Green Valley Farm · MEDIUM · 240 trays" */
    subtitle: (item: InventoryItem) => string;
    /** Short date line, e.g. "Received June 23, 2026" */
    dateLabel: (item: InventoryItem) => string;
    /** Optional per-row action rendered at the end of each item card. */
    itemAction?: (item: InventoryItem) => React.ReactNode;
};

type Props = {
    pageTitle: string;
    pageSubtitle: string;
    heroTitle: string;
    heroSubtitle: string;
    /** Overrides the search placeholder — defaults to "Search {tab label}...". */
    searchPlaceholder?: string;
    /** Optional page-level action (e.g. Generate Report) shown next to the heading. */
    toolbarAction?: React.ReactNode;
    stats: {
        label: string;
        sub: string;
        value: number;
        icon: LucideIcon;
        color: string;
        iconColor: string;
    }[];
    tabs: InventoryTab[];
};

export function InventoryView({
    pageTitle,
    pageSubtitle,
    heroTitle,
    heroSubtitle,
    searchPlaceholder,
    toolbarAction,
    stats,
    tabs,
}: Props) {
    const [activeTab, setActiveTab] = useState(tabs[0]?.key ?? '');
    const [query, setQuery] = useState('');
    const [date, setDate] = useState('');

    const active = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];

    const hasFilters = Boolean(query.trim() || date);

    const clearFilters = () => {
        setQuery('');
        setDate('');
    };

    // Client-side filter so a long inventory is easy to navigate: free-text
    // search matches reference code, counterparty, grade, status and quantity;
    // the date picker matches the item's movement date (same day).
    const visibleItems = useMemo(() => {
        if (!active) {
            return [];
        }

        const term = query.trim().toLowerCase();

        return active.items.filter((item) => {
            if (date) {
                const day = item.moved_at ? item.moved_at.slice(0, 10) : null;

                if (day !== date) {
                    return false;
                }
            }

            if (!term) {
                return true;
            }

            const batch = item.batch;

            const haystack = [
                batch?.reference_code,
                item.counterparty,
                batch?.egg_grade,
                batch?.shell_quality,
                batch?.status,
                batch?.flock_id,
                batch?.coop_number,
                batch ? `${batch.quantity_trays} trays` : null,
                active.subtitle(item),
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return haystack.includes(term);
        });
    }, [active, query, date]);

    return (
        <>
            <Head title={`${pageTitle} Inventory`} />

            <div className="flex flex-col gap-4 md:gap-6 lg:gap-10">
                {/* ── Mobile header ── */}
                <div className="md:hidden">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                        {/* Page action floats inside the banner, top-right —
                            absolutely positioned so the banner keeps its
                            original height */}
                        {toolbarAction && (
                            <div className="absolute top-3 right-3">
                                {toolbarAction}
                            </div>
                        )}
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt="ItLogs Mascot"
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                    {heroTitle}
                                </p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    {heroSubtitle}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Desktop header ── */}
                <div className="hidden md:block">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                {pageTitle}
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                {pageSubtitle}
                            </p>
                        </div>
                        {toolbarAction}
                    </div>
                </div>

                {/* ── Inventory stats ── */}
                <div className="grid grid-cols-3 gap-3">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3 shadow-sm sm:p-4 dark:border-white/[0.06] dark:bg-zinc-800/50"
                        >
                            <div className="flex items-center gap-2.5">
                                <span
                                    className={cn(
                                        'flex size-9 items-center justify-center rounded-2xl',
                                        stat.color,
                                    )}
                                >
                                    <stat.icon
                                        className={cn(
                                            'size-[18px]',
                                            stat.iconColor,
                                        )}
                                    />
                                </span>
                            </div>
                            <p className="mt-2 text-xl leading-tight font-extrabold text-zinc-900 sm:text-2xl dark:text-zinc-100">
                                {stat.value}
                            </p>
                            <p className="text-[10px] font-semibold text-zinc-900/50 sm:text-[11px] dark:text-zinc-100/50">
                                {stat.label}
                            </p>
                            <p className="mt-0.5 hidden text-[10px] text-zinc-900/40 sm:block dark:text-zinc-100/40">
                                {stat.sub}
                            </p>
                        </div>
                    ))}
                </div>

                {/* ── Filters (search + date, same layout as History) — always visible ── */}
                {active && (
                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_5.75rem] gap-1.5 sm:grid-cols-[20rem_9rem] sm:gap-2.5">
                        <div className="relative min-w-0">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40 dark:text-zinc-100/40" />
                            <Input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={
                                    searchPlaceholder ??
                                    'Search reference, farm...'
                                }
                                aria-label={`Search ${active.label.toLowerCase()} inventory`}
                                className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                            />
                        </div>

                        <MobileDateFilter
                            value={date}
                            onChange={setDate}
                            label={`${active.label} date`}
                            className="min-w-0"
                        />
                    </div>
                )}

                {/* ── Tab switcher ── */}
                <div className="flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-100/15 dark:bg-zinc-900/60">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={cn(
                                'flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold whitespace-nowrap transition-all sm:text-sm',
                                activeTab === tab.key
                                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                                    : 'text-zinc-900/50 hover:text-zinc-900 dark:text-zinc-100/50 dark:hover:text-zinc-100',
                            )}
                        >
                            <span className="truncate">{tab.label}</span>
                            <span
                                className={cn(
                                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                    activeTab === tab.key
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-zinc-900/10 text-zinc-900/60 dark:bg-zinc-100/10 dark:text-zinc-100/60',
                                )}
                            >
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* ── Active tab list ── */}
                {active &&
                    active.items.length > 0 &&
                    (hasFilters ? (
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-zinc-900/40 dark:text-zinc-100/40">
                                Showing {visibleItems.length} of{' '}
                                {active.items.length}
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-50 hover:text-orange-700 dark:text-orange-300 dark:hover:bg-orange-500/10"
                            >
                                <X className="size-3" />
                                Clear filters
                            </button>
                        </div>
                    ) : null)}
                {active && active.items.length === 0 ? (
                    <EmptyState
                        title={active.emptyTitle}
                        description={active.emptyDescription}
                        variant="compact"
                    />
                ) : visibleItems.length === 0 ? (
                    <EmptyState
                        icon={Search}
                        title="No matches"
                        description={`Nothing in ${active?.label.toLowerCase()} matches the current filters.`}
                        variant="compact"
                    />
                ) : (
                    <div className="flex flex-col gap-2.5">
                        {visibleItems.map((item, index) => {
                            const batch = item.batch;

                            return (
                                <div
                                    key={`${active.key}-${batch?.id ?? 'unknown'}-${index}`}
                                    className="rounded-2xl border border-zinc-100 bg-white p-4 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                                <Package className="size-5 text-orange-500" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                        {batch?.reference_code ??
                                                            'Unknown batch'}
                                                    </p>
                                                    {batch && (
                                                        <BatchStatusBadge
                                                            status={
                                                                batch.status
                                                            }
                                                        />
                                                    )}
                                                </div>
                                                <p className="mt-0.5 truncate text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                                    {active.subtitle(item)}
                                                </p>
                                                <p className="mt-0.5 text-[11px] font-medium text-zinc-900/40 dark:text-zinc-100/40">
                                                    {active.dateLabel(item)}
                                                </p>
                                            </div>
                                        </div>
                                        {active.itemAction?.(item)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
