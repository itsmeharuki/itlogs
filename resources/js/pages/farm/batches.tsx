import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Check,
    Egg,
    EllipsisVertical,
    Link2,
    Package,
    PlusCircle,
    Search,
    Tag,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BatchForm } from '@/components/batch-form';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Pagination } from '@/components/pagination';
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
    const [status, setStatus] = useState<BatchStatus | ''>(
        filters.status ?? '',
    );
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const debouncedSearch = useDebouncedValue(search, 400);
    const isFirstRender = useRef(true);

    const copyTraceUrl = async (batch: EggBatch) => {
        await navigator.clipboard.writeText(batch.trace_url);
        setCopiedId(batch.id);
        window.setTimeout(() => setCopiedId(null), 2000);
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
                status: status || undefined,
            },
            {
                preserveState: true,
                replace: true,
                only: ['batches', 'pagination', 'filters'],
            },
        );
    }, [debouncedSearch, status, pathname]);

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
                            <PlusCircle className="size-4" />
                            <span className="sm:hidden">New</span>
                            <span className="hidden sm:inline">New Batch</span>
                        </Button>
                    </div>

                    {/* ── Filters ── */}
                    <div className="flex gap-2 sm:flex-row sm:items-center sm:gap-3">
                        <div className="relative min-w-0 flex-[2] sm:max-w-xs">
                            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search flock, coop, health cert..."
                                className={INPUT_CLASS}
                                aria-label="Search batches"
                            />
                        </div>

                        <Select
                            value={status}
                            onValueChange={(value: BatchStatus | '') =>
                                setStatus(value)
                            }
                        >
                            <SelectTrigger
                                className="w-28 shrink-0 rounded-xl border-zinc-200 bg-brand-white font-sans text-sm font-semibold sm:w-48 dark:border-zinc-100/25 dark:text-zinc-100"
                                aria-label="Filter by status"
                            >
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">All statuses</SelectItem>
                                {STATUS_OPTIONS.map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* ── Batch list ── */}
                    {batches.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-12 text-center dark:bg-yellow-400/5">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-yellow-400">
                                <Egg className="size-6 stroke-[2.5] text-zinc-900" />
                            </span>
                            <div>
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    No batches yet
                                </p>
                                <p className="mt-1 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                    Record your first batch to get a tracking label.
                                </p>
                            </div>
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="mt-1 rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
                            >
                                <PlusCircle className="size-5" />
                                Record a Batch
                            </Button>
                        </div>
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
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            copyTraceUrl(batch)
                                                        }
                                                        className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                    >
                                                        {copiedId === batch.id ? (
                                                            <Check className="size-4" />
                                                        ) : (
                                                            <Link2 className="size-4" />
                                                        )}
                                                        {copiedId === batch.id
                                                            ? 'Copied'
                                                            : 'Copy Trace Link'}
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
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            copyTraceUrl(batch)
                                                        }
                                                        className="cursor-pointer rounded-lg py-2 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                    >
                                                        {copiedId === batch.id ? (
                                                            <Check className="size-4" />
                                                        ) : (
                                                            <Link2 className="size-4" />
                                                        )}
                                                        {copiedId === batch.id
                                                            ? 'Copied'
                                                            : 'Copy Trace Link'}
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
                    <div className="mt-1">
                        <h1 className="font-cartoon text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                            My Batches
                        </h1>
                        <p className="mt-1 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                            Every batch you record gets a QR label that tracks
                            it from farm to shelf.
                        </p>
                        <div className="mt-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow-lg shadow-emerald-500/20">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                                    <Egg className="size-5" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold">
                                        Record &amp; Track
                                    </p>
                                    <p className="mt-0.5 text-xs text-white/70">
                                        Create batches with QR labels
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Zone 3: Quick Actions Horizontal Scroller ── */}
                    <div className="flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="flex shrink-0 flex-col items-center gap-1.5"
                        >
                            <span className="flex size-[52px] items-center justify-center rounded-2xl border border-zinc-100 bg-white shadow-sm shadow-black/[0.04]">
                                <PlusCircle className="size-5 text-emerald-600" />
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-900/60">
                                New Batch
                            </span>
                        </button>
                        <div className="flex shrink-0 flex-col items-center gap-1.5">
                            <span className="flex size-[52px] items-center justify-center rounded-2xl border border-zinc-100 bg-white shadow-sm shadow-black/[0.04]">
                                <Search className="size-5 text-zinc-900/40" />
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-900/60">
                                Search
                            </span>
                        </div>
                    </div>

                    {/* ── Zone 4: Split Summary Grid (2-Columns) ── */}
                    <div className="grid grid-cols-2 gap-3">
                        {/* Batch count */}
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <div className="flex items-center gap-2">
                                <span className="flex size-8 items-center justify-center rounded-xl bg-yellow-400/70">
                                    <Egg className="size-4 text-zinc-900" />
                                </span>
                                <div>
                                    <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                        {pagination.total}
                                    </p>
                                    <p className="text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                        Batches
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Status filter pills */}
                        <div className="flex flex-col justify-center rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                            <p className="mb-2 text-[10px] font-semibold text-zinc-900/50 dark:text-zinc-100/50">
                                Status
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setStatus('')}
                                    className={`rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
                                        status === ''
                                            ? 'bg-emerald-500 text-white'
                                            : 'bg-zinc-100 text-zinc-900/60 dark:bg-zinc-700 dark:text-zinc-100/60'
                                    }`}
                                >
                                    All
                                </button>
                                {STATUS_OPTIONS.map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setStatus(value)}
                                        className={`rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
                                            status === value
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-zinc-100 text-zinc-900/60 dark:bg-zinc-700 dark:text-zinc-100/60'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── Search & Filters ── */}
                    <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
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
                    </div>

                    {/* ── Zone 5: Highlight Widget & Stacked Card List ── */}
                    {batches.length === 0 ? (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-900/20">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400">
                                    <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        No batches yet
                                    </p>
                                    <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                        Record your first batch to get a tracking label.
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2.5">
                            {batches.map((batch) => (
                                <Link
                                    key={batch.id}
                                    href={show(batch.id)}
                                    className="flex items-center justify-between rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm transition-all active:scale-[0.98] dark:border-white/[0.06] dark:bg-zinc-800/50"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-yellow-400/70">
                                                <Package className="size-4 text-zinc-900" />
                                            </span>
                                            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                {batch.reference_code}
                                            </p>
                                            <BatchStatusBadge
                                                status={batch.status}
                                            />
                                        </div>
                                        <p className="mt-1 truncate pl-10 text-[11px] leading-relaxed text-zinc-900/50 dark:text-zinc-100/50">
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
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        copyTraceUrl(batch)
                                                    }
                                                    className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                                >
                                                    {copiedId === batch.id ? (
                                                        <Check className="size-4" />
                                                    ) : (
                                                        <Link2 className="size-4" />
                                                    )}
                                                    {copiedId === batch.id
                                                        ? 'Copied'
                                                        : 'Copy Trace Link'}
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
                <DialogContent className="!flex !max-h-[95dvh] !flex-col !gap-0 !overflow-hidden !rounded-t-2xl !border-0 !bg-white !p-0 !shadow-none sm:!max-h-[88vh] sm:!rounded-2xl sm:!border sm:!border-zinc-300 sm:!max-w-[53rem] dark:sm:!border-zinc-100/30 dark:!bg-zinc-800">
                    {/* Header */}
                    <DialogHeader className="px-4 py-3 text-left sm:px-6 sm:py-5">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/Itlogs.png"
                                alt="ItLogs"
                                className="size-8 shrink-0 sm:size-9"
                            />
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
                    <div className="min-h-0 flex-1 overflow-y-auto border-t border-zinc-200 bg-dot-subtle px-4 py-4 sm:px-6 sm:py-5 dark:border-zinc-100/15">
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
