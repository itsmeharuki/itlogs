import { Head, Link, router, usePage } from '@inertiajs/react';
import { Egg, PlusCircle, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { create, show } from '@/routes/farm/batches';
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

export default function FarmBatches({ batches, pagination, filters }: Props) {
    const pathname = usePage().url.split('?')[0];
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState<BatchStatus | ''>(
        filters.status ?? '',
    );
    const debouncedSearch = useDebouncedValue(search, 400);
    const isFirstRender = useRef(true);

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
                        asChild
                        className="rounded-xl font-sans font-semibold tracking-normal"
                    >
                        <Link href={create()}>
                            <PlusCircle className="size-5" />
                            New Batch
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search flock, coop, health cert..."
                            className="rounded-xl border-zinc-200 pl-10 font-sans shadow-none dark:border-white/10"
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
                            className="w-full rounded-xl border-zinc-200 font-sans shadow-none sm:w-48 dark:border-white/10"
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
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/40 px-5 py-16 text-center dark:bg-yellow-400/5">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-yellow-400 text-zinc-900">
                            <Egg className="size-6 stroke-[2.5]" />
                        </span>
                        <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            No batches yet. Record your first batch to get its
                            tracking label.
                        </p>
                        <Button
                            asChild
                            className="mt-1 rounded-xl font-sans font-semibold tracking-normal"
                        >
                            <Link href={create()}>
                                <PlusCircle className="size-5" />
                                Record a Batch
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                            <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                {batches.map((batch) => (
                                    <li
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                    {batch.reference_code}
                                                </p>
                                                <BatchStatusBadge
                                                    status={batch.status}
                                                />
                                            </div>
                                            <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                Laid {batch.laying_date} ·{' '}
                                                {batch.egg_grade} ·{' '}
                                                {batch.quantity_trays} trays ·{' '}
                                                {batch.total_egg_count.toLocaleString()}{' '}
                                                eggs
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="hidden text-xs font-medium text-zinc-900/50 sm:inline dark:text-zinc-100/50">
                                                Held by{' '}
                                                {batch.current_owner?.name ??
                                                    batch.farm?.name}
                                            </span>
                                            <Button
                                                asChild
                                                size="sm"
                                                variant="outline"
                                                className="min-h-[44px] rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 sm:min-h-[36px] dark:border-white/10 dark:hover:bg-yellow-400/10"
                                            >
                                                <Link href={show(batch.id)}>
                                                    View Label
                                                </Link>
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <Pagination meta={pagination} />
                    </>
                )}
            </div>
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
