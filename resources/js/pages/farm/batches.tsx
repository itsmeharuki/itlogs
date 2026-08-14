import { Head, Link, router, usePage } from '@inertiajs/react';
import { Egg, PlusCircle, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { create, show } from '@/routes/farm/batches';
import type { BatchFilters, BatchStatus, EggBatch, PaginationMeta } from '@/types';
import { BATCH_STATUS_LABELS } from '@/types';

type Props = {
    batches: EggBatch[];
    pagination: PaginationMeta;
    filters: BatchFilters;
};

const STATUS_OPTIONS = Object.entries(BATCH_STATUS_LABELS) as [BatchStatus, string][];

export default function FarmBatches({ batches, pagination, filters }: Props) {
    const pathname = usePage().url.split('?')[0];
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState<BatchStatus | ''>(filters.status ?? '');
    const debouncedSearch = useDebouncedValue(search, 400);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;

            return;
        }

        router.get(
            pathname,
            { search: debouncedSearch || undefined, status: status || undefined },
            { preserveState: true, replace: true, only: ['batches', 'pagination', 'filters'] },
        );
    }, [debouncedSearch, status, pathname]);

    return (
        <>
            <Head title="Farm Batches" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow="FARM MODULE"
                    title="Farm Batches"
                    description="Every tray minted here is anchored to the ledger at harvest."
                    actions={
                        <Button asChild size="lg">
                            <Link href={create()}>
                                <PlusCircle className="size-5 stroke-[2.5]" />
                                Mint New Batch
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search flock, coop, health cert..."
                            className="pl-10"
                            aria-label="Search batches"
                        />
                    </div>

                    <Select value={status} onValueChange={(value: BatchStatus | '') => setStatus(value)}>
                        <SelectTrigger className="sm:w-48" aria-label="Filter by status">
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

                <div className="overflow-x-auto rounded-2xl border-2 border-zinc-900 bg-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                    <table className="w-full min-w-[720px] text-left">
                        <thead>
                            <tr className="border-b-2 border-zinc-900 bg-yellow-400 font-cartoon text-xs font-bold uppercase tracking-wider text-zinc-900 dark:border-zinc-100/25">
                                <th className="px-4 py-3">Reference</th>
                                <th className="px-4 py-3">Laying Date</th>
                                <th className="px-4 py-3">Grade</th>
                                <th className="px-4 py-3">Trays</th>
                                <th className="px-4 py-3">Eggs</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Owner</th>
                                <th className="px-4 py-3 text-right">Label</th>
                            </tr>
                        </thead>
                        <tbody>
                            {batches.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center">
                                        <Egg className="mx-auto mb-2 size-8 stroke-[2.5] text-zinc-900/40 dark:text-zinc-100/40" />
                                        <p className="font-cartoon font-bold uppercase tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                            No batches found
                                        </p>
                                        <p className="font-pixel text-base text-zinc-900/40 dark:text-zinc-100/40">
                                            MINT YOUR FIRST BATCH TO START THE TRACE
                                        </p>
                                    </td>
                                </tr>
                            )}

                            {batches.map((batch) => (
                                <tr
                                    key={batch.id}
                                    className="border-b border-dashed border-zinc-900/20 transition-colors last:border-none hover:bg-yellow-100 dark:border-zinc-100/10 dark:hover:bg-yellow-400/15"
                                >
                                    <td className="px-4 py-3">
                                        <span className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {batch.reference_code}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {batch.laying_date}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-md border-2 border-zinc-900 bg-white px-2 py-0.5 font-pixel text-base tracking-wide dark:border-zinc-100/25 dark:bg-zinc-800">
                                            {batch.egg_grade}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-pixel text-base text-zinc-900 dark:text-zinc-100">
                                        {batch.quantity_trays}
                                    </td>
                                    <td className="px-4 py-3 font-pixel text-base text-zinc-900 dark:text-zinc-100">
                                        {batch.total_egg_count.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <BatchStatusBadge status={batch.status} />
                                    </td>
                                    <td className="px-4 py-3 font-sans text-sm font-semibold text-zinc-900/80 dark:text-zinc-100/80">
                                        {batch.current_owner?.name}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={show(batch.id)}>View Label</Link>
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={pagination} />
            </div>
        </>
    );
}

FarmBatches.layout = {
    breadcrumbs: [
        {
            title: 'Farm Batches',
            href: '/farm/batches',
        },
    ],
};
