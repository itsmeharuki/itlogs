import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    PackageCheck,
    RotateCcw,
    Search,
    ShoppingBasket,
    Boxes,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { store as storeRecall } from '@/routes/admin/recalls';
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
    stats: {
        total: number;
        recalled: number;
        in_custody: number;
        delivered: number;
    };
};

const STATUS_OPTIONS = Object.entries(BATCH_STATUS_LABELS) as [
    BatchStatus,
    string,
][];

export default function RecallDashboard({
    batches,
    pagination,
    filters,
    stats,
}: Props) {
    const pathname = usePage().url.split('?')[0];
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState<BatchStatus | ''>(
        filters.status ?? '',
    );
    const [recallTarget, setRecallTarget] = useState<EggBatch | null>(null);
    const debouncedSearch = useDebouncedValue(search, 400);
    const isFirstRender = useRef(true);

    const recallForm = useForm({ batch_id: '', reason: '' });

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

    const openRecall = (batch: EggBatch) => {
        recallForm.setData('batch_id', batch.id);
        recallForm.setData('reason', '');
        setRecallTarget(batch);
    };

    const submitRecall = (event: React.FormEvent) => {
        event.preventDefault();
        recallForm.post(storeRecall().url, {
            preserveScroll: true,
            onSuccess: () => setRecallTarget(null),
        });
    };

    return (
        <>
            <Head title="Recall Dashboard" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow="AUDITOR MODULE"
                    title="Emergency Recall Dashboard"
                    description="Isolate contaminated batches and block downstream sales instantly."
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Total Batches"
                        value={stats.total}
                        icon={Boxes}
                    />
                    <StatCard
                        label="Recalled"
                        value={stats.recalled}
                        icon={RotateCcw}
                        hint="BLOCKED FROM CONSUMERS"
                    />
                    <StatCard
                        label="In Custody"
                        value={stats.in_custody}
                        icon={PackageCheck}
                    />
                    <StatCard
                        label="Delivered"
                        value={stats.delivered}
                        icon={ShoppingBasket}
                    />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Batch ID, flock ID, health cert..."
                            className="pl-10"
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
                            className="sm:w-48"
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

                <div className="overflow-x-auto rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                    <table className="w-full min-w-[760px] text-left">
                        <thead>
                            <tr className="border-b-2 border-zinc-900 bg-yellow-400 font-cartoon text-xs font-bold tracking-wider text-zinc-900 uppercase dark:border-zinc-100/25">
                                <th className="px-4 py-3">Reference</th>
                                <th className="px-4 py-3">Flock</th>
                                <th className="px-4 py-3">Health Cert</th>
                                <th className="px-4 py-3">Owner</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {batches.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-10 text-center font-pixel text-lg tracking-wide text-zinc-900/40 dark:text-zinc-100/40"
                                    >
                                        NO BATCHES MATCH YOUR SEARCH
                                    </td>
                                </tr>
                            )}

                            {batches.map((batch) => {
                                const canRecall = ![
                                    'RECALLED',
                                    'REJECTED',
                                ].includes(batch.status);

                                return (
                                    <tr
                                        key={batch.id}
                                        className={`border-b border-dashed border-zinc-900/20 transition-colors last:border-none hover:bg-yellow-100 dark:border-zinc-100/10 dark:hover:bg-yellow-400/15 ${
                                            batch.status === 'RECALLED'
                                                ? 'bg-yellow-100 dark:bg-yellow-400/15'
                                                : ''
                                        }`}
                                    >
                                        <td className="px-4 py-3">
                                            <span className="font-pixel text-lg tracking-wide">
                                                {batch.reference_code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-sans text-sm font-semibold">
                                            {batch.flock_id}
                                        </td>
                                        <td className="px-4 py-3 font-pixel text-sm tracking-wide">
                                            {batch.health_cert_no}
                                        </td>
                                        <td className="px-4 py-3 font-sans text-sm font-semibold">
                                            {batch.current_owner?.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            <BatchStatusBadge
                                                status={batch.status}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {canRecall ? (
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        openRecall(batch)
                                                    }
                                                >
                                                    <RotateCcw className="size-4 stroke-[2.5]" />
                                                    Initiate Recall
                                                </Button>
                                            ) : (
                                                <span className="font-pixel text-sm tracking-wide text-zinc-900/40 dark:text-zinc-100/40">
                                                    {batch.status === 'RECALLED'
                                                        ? 'UNDER RECALL'
                                                        : 'CLOSED'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={pagination} />
            </div>

            <Dialog
                open={recallTarget !== null}
                onOpenChange={(open) => !open && setRecallTarget(null)}
            >
                <DialogContent className="max-w-md rounded-2xl border-2 border-zinc-900 shadow-cartoon-xl dark:border-zinc-100/25">
                    <DialogHeader className="text-left">
                        <DialogTitle className="flex items-center gap-2 font-cartoon text-xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                            <AlertTriangle className="size-6 stroke-[2.5] text-orange-500" />
                            Initiate Recall
                        </DialogTitle>
                        <DialogDescription className="font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            {recallTarget?.reference_code} - currently held by{' '}
                            {recallTarget?.current_owner?.name}. This instantly
                            blocks the batch from consumer verification.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={submitRecall}
                        className="flex flex-col gap-4"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="recall_reason">Recall Reason</Label>
                            <Input
                                id="recall_reason"
                                value={recallForm.data.reason}
                                onChange={(event) =>
                                    recallForm.setData(
                                        'reason',
                                        event.target.value,
                                    )
                                }
                                placeholder="Suspected contamination - DO NOT CONSUME"
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="destructive"
                            size="lg"
                            disabled={recallForm.processing}
                        >
                            {recallForm.processing ? (
                                <Spinner />
                            ) : (
                                <RotateCcw className="size-5 stroke-[2.5]" />
                            )}
                            Confirm Recall on Ledger
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

RecallDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Recall Dashboard',
            href: '/admin/recalls',
        },
    ],
};
