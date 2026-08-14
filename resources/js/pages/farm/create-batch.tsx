import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Copy, Factory, Printer, Sprout } from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { PageHeader } from '@/components/page-header';
import { QrCode } from '@/components/qr-code';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/farm/batches';
import type { EggBatch } from '@/types';
import { EGG_GRADES, SHELL_QUALITIES } from '@/types';

type Props = {
    createdBatch?: EggBatch;
};

type BatchForm = {
    laying_date: string;
    laying_time_batch: string;
    shelf_life_days: string;
    quantity_trays: string;
    egg_grade: string;
    shell_quality: string;
    flock_id: string;
    coop_number: string;
    hen_age_weeks: string;
    health_cert_no: string;
};

function today(): string {
    return new Date().toISOString().slice(0, 10);
}

export default function CreateBatch({ createdBatch }: Props) {
    const [copied, setCopied] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<BatchForm>({
        laying_date: today(),
        laying_time_batch: '07:00',
        shelf_life_days: '30',
        quantity_trays: '10',
        egg_grade: 'MEDIUM',
        shell_quality: 'GRADE_A',
        flock_id: '',
        coop_number: '',
        hen_age_weeks: '20',
        health_cert_no: '',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        post(store().url, {
            preserveScroll: true,
            onSuccess: () => {
                reset('flock_id', 'coop_number', 'health_cert_no');
            },
        });
    };

    const copyTraceUrl = async () => {
        await navigator.clipboard.writeText(createdBatch?.trace_url ?? '');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    };

    const trayCount = Number.parseInt(data.quantity_trays, 10) || 0;

    return (
        <>
            <Head title="Mint New Batch" />

            <div className="print:hidden">
                <PageHeader
                    eyebrow="FARM MODULE"
                    title="Mint New Batch"
                    description="Record the harvest, compute the canonical hash, and anchor it to the Besu ledger."
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
                <form onSubmit={submit} className="print:hidden rounded-2xl border-2 border-zinc-900 bg-white p-6 shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="mb-5 flex items-center gap-2 border-b-2 border-zinc-900 pb-3 dark:border-zinc-100/25">
                        <Factory className="size-5 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <h2 className="font-cartoon text-lg font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
                            Harvest Details
                        </h2>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="laying_date">Laying Date</Label>
                            <Input
                                id="laying_date"
                                type="date"
                                value={data.laying_date}
                                onChange={(event) => setData('laying_date', event.target.value)}
                                required
                            />
                            {errors.laying_date && <p className="font-pixel text-sm text-orange-600">{errors.laying_date}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="laying_time_batch">Harvest Slot</Label>
                            <Input
                                id="laying_time_batch"
                                type="time"
                                value={data.laying_time_batch}
                                onChange={(event) => setData('laying_time_batch', event.target.value)}
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="quantity_trays">Quantity (Trays)</Label>
                            <Input
                                id="quantity_trays"
                                type="number"
                                min={1}
                                value={data.quantity_trays}
                                onChange={(event) => setData('quantity_trays', event.target.value)}
                                required
                            />
                            {errors.quantity_trays && <p className="font-pixel text-sm text-orange-600">{errors.quantity_trays}</p>}
                            <p className="font-pixel text-sm tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                                1 TRAY = 30 EGGS - TOTAL {trayCount * 30} EGGS
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="shelf_life_days">Shelf Life (Days)</Label>
                            <Input
                                id="shelf_life_days"
                                type="number"
                                min={1}
                                max={60}
                                value={data.shelf_life_days}
                                onChange={(event) => setData('shelf_life_days', event.target.value)}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="egg_grade">Egg Grade</Label>
                            <Select value={data.egg_grade} onValueChange={(value) => setData('egg_grade', value)}>
                                <SelectTrigger id="egg_grade">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {EGG_GRADES.map((grade) => (
                                        <SelectItem key={grade} value={grade}>
                                            {grade}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="shell_quality">Shell Quality</Label>
                            <Select value={data.shell_quality} onValueChange={(value) => setData('shell_quality', value)}>
                                <SelectTrigger id="shell_quality">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {SHELL_QUALITIES.map((quality) => (
                                        <SelectItem key={quality} value={quality}>
                                            {quality.replace('GRADE_', 'Grade ')}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="flock_id">Flock ID</Label>
                            <Input
                                id="flock_id"
                                value={data.flock_id}
                                onChange={(event) => setData('flock_id', event.target.value)}
                                placeholder="F-101"
                                required
                            />
                            {errors.flock_id && <p className="font-pixel text-sm text-orange-600">{errors.flock_id}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="coop_number">Coop / Shed No.</Label>
                            <Input
                                id="coop_number"
                                value={data.coop_number}
                                onChange={(event) => setData('coop_number', event.target.value)}
                                placeholder="A-2"
                                required
                            />
                            {errors.coop_number && <p className="font-pixel text-sm text-orange-600">{errors.coop_number}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="hen_age_weeks">Hen Age (Weeks)</Label>
                            <Input
                                id="hen_age_weeks"
                                type="number"
                                min={1}
                                max={200}
                                value={data.hen_age_weeks}
                                onChange={(event) => setData('hen_age_weeks', event.target.value)}
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="health_cert_no">Health Cert No.</Label>
                            <Input
                                id="health_cert_no"
                                value={data.health_cert_no}
                                onChange={(event) => setData('health_cert_no', event.target.value)}
                                placeholder="VC-2026-0000"
                                required
                            />
                            {errors.health_cert_no && <p className="font-pixel text-sm text-orange-600">{errors.health_cert_no}</p>}
                        </div>
                    </div>

                    <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={processing}>
                        {processing ? <Spinner /> : <Sprout className="size-5 stroke-[2.5]" />}
                        Mint Batch to Ledger
                    </Button>
                </form>

                <div className="flex flex-col gap-6">
                    {createdBatch && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle2 className="size-5 stroke-[2.5]" />
                                    Batch Minted
                                </CardTitle>
                                <BatchStatusBadge status={createdBatch.status} />
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col items-center gap-4">
                                    <QrCode value={createdBatch.trace_url} />
                                    <div className="text-center">
                                        <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {createdBatch.reference_code}
                                        </p>
                                        <p className="mt-1 font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                            Scan with any camera to verify authenticity
                                        </p>
                                    </div>
                                    <div className="flex w-full flex-col gap-2 sm:flex-row">
                                        <Button variant="secondary" onClick={() => window.print()} className="flex-1">
                                            <Printer className="size-4 stroke-[2.5]" />
                                            Print Label
                                        </Button>
                                        <Button variant="outline" onClick={copyTraceUrl} className="flex-1">
                                            {copied ? <CheckCircle2 className="size-4 stroke-[2.5]" /> : <Copy className="size-4 stroke-[2.5]" />}
                                            {copied ? 'Copied' : 'Copy Trace Link'}
                                        </Button>
                                    </div>
                                    <div className="w-full rounded-xl border-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-800">
                                        <BatchDetail batch={createdBatch} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {!createdBatch && (
                        <div className="rounded-2xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-6 text-center dark:border-zinc-100/25 dark:bg-yellow-400/15">
                            <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                NO BATCH MINTED YET
                            </p>
                            <p className="mt-1 font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                The tray label with QR code appears here after you mint.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

CreateBatch.layout = {
    breadcrumbs: [
        {
            title: 'Farm Batches',
            href: '/farm/batches',
        },
        {
            title: 'Mint New Batch',
            href: '/farm/batches/create',
        },
    ],
};
