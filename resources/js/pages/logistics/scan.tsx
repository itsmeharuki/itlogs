import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, QrCode, ScanLine, ThermometerSun, XCircle } from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { show, transfer } from '@/routes/logistics/batches';
import type { EggBatch } from '@/types';
import { REJECTION_REASONS } from '@/types';

type Props = {
    batch: EggBatch | null;
    notFound: boolean;
};

type HandoffForm = {
    decision: 'accept' | 'reject';
    temperature_celsius: string;
    humidity_percentage: string;
    breakage_count: string;
    vehicle_plate_no: string;
    rejection_reason: string;
};

const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export default function LogisticsScan({ batch, notFound }: Props) {
    const [lookup, setLookup] = useState('');

    const { data, setData, post, processing, errors } = useForm<HandoffForm>({
        decision: 'accept',
        temperature_celsius: '',
        humidity_percentage: '',
        breakage_count: '0',
        vehicle_plate_no: '',
        rejection_reason: '',
    });

    const submitLookup = (event: React.FormEvent) => {
        event.preventDefault();
        const match = lookup.match(UUID_PATTERN);
        const id = match ? match[0] : lookup.trim();

        if (id) {
            router.visit(show(id));
        }
    };

    const submitHandoff = (event: React.FormEvent) => {
        event.preventDefault();

        post(transfer(batch?.id ?? '').url, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Scan" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow="LOGISTICS MODULE"
                    title="Scan"
                    description="Enter the batch UUID or paste the tray QR link to load the handshake."
                />

                <form
                    onSubmit={submitLookup}
                    className="flex flex-col gap-3 rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-md sm:flex-row sm:items-center dark:border-zinc-100/25 dark:bg-zinc-800"
                >
                    <div className="relative flex-1">
                        <ScanLine className="absolute top-1/2 left-4 size-5 -translate-y-1/2 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <Input
                            value={lookup}
                            onChange={(event) => setLookup(event.target.value)}
                            placeholder="Batch UUID or full trace URL"
                            className="pl-11"
                            aria-label="Batch lookup"
                        />
                    </div>
                    <Button type="submit" size="lg">
                        <QrCode className="size-5 stroke-[2.5]" />
                        Load Batch
                    </Button>
                </form>

                {notFound && (
                    <div className="flex items-center gap-3 rounded-2xl border-2 border-zinc-900 bg-white p-5 font-cartoon font-bold uppercase tracking-wide text-zinc-900 shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <XCircle className="size-6 shrink-0 stroke-[2.5] text-orange-500" />
                        Batch not found. Check the UUID and try again.
                    </div>
                )}

                {!batch && !notFound && (
                    <div className="rounded-2xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-10 text-center dark:border-zinc-100/25 dark:bg-yellow-400/15">
                        <QrCode className="mx-auto mb-3 size-10 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <p className="font-pixel text-xl tracking-wide text-zinc-900 dark:text-zinc-100">
                            READY TO SCAN A TRAY
                        </p>
                        <p className="mt-1 font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Paste the label link from the farm, then record temperature, humidity, and breakage.
                        </p>
                    </div>
                )}

                {batch && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Batch Details</CardTitle>
                                <BatchStatusBadge status={batch.status} />
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-xl border-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <BatchDetail batch={batch} />
                                </div>
                                <p className="mt-3 font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                    Held by {batch.current_owner?.name} · From {batch.farm?.name}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ThermometerSun className="size-5 stroke-[2.5]" />
                                    Handling Metrics
                                </CardTitle>
                                <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                    CAPTURED AT PICKUP
                                </span>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={submitHandoff} className="flex flex-col gap-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="temperature">Temperature (C)</Label>
                                            <Input
                                                id="temperature"
                                                type="number"
                                                step="0.1"
                                                min={-10}
                                                max={45}
                                                value={data.temperature_celsius}
                                                onChange={(event) => setData('temperature_celsius', event.target.value)}
                                                placeholder="18.5"
                                                required
                                            />
                                            {errors.temperature_celsius && (
                                                <p className="font-pixel text-sm text-orange-600">{errors.temperature_celsius}</p>
                                            )}
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="humidity">Humidity (%)</Label>
                                            <Input
                                                id="humidity"
                                                type="number"
                                                step="0.1"
                                                min={0}
                                                max={100}
                                                value={data.humidity_percentage}
                                                onChange={(event) => setData('humidity_percentage', event.target.value)}
                                                placeholder="62"
                                                required
                                            />
                                            {errors.humidity_percentage && (
                                                <p className="font-pixel text-sm text-orange-600">{errors.humidity_percentage}</p>
                                            )}
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="breakage">Breakage Count</Label>
                                            <Input
                                                id="breakage"
                                                type="number"
                                                min={0}
                                                value={data.breakage_count}
                                                onChange={(event) => setData('breakage_count', event.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="plate">Vehicle Plate No.</Label>
                                            <Input
                                                id="plate"
                                                value={data.vehicle_plate_no}
                                                onChange={(event) => setData('vehicle_plate_no', event.target.value)}
                                                placeholder="NBC-4521"
                                            />
                                        </div>
                                    </div>

                                    {data.decision === 'reject' && (
                                        <div className="grid gap-2 rounded-xl border-2 border-zinc-900 bg-yellow-100 p-4 dark:border-zinc-100/25 dark:bg-yellow-400/15">
                                            <Label htmlFor="rejection_reason">Rejection Reason</Label>
                                            <Select
                                                value={data.rejection_reason}
                                                onValueChange={(value) => setData('rejection_reason', value)}
                                            >
                                                <SelectTrigger id="rejection_reason">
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
                                        <Button
                                            type="submit"
                                            variant="secondary"
                                            size="lg"
                                            disabled={processing}
                                            onClick={() => setData({ ...data, decision: 'accept' })}
                                        >
                                            {processing && data.decision === 'accept' ? <Spinner /> : <CheckCircle2 className="size-5 stroke-[2.5]" />}
                                            Accept Custody
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant="outline"
                                            size="lg"
                                            disabled={processing}
                                            onClick={() =>
                                                setData({
                                                    ...data,
                                                    decision: 'reject',
                                                    rejection_reason:
                                                        data.rejection_reason || REJECTION_REASONS[0],
                                                })
                                            }
                                        >
                                            {processing && data.decision === 'reject' ? <Spinner /> : <XCircle className="size-5 stroke-[2.5]" />}
                                            Reject Batch
                                        </Button>
                                    </div>

                                    {data.decision === 'reject' && (
                                        <p className="flex items-center gap-2 font-pixel text-sm tracking-wide text-orange-600">
                                            <AlertTriangle className="size-4 stroke-[2.5]" />
                                            REJECTION IS RECORDED PERMANENTLY ON THE LEDGER
                                        </p>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </>
    );
}

LogisticsScan.layout = {
    breadcrumbs: [
        {
            title: 'Logistics',
            href: '/logistics',
        },
        {
            title: 'Scan',
            href: '/logistics/scan',
        },
    ],
};
