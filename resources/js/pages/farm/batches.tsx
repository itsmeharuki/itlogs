import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Check,
    Egg,
    EllipsisVertical,
    Link2,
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
    'rounded-xl border-2 border-zinc-900 bg-white pl-10 font-sans font-semibold text-sm text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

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
            <Head title="My Batches" />{' '}
            <div className="flex flex-col gap-8 lg:gap-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            My Batches
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Every batch you record gets a QR label that tracks
                            it from farm to shelf.
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowCreateModal(true)}
                        className="rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                    >
                        <PlusCircle className="size-5" />
                        New Batch
                    </Button>
                </div>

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
                            className="w-full rounded-xl border-2 border-zinc-900 bg-white font-sans font-semibold text-sm shadow-[2px_2px_0px_0px_#18181B] sm:w-48 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100"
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

                {batches.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-yellow-400/70 bg-yellow-100/40 px-5 py-16 text-center dark:bg-yellow-400/5">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-yellow-400 border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]">
                            <Egg className="size-6 stroke-[2.5]" />
                        </span>
                        <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            No batches yet. Record your first batch to get its
                            tracking label.
                        </p>
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="mt-1 rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                        >
                            <PlusCircle className="size-5" />
                            Record a Batch
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-white shadow-[5px_5px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
                            <ul className="divide-y-2 divide-zinc-900 dark:divide-zinc-100">
                                {batches.map((batch) => (
                                    <li
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 py-6 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2.5">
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
                                                    className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] hover:bg-yellow-100/70 sm:min-h-[36px] sm:min-w-[36px] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                                                >
                                                    <EllipsisVertical className="size-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                align="end"
                                                className="w-44 rounded-xl border-2 border-zinc-900 p-1 shadow-[5px_5px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]"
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

            {/* Create Batch Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="font-cartoon text-lg font-bold text-zinc-900">
                            Record a Batch
                        </DialogTitle>
                    </DialogHeader>
                    <BatchForm
                        onSuccess={() => {
                            setShowCreateModal(false);
                            router.reload({ only: ['batches', 'pagination'] });
                        }}
                    />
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
