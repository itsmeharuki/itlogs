import { router, usePage } from '@inertiajs/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
import type { BatchStatus, HistoryFilters as HistoryFilterValues } from '@/types';
import { BATCH_STATUS_LABELS } from '@/types';

type Props = {
    filters: HistoryFilterValues;
};

const STATUS_OPTIONS = Object.entries(BATCH_STATUS_LABELS) as [
    BatchStatus,
    string,
][];

export function HistoryFilters({ filters }: Props) {
    const pathname = usePage().url.split('?')[0];
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState<BatchStatus | ''>(
        filters.status ?? '',
    );
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const debouncedSearch = useDebouncedValue(search, 350);
    const isFirstRender = useRef(true);
    const hasFilters = Boolean(search || status || dateFrom || dateTo);

    const clearFilters = () => {
        setSearch('');
        setStatus('');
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
                status: status || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['batches', 'pagination', 'filters'],
            },
        );
    }, [dateFrom, dateTo, debouncedSearch, pathname, status]);

    return (
        <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50 sm:p-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500 dark:bg-orange-500/10">
                        <SlidersHorizontal className="size-4" />
                    </span>
                    <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            Find in history
                        </p>
                        <p className="hidden text-xs text-zinc-900/50 sm:block dark:text-zinc-100/50">
                            Search credentials or narrow by date and status
                        </p>
                    </div>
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

            <div className="mt-3 grid gap-2.5 md:grid-cols-[minmax(0,1fr)_11rem_10rem_10rem]">
                <div className="relative">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40 dark:text-zinc-100/40" />
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Reference, flock, coop, health cert, farm..."
                        aria-label="Search history"
                        className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                        Status
                    </label>
                    <Select
                        value={status}
                        onValueChange={(value) =>
                            setStatus(value as BatchStatus | '')
                        }
                    >
                        <SelectTrigger
                            aria-label="Filter history by status"
                            className="rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900"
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

                <label>
                    <span className="mb-1.5 block text-[10px] font-bold tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                        From
                    </span>
                    <Input
                        type="date"
                        value={dateFrom}
                        onChange={(event) => setDateFrom(event.target.value)}
                        aria-label="History from date"
                        className="rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900"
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
                        aria-label="History to date"
                        className="rounded-xl border-zinc-200 bg-zinc-50 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                </label>
            </div>
        </div>
    );
}
