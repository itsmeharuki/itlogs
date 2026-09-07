import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CirclePlus,
    Egg,
    EllipsisVertical,
    Package,
    Search,
    Tag,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BatchForm } from '@/components/batch/batch-form';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { formatDate } from '@/lib/utils';
import { show } from '@/routes/farm/batches';
import type {
    BatchFilters,
    BatchStatus,
    EggBatch,
    PaginationMeta,
} from '@/types';
import { BATCH_STATUS_LABELS } from '@/types';

type Props = {
    batches: EggBatch[];
    pagination: PaginationMeta;
    filters: BatchFilters;
};

const STATUS_OPTIONS = Object.entries(BATCH_STATUS_LABELS) as [
    BatchStatus,
    string,
][];

const INPUT_CLASS =
    'rounded-xl border border-zinc-200 bg-brand-white pl-10 font-sans font-semibold text-sm text-zinc-900 placeholder:text-zinc-900/40 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

export default function FarmBatches({ batches, pagination, filters }: Props) {
    const pathname = usePage().url.split('?')[0];
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState<BatchStatus | 'ALL'>(
        filters.status || 'ALL',
    );
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const debouncedSearch = useDebouncedValue(search, 400);
    const isFirstRender = useRef(true);
    const hasFilters = Boolean(
        search || status !== 'ALL' || dateFrom || dateTo,
    );

    const clearFilters = () => {
        setSearch('');
        setStatus('ALL');
        setDateFrom('');
        setDateTo('');
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;

            return;
        }

        router.get(
            pathname,
            {
                search: debouncedSearch || undefined,
                status: status === 'ALL' ? undefined : status,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            {
                preserveState: true,
                replace: true,
                only: ['batches', 'pagination', 'filters'],
            },
        );
    }, [dateFrom, dateTo, debouncedSearch, status, pathname]);

    // Auto-open create modal when navigated from New Batch FAB
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);

        if (params.get('create') === '1') {
            setShowCreateModal(true);
            window.history.replaceState({}, '', pathname);
        }
    }, [pathname]);

    return (
        <>
            <Head title="My Batches" />

            <div className="flex flex-col gap-4 pb-24 md:gap-6 md:pb-0 lg:gap-10">
                {/* ═══════════════════════════════════════════════════════════
                    DESKTOP LAYOUT — untouched, hidden on mobile
                ═══════════════════════════════════════════════════════════ */}
                <div className="hidden flex-col gap-4 md:flex md:gap-6 lg:gap-10">
                    {/* ── Page header ── */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="font-cartoon text-2xl font-bold text-zinc-900 sm:text-3xl md:text-4xl dark:text-zinc-100">
                                My Batches
                            </h1>
                            <p className="mt-1 hidden text-sm text-zinc-900/60 sm:block dark:text-zinc-100/60">
                                Every batch you record gets a QR label that tracks
                                it from farm to shelf.
                            </p>
                        </div>
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            size="sm"
                            className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold sm:h-auto sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
                        >
                            <CirclePlus className="size-4" />
                            <span className="sm:hidden">New</span>
                            <span className="hidden sm:inline">New Batch</span>
                        </Button>
                    </div>

                    {/* ── Filters ── */}
                    <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50 sm:p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    Filter batches
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                    Search by credentials, status, or laying date
                                </p>
                            </div>
                            {hasFilters && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="h-8 rounded-lg px-2.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 hover:text-orange-700 dark:text-orange-300 dark:hover:bg-orange-500/10"
                                >
                                    <X className="size-3.5" />
                                    Clear
                                </Button>
                            )}
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_11rem_10rem_10rem]">
                            <div className="relative min-w-0">
                            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search flock, coop, health cert..."
                                className={INPUT_CLASS}
                                aria-label="Search batches"
                            />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                    Status
                                </label>
                                <Select
                                    value={status}
                                    onValueChange={(value: BatchStatus | 'ALL') =>
                                        setStatus(value)
                                    }
                                >
                                    <SelectTrigger
                                        className="w-full rounded-xl border-zinc-200 bg-zinc-50 font-sans text-sm font-semibold dark:border-zinc-100/25 dark:bg-zinc-900 dark:text-zinc-100"
                                        aria-label="Filter by status"
                                    >
                                        <SelectValue placeholder="All statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All statuses</SelectItem>
                                        {STATUS_OPTIONS.map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <label>
                                <span className="mb-1.5 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                    From
                                </span>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(event) => setDateFrom(event.target.value)}
                                    aria-label="Filter batches from date"
                                    className={`${INPUT_CLASS} pl-3`}
                                />
                            </label>

                            <label>
                                <span className="mb-1.5 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                    To
                                </span>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(event) => setDateTo(event.target.value)}
                                    aria-label="Filter batches to date"
                                    className={`${INPUT_CLASS} pl-3`}
                                />
                            </label>
                        </div>
                    </div>

                    {/* ── Batch list ── */}
                    {batches.length === 0 ? (
                        /* Desktop keeps only the header "New Batch" button — the
                           empty-state one would duplicate it (redundant). */
                        <EmptyState
                            title="No batches yet"
                            description="Record your first batch to get a tracking label."
                        />
                    ) : (
                        <>
                            {/* Mobile: native-style cards */}
                            <div className="flex flex-col md:hidden">
                                {batches.map((batch) => (
                                    <Link
                                        key={batch.id}
                                        href={show(batch.id)}
                                        className="flex items-center gap-3 border-b border-zinc-100 px-1 py-3.5 transition-colors active:bg-zinc-50 dark:border-white/5 dark:active:bg-zinc-800/50"
                                    >
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400">
                                            <Package className="size-5 stroke-[2] text-zinc-900" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                    {batch.reference_code}
                                                </p>
                                                <BatchStatusBadge
                                                    status={batch.status}
                                                />
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                                {formatDate(batch.laying_date)} · {batch.egg_grade} · {batch.quantity_trays} trays
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button
                                                        type="button"
                                                        aria-label={`Actions for ${batch.reference_code}`}
                                                        className="flex size-9 items-center justify-center rounded-lg text-zinc-400 active:scale-95 dark:text-zinc-500"
                                                        onClick={(e) => e.preventDefault()}
                                                    >
                                                        <EllipsisVertical className="size-5" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-44 rounded-xl border border-zinc-200 p-1 dark:border-zinc-100/25"
                                                >
                                                    <DropdownMenuItem
                                                        asChild
                                                        className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                    >
                                                        <Link href={show(batch.id)}>
                                                            <Tag className="size-4" />
                                                            View Label
                                                        </Link>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Desktop: table-like list */}
                            <div className="hidden overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white md:block dark:border-zinc-100/25">
                                <ul className="divide-y divide-zinc-100 dark:divide-zinc-100/25">
                                    {batches.map((batch) => (
                                        <li
                                            key={batch.id}
                                            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                                        <Package className="size-3.5 text-zinc-900" />
                                                    </span>
                                                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {batch.reference_code}
                                                    </p>
                                                    <BatchStatusBadge
                                                        status={batch.status}
                                                    />
                                                </div>
                                                <p className="mt-2 text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                    Laid{' '}
                                                    {formatDate(batch.laying_date)}{' '}
                                                    · {batch.egg_grade} ·{' '}
                                                    {batch.quantity_trays} trays ·{' '}
                                                    {batch.total_egg_count.toLocaleString()}{' '}
                                                    eggs
                                                </p>
                                                <p className="mt-1.5 text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                                    Held by{' '}
                                                    {batch.current_owner?.name ??
                                                        batch.farm?.name}
                                                </p>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        size="icon"
                                                        variant="outline"
                                                        aria-label={`Actions for ${batch.reference_code}`}
                                                        className="min-h-[44px] min-w-[44px] rounded-xl border border-zinc-200 hover:bg-yellow-100/70 dark:border-zinc-100/25"
                                                    >
                                                        <EllipsisVertical className="size-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-44 rounded-xl border border-zinc-200 p-1 dark:border-zinc-100/25"
                                                >
                                                    <DropdownMenuItem
                                                        asChild
                                                        className="cursor-pointer rounded-lg py-2 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                    >
                                                        <Link href={show(batch.id)}>
                                                            <Tag className="size-4" />
                                                            View Label
                                                        </Link>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <Pagination meta={pagination} />
                        </>
                    )}
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    MOBILE LAYOUT — 6-Zone Structure (< 768px)
                ═══════════════════════════════════════════════════════════ */}
                <div className="flex flex-col gap-3.5 md:hidden">
                    {/* ── Zone 2: Hero Title & Banner Card ── */}
                    <div>
                        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                            <div className="flex items-start gap-4">
                                <img
                                    src="/images/mascot.png"
                                    alt="ItLogs Mascot"
                                    className="size-20 shrink-0 drop-shadow-md"
                                />
                                <div className="min-w-0 flex-1 pt-1">
                                    <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                        Record &amp; Track
                                    </p>
                                    <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                        Create batches with QR labels that track from farm to shelf.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Zone 4: Batch Summary ── */}
                    <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-2xl bg-orange-50">
                                    <Egg className="size-[18px] text-orange-500" />
                                </span>
                                <div>
                                    <p className="text-xl font-extrabold leading-tight text-zinc-900 dark:text-zinc-100">
                                        {pagination.total}
                                    </p>
                                    <p className="text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                        Batches
                                    </p>
                            </div>
                        </div>
                    </div>

                    {/* ── Search & Filters ── */}
                    <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Filter batches</p>
                                <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">Search and narrow your batch list</p>
                            </div>
                            {hasFilters && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="h-8 rounded-lg px-2.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 hover:text-orange-700 dark:text-orange-300 dark:hover:bg-orange-500/10"
                                >
                                    <X className="size-3.5" />
                                    Clear
                                </Button>
                            )}
                        </div>
                        <div className="relative">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search flock, coop..."
                                className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                aria-label="Search batches"
                            />
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                            <label>
                                <span className="mb-1 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">From</span>
                                <Input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(event) => setDateFrom(event.target.value)}
                                    aria-label="Filter batches from date"
                                    className="h-11 rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </label>
                            <label>
                                <span className="mb-1 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">To</span>
                                <Input
                                    type="date"
                                    value={dateTo}
                                    onChange={(event) => setDateTo(event.target.value)}
                                    aria-label="Filter batches to date"
                                    className="h-11 rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </label>
                        </div>
                        <div className="mt-2.5">
                            <Select
                                value={status}
                                onValueChange={(value: BatchStatus | 'ALL') => setStatus(value)}
                            >
                                <SelectTrigger className="h-11 w-full rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900" aria-label="Filter by status">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All statuses</SelectItem>
                                    {STATUS_OPTIONS.map(([value, label]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* ── Zone 5: Highlight Widget & Stacked Card List ── */}
                    {batches.length === 0 ? (
                        <EmptyState
                            title="No batches yet"
                            description="Record your first batch to get a tracking label."
                            variant="compact"
                        />
                    ) : (
                        <div className="flex flex-col gap-2.5">
                            {batches.map((batch) => (
                                <Link
                                    key={batch.id}
                                    href={show(batch.id)}
                                    className="flex items-center justify-between rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm transition-all active:scale-[0.98] dark:border-white/[0.06] dark:bg-zinc-800/50"
                                >
                                    <div className="flex items-center gap-3">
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
                                                {formatDate(batch.laying_date)} · {batch.egg_grade} · {batch.quantity_trays} trays
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label={`Actions for ${batch.reference_code}`}
                                                    className="flex size-9 items-center justify-center rounded-lg text-zinc-400 active:scale-95 dark:text-zinc-500"
                                                    onClick={(e) => e.preventDefault()}
                                                >
                                                    <EllipsisVertical className="size-5" />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                align="end"
                                                className="w-44 rounded-xl border border-zinc-200 p-1 dark:border-zinc-100/25"
                                            >
                                                <DropdownMenuItem
                                                    asChild
                                                    className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                >
                                                    <Link href={show(batch.id)}>
                                                        <Tag className="size-4" />
                                                        View Label
                                                    </Link>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    <Pagination meta={pagination} />
                </div>
            </div>

            {/* ── Create Batch Modal ── */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="!flex !max-h-[82dvh] !flex-col !gap-0 !overflow-hidden !rounded-t-2xl !border-0 !bg-white !p-0 !shadow-none sm:!max-h-[88vh] sm:!rounded-2xl sm:!border sm:!border-orange-200 sm:!max-w-[53rem] dark:sm:!border-orange-100/30 dark:!bg-zinc-800">
                    {/* Header */}
                    <DialogHeader className="border-b border-orange-100 bg-orange-50/50 px-4 py-3 text-left sm:px-6 sm:py-5 dark:border-orange-100/15 dark:bg-orange-900/10">
                        <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-500">
                                <img
                                    src="/images/mascot.png"
                                    alt="ItLogs"
                                    className="size-6 object-contain"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <DialogTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    Record a Batch
                                </DialogTitle>
                                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                    Create a new egg batch and generate a tracking QR label.
                                </p>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Content */}
                    <div className="min-h-0 flex-1 overflow-y-auto border-t border-orange-100 bg-dot-subtle px-4 py-4 sm:px-6 sm:py-5 dark:border-orange-100/15">
                        <BatchForm
                            onSuccess={() => {
                                setShowCreateModal(false);
                                router.reload({
                                    only: ['batches', 'pagination'],
                                });
                            }}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

FarmBatches.layout = {
    breadcrumbs: [
        {
            title: 'My Batches',
            href: '/farm/batches',
        },
    ],
};
