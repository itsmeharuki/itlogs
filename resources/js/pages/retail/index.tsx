import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, PackageCheck, ShoppingBasket, XCircle } from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { FreshnessBadge } from '@/components/freshness-badge';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { receive } from '@/routes/retail/batches';
import type { BatchFilters, EggBatch, PaginationMeta } from '@/types';
import { REJECTION_REASONS } from '@/types';

type Props = {
    incoming: EggBatch[];
    incomingPagination: PaginationMeta;
    inventory: EggBatch[];
    inventoryPagination: PaginationMeta;
    filters: BatchFilters;
};

type ReceiveForm = {
    decision: 'accept' | 'reject';
    temperature_celsius: string;
    humidity_percentage: string;
    breakage_count: string;
    rejection_reason: string;
};

const SHELF_TABS = [
    { value: 'ALL', label: 'All' },
    { value: 'FRESH', label: 'Fresh' },
    { value: 'NEAR_EXPIRY', label: 'Near Expiry' },
    { value: 'EXPIRED', label: 'Expired' },
] as const;

export default function RetailIndex({ incoming, incomingPagination, inventory, inventoryPagination, filters }: Props) {
    const [receivingBatch, setReceivingBatch] = useState<EggBatch | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<ReceiveForm>({
        decision: 'accept',
        temperature_celsius: '',
        humidity_percentage: '',
        breakage_count: '0',
        rejection_reason: '',
    });

    const openReceive = (batch: EggBatch) => {
        reset();
        setData('decision', 'accept');
        setReceivingBatch(batch);
    };

    const submitReceive = (event: React.FormEvent) => {
        event.preventDefault();

        if (!receivingBatch) {
            return;
        }

        post(receive(receivingBatch.id).url, {
            preserveScroll: true,
            onSuccess: () => setReceivingBatch(null),
        });
    };

    const setShelfTab = (tab: string) => {
        router.get(
            window.location.pathname,
            { shelf_status: tab === 'ALL' ? undefined : tab },
            { preserveState: true, preserveScroll: true, only: ['inventory', 'inventoryPagination', 'filters'] },
        );
    };

    return (
        <>
            <Head title="Retail Inventory" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow="RETAIL MODULE"
                    title="Retail Inventory"
                    description="Receive cold-chain deliveries and monitor shelf freshness in real time."
                />

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PackageCheck className="size-5 stroke-[2.5]" />
                            Incoming Deliveries
                        </CardTitle>                            <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                {incomingPagination.total} IN TRANSIT
                            </span>
                    </CardHeader>
                    <CardContent>
                        {incoming.length === 0 && (
                            <p className="rounded-xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-4 text-center font-pixel text-lg tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                NO INCOMING DELIVERIES
                            </p>
                        )}

                        <div className="flex flex-col gap-3">
                            {incoming.map((batch) => (
                                <div
                                    key={batch.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm transition-colors hover:bg-yellow-100 dark:border-zinc-100/25 dark:bg-zinc-800 dark:hover:bg-yellow-400/15"
                                >
                                    <div>
                                        <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {batch.reference_code}
                                        </p>
                                        <p className="font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                            From {batch.current_owner?.name} · {batch.egg_grade} ·{' '}
                                            {batch.quantity_trays} trays · Expires {batch.expiry_date}
                                        </p>
                                    </div>
                                    <Button size="sm" onClick={() => openReceive(batch)}>
                                        Receive Delivery
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <Pagination meta={incomingPagination} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingBasket className="size-5 stroke-[2.5]" />
                            Shelf Inventory
                        </CardTitle>
                        <div className="flex flex-wrap gap-1.5">
                            {SHELF_TABS.map((tab) => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => setShelfTab(tab.value)}
                                    className={`min-h-[44px] cursor-pointer rounded-lg border-2 border-zinc-900 px-3 font-cartoon text-xs font-bold uppercase tracking-wider transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-zinc-100/25 ${
                                        (filters.shelf_status ?? 'ALL') === tab.value
                                            ? 'bg-orange-500 text-zinc-900 shadow-cartoon-sm'
                                            : 'bg-white text-zinc-900 shadow-cartoon-sm hover:bg-yellow-100 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/15'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {inventory.length === 0 && (
                            <p className="rounded-xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-4 text-center font-pixel text-lg tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                NO BATCHES ON SHELF
                            </p>
                        )}

                        <div className="flex flex-col gap-3">
                            {inventory.map((batch) => (
                                <div
                                    key={batch.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm transition-colors hover:bg-yellow-100 dark:border-zinc-100/25 dark:bg-zinc-800 dark:hover:bg-yellow-400/15"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                                {batch.reference_code}
                                            </p>
                                            <BatchStatusBadge status={batch.status} />
                                        </div>
                                        <p className="font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                            {batch.farm?.name} · {batch.egg_grade} ·{' '}
                                            {batch.quantity_trays} trays · Expires {batch.expiry_date}
                                        </p>
                                    </div>
                                    <FreshnessBadge daysRemaining={batch.days_remaining} />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Pagination meta={inventoryPagination} />
            </div>

            <Dialog open={receivingBatch !== null} onOpenChange={(open) => !open && setReceivingBatch(null)}>
                <DialogContent className="max-w-md rounded-2xl border-2 border-zinc-900 shadow-cartoon-xl dark:border-zinc-100/25">
                    <DialogHeader className="text-left">
                        <DialogTitle className="font-cartoon text-xl font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
                            Receive {receivingBatch?.reference_code}
                        </DialogTitle>
                        <DialogDescription className="font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Log the receiving temperature and final breakage count.
                        </DialogDescription>
                    </DialogHeader>

                    {receivingBatch && <BatchDetail batch={receivingBatch} />}

                    <form onSubmit={submitReceive} className="flex flex-col gap-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="receive_temp">Receiving Temp (C)</Label>
                                <Input
                                    id="receive_temp"
                                    type="number"
                                    step="0.1"
                                    min={-10}
                                    max={45}
                                    value={data.temperature_celsius}
                                    onChange={(event) => setData('temperature_celsius', event.target.value)}
                                    placeholder="6.5"
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="receive_humidity">Humidity (%)</Label>
                                <Input
                                    id="receive_humidity"
                                    type="number"
                                    step="0.1"
                                    min={0}
                                    max={100}
                                    value={data.humidity_percentage}
                                    onChange={(event) => setData('humidity_percentage', event.target.value)}
                                    placeholder="72"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="receive_breakage">Final Breakage Count</Label>
                            <Input
                                id="receive_breakage"
                                type="number"
                                min={0}
                                value={data.breakage_count}
                                onChange={(event) => setData('breakage_count', event.target.value)}
                                required
                            />
                        </div>

                        {data.decision === 'reject' && (
                            <div className="grid gap-2 rounded-xl border-2 border-zinc-900 bg-yellow-100 p-4 dark:border-zinc-100/25 dark:bg-yellow-400/15">
                                <Label htmlFor="reject_reason">Rejection Reason</Label>
                                <Select value={data.rejection_reason} onValueChange={(value) => setData('rejection_reason', value)}>
                                    <SelectTrigger id="reject_reason">
                                        <SelectValue placeholder="Select a reason..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {REJECTION_REASONS.map((reason) => (
                                            <SelectItem key={reason} value={reason}>
                                                {reason}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.rejection_reason && (
                                    <p className="font-pixel text-sm text-orange-600">{errors.rejection_reason}</p>
                                )}
                            </div>
                        )}

                        <div className="grid gap-2 sm:grid-cols-2">
                            <Button type="submit" variant="secondary" disabled={processing} onClick={() => setData('decision', 'accept')}>
                                {processing && data.decision === 'accept' ? <Spinner /> : <CheckCircle2 className="size-4 stroke-[2.5]" />}
                                Accept &amp; Put on Shelf
                            </Button>
                            <Button type="submit" variant="outline" disabled={processing} onClick={() => setData('decision', 'reject')}>
                                {processing && data.decision === 'reject' ? <Spinner /> : <XCircle className="size-4 stroke-[2.5]" />}
                                Reject Delivery
                            </Button>
                        </div>

                        {data.decision === 'reject' && (
                            <p className="flex items-center gap-2 font-pixel text-sm tracking-wide text-orange-600">
                                <AlertTriangle className="size-4 stroke-[2.5]" />
                                REJECTION IS RECORDED ON THE LEDGER
                            </p>
                        )}

                        {errors.temperature_celsius && (
                            <p className="font-pixel text-sm text-orange-600">{errors.temperature_celsius}</p>
                        )}
                        {errors.humidity_percentage && (
                            <p className="font-pixel text-sm text-orange-600">{errors.humidity_percentage}</p>
                        )}
                        {errors.decision && <p className="font-pixel text-sm text-orange-600">{errors.decision}</p>}
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

RetailIndex.layout = {
    breadcrumbs: [
        {
            title: 'Retail Inventory',
            href: '/retail',
        },
    ],
};
