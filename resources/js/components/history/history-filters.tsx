import { router, usePage } from '@inertiajs/react';
import { CalendarDays, Search, Tag, X } from 'lucide-react';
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
    const [status, setStatus] = useState<BatchStatus | 'ALL'>(
        filters.status || 'ALL',
    );
    const [date, setDate] = useState(
        filters.date_from ?? filters.date_to ?? '',
    );
    const debouncedSearch = useDebouncedValue(search, 350);
    const isFirstRender = useRef(true);
    const hasFilters = Boolean(
        search || status !== 'ALL' || date,
    );

    const clearFilters = () => {
        setSearch('');
        setStatus('ALL');
        setDate('');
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
                date_from: date || undefined,
                date_to: date || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['batches', 'pagination', 'filters'],
            },
        );
    }, [date, debouncedSearch, pathname, status]);

    return (
        <div>
            {hasFilters && (
                <div className="mb-2 flex justify-end">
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
                </div>
            )}

            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_5.75rem_6.5rem] gap-1.5 sm:grid-cols-[20rem_11rem_minmax(0,12rem)] sm:gap-2.5">
                <div className="relative min-w-0">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40 dark:text-zinc-100/40" />
                    <Input
                        id="history-search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search history..."
                        aria-label="Search history"
                        className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                </div>

                <div className="min-w-0">
                    <Select
                        value={status}
                        onValueChange={(value) =>
                            setStatus(value as BatchStatus | 'ALL')
                        }
                    >
                        <SelectTrigger
                            aria-label="Filter history by status"
                            className="relative w-full min-w-0 justify-center rounded-xl border-zinc-200 bg-zinc-50 px-2 text-xs sm:justify-between sm:px-4 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 [&>svg:last-child]:ml-auto [&>[data-slot=select-value]]:hidden sm:[&>[data-slot=select-value]]:flex"
                        >
                            <Tag
                                className="absolute top-1/2 left-1/2 size-5 shrink-0 -translate-x-1/2 -translate-y-1/2 sm:static sm:hidden sm:translate-x-0 sm:translate-y-0"
                                aria-hidden="true"
                            />
                            <SelectValue
                                placeholder="All statuses"
                                className="min-w-0 truncate sm:max-w-none"
                            />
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

                <div className="relative min-w-0">
                    <CalendarDays
                        className="pointer-events-none absolute top-1/2 left-1/2 z-10 size-5 -translate-x-1/2 -translate-y-1/2 sm:hidden"
                        aria-hidden="true"
                    />
                    <Input
                        type="date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        onPointerDown={(event) => {
                            if (
                                window.matchMedia('(max-width: 767px)').matches &&
                                typeof event.currentTarget.showPicker === 'function'
                            ) {
                                event.preventDefault();
                                event.currentTarget.showPicker();
                            }
                        }}
                        aria-label="History date"
                        className="w-full min-w-0 cursor-pointer appearance-none rounded-xl border-zinc-200 bg-zinc-50 pl-8 text-transparent caret-transparent sm:appearance-auto sm:pl-3 sm:text-sm sm:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:sm:text-zinc-100"
                    />
                </div>
            </div>
        </div>
    );
}
