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

            <div className="flex flex-col gap-6 pb-24 md:pb-0 lg:gap-10">
                {/* ── Page header ── */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            My Batches
                        </h1>
                        <p className="mt-1.5 max-w-xs text-sm text-zinc-900/60 sm:max-w-none dark:text-zinc-100/60">
                            Every batch you record gets a QR label that tracks
                            it from farm to shelf.
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowCreateModal(true)}
                        className="w-full rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal sm:w-auto dark:border-zinc-100/25"
                    >
                        <PlusCircle className="size-5" />
                        New Batch
                    </Button>
                </div>

                {/* ── Filters ── */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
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
                            className="w-full rounded-xl border border-zinc-200 bg-brand-white font-sans text-sm font-semibold sm:w-48 dark:border-zinc-100/25 dark:text-zinc-100"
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
                    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-16 text-center dark:bg-yellow-400/5">
                        <span className="flex size-14 items-center justify-center rounded-xl bg-yellow-400">
                            <Egg className="size-7 stroke-[2.5] text-zinc-900" />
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
                        {/* Mobile: stacked cards */}
                        <div className="flex flex-col gap-3 md:hidden">
                            {batches.map((batch) => (
                                <div
                                    key={batch.id}
                                    className="rounded-xl border border-zinc-200 bg-brand-white p-4 dark:border-zinc-100/25"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                                        <Package className="size-3.5 text-zinc-900" />
                                                    </span>
                                                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {batch.reference_code}
                                                    </p>
                                                </div>
                                                <BatchStatusBadge
                                                    status={batch.status}
                                                />
                                            </div>
                                            <p className="mt-2 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                                {formatDate(batch.laying_date)}{' '}
                                                · {batch.egg_grade} ·{' '}
                                                {batch.quantity_trays} trays ·{' '}
                                                {batch.total_egg_count.toLocaleString()}{' '}
                                                eggs
                                            </p>
                                            <p className="mt-1 text-xs font-medium text-zinc-900/40 dark:text-zinc-100/40">
                                                {batch.current_owner?.name ??
                                                    batch.farm?.name}
                                            </p>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label={`Actions for ${batch.reference_code}`}
                                                    className="flex size-11 shrink-0 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-100 active:scale-95 dark:text-zinc-500 dark:hover:bg-zinc-800"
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
                                </div>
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

            {/* ── Create Batch Modal ── */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="!flex max-h-[88vh] flex-col gap-0 overflow-hidden rounded-2xl border border-zinc-300 bg-white p-0 shadow-none sm:max-w-[53rem] dark:border-zinc-100/30 dark:bg-zinc-800">
                    {/* Header */}
                    <DialogHeader className="px-6 py-5 text-left">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/Itlogs.png"
                                alt="ItLogs"
                                className="size-9 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                                <DialogTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    Record a Batch
                                </DialogTitle>
                                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                    Create a new egg batch and generate a
                                    tracking QR label.
                                </p>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Content */}
                    <div className="min-h-0 flex-1 overflow-y-auto border-t border-zinc-200 bg-dot-subtle px-6 py-5 dark:border-zinc-100/15">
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
