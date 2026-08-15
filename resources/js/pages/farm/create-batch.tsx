import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Copy, Egg, Printer } from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { QrCode } from '@/components/qr-code';
import { Button } from '@/components/ui/button';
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

const INPUT_CLASS =
    'rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10';

function FieldHint({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
            {children}
        </p>
    );
}

export default function CreateBatch({ createdBatch }: Props) {
    const [copied, setCopied] = useState(false);

    const { data, setData, post, processing, errors, reset } =
        useForm<BatchForm>({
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
            <Head title="Record a Batch" />

            <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
                <div>
                    <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                        Record a Batch
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Enter the harvest details. After saving, print the QR
                        label and attach it to the tray.
                    </p>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-10">
                <form
                    onSubmit={submit}
                    className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50 print:hidden"
                >
                    <div className="mb-8 flex items-center gap-3 border-b border-zinc-100 pb-6 dark:border-white/5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            Harvest details
                        </h2>
                    </div>

                    <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="laying_date">Harvest date</Label>
                            <Input
                                id="laying_date"
                                type="date"
                                value={data.laying_date}
                                onChange={(event) =>
                                    setData('laying_date', event.target.value)
                                }
                                className={INPUT_CLASS}
                                required
                            />
                            {errors.laying_date && (
                                <p className="text-sm font-medium text-orange-600">
                                    {errors.laying_date}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="laying_time_batch">
                                Harvest time
                            </Label>
                            <Input
                                id="laying_time_batch"
                                type="time"
                                value={data.laying_time_batch}
                                onChange={(event) =>
                                    setData(
                                        'laying_time_batch',
                                        event.target.value,
                                    )
                                }
                                className={INPUT_CLASS}
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="quantity_trays">
                                Number of trays
                            </Label>
                            <Input
                                id="quantity_trays"
                                type="number"
                                min={1}
                                value={data.quantity_trays}
                                onChange={(event) =>
                                    setData(
                                        'quantity_trays',
                                        event.target.value,
                                    )
                                }
                                className={INPUT_CLASS}
                                required
                            />
                            {errors.quantity_trays && (
                                <p className="text-sm font-medium text-orange-600">
                                    {errors.quantity_trays}
                                </p>
                            )}
                            <FieldHint>
                                1 tray = 30 eggs · {trayCount * 30} eggs total
                            </FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="shelf_life_days">
                                Shelf life (days)
                            </Label>
                            <Input
                                id="shelf_life_days"
                                type="number"
                                min={1}
                                max={60}
                                value={data.shelf_life_days}
                                onChange={(event) =>
                                    setData(
                                        'shelf_life_days',
                                        event.target.value,
                                    )
                                }
                                className={INPUT_CLASS}
                            />
                            <FieldHint>
                                How many days the eggs stay fresh
                            </FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="egg_grade">Egg size</Label>
                            <Select
                                value={data.egg_grade}
                                onValueChange={(value) =>
                                    setData('egg_grade', value)
                                }
                            >
                                <SelectTrigger
                                    id="egg_grade"
                                    className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
                                >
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
                            <FieldHint>
                                From PeeWee (smallest) to Jumbo
                            </FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="shell_quality">Shell quality</Label>
                            <Select
                                value={data.shell_quality}
                                onValueChange={(value) =>
                                    setData('shell_quality', value)
                                }
                            >
                                <SelectTrigger
                                    id="shell_quality"
                                    className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {SHELL_QUALITIES.map((quality) => (
                                        <SelectItem
                                            key={quality}
                                            value={quality}
                                        >
                                            {quality.replace(
                                                'GRADE_',
                                                'Grade ',
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldHint>
                                Grade A = clean, strong shells
                            </FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="flock_id">Flock ID</Label>
                            <Input
                                id="flock_id"
                                value={data.flock_id}
                                onChange={(event) =>
                                    setData('flock_id', event.target.value)
                                }
                                placeholder="F-101"
                                className={INPUT_CLASS}
                                required
                            />
                            {errors.flock_id && (
                                <p className="text-sm font-medium text-orange-600">
                                    {errors.flock_id}
                                </p>
                            )}
                            <FieldHint>
                                Name or number of this group of hens
                            </FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="coop_number">Coop / Shed no.</Label>
                            <Input
                                id="coop_number"
                                value={data.coop_number}
                                onChange={(event) =>
                                    setData('coop_number', event.target.value)
                                }
                                placeholder="A-2"
                                className={INPUT_CLASS}
                                required
                            />
                            {errors.coop_number && (
                                <p className="text-sm font-medium text-orange-600">
                                    {errors.coop_number}
                                </p>
                            )}
                            <FieldHint>Where the hens are housed</FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="hen_age_weeks">
                                Hen age (weeks)
                            </Label>
                            <Input
                                id="hen_age_weeks"
                                type="number"
                                min={1}
                                max={200}
                                value={data.hen_age_weeks}
                                onChange={(event) =>
                                    setData('hen_age_weeks', event.target.value)
                                }
                                className={INPUT_CLASS}
                                required
                            />
                            <FieldHint>Age of the hens at harvest</FieldHint>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="health_cert_no">
                                Health cert no.
                            </Label>
                            <Input
                                id="health_cert_no"
                                value={data.health_cert_no}
                                onChange={(event) =>
                                    setData(
                                        'health_cert_no',
                                        event.target.value,
                                    )
                                }
                                placeholder="VC-2026-0000"
                                className={INPUT_CLASS}
                                required
                            />
                            {errors.health_cert_no && (
                                <p className="text-sm font-medium text-orange-600">
                                    {errors.health_cert_no}
                                </p>
                            )}
                            <FieldHint>
                                Vet clearance reference number
                            </FieldHint>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        className="mt-10 w-full rounded-xl font-sans font-semibold tracking-normal sm:w-auto"
                        disabled={processing}
                    >
                        {processing ? <Spinner /> : <Egg className="size-5" />}
                        Save Batch
                    </Button>
                </form>

                <div className="flex flex-col gap-6">
                    {createdBatch && (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50">
                            <div className="mb-6 flex items-center justify-between gap-3 border-b border-zinc-100 pb-5 dark:border-white/5">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400">
                                        <CheckCircle2 className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                        Batch saved
                                    </h2>
                                </div>
                                <BatchStatusBadge
                                    status={createdBatch.status}
                                />
                            </div>

                            <div className="flex flex-col items-center gap-5">
                                <QrCode value={createdBatch.trace_url} />
                                <div className="text-center">
                                    <p className="font-mono text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                        {createdBatch.reference_code}
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                        Print this label and attach it to the
                                        tray. Scanners update the batch as it
                                        moves.
                                    </p>
                                </div>
                                <div className="flex w-full flex-col gap-2 sm:flex-row">
                                    <Button
                                        variant="secondary"
                                        onClick={() => window.print()}
                                        className="flex-1 rounded-xl font-sans font-semibold tracking-normal"
                                    >
                                        <Printer className="size-4" />
                                        Print Label
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={copyTraceUrl}
                                        className="flex-1 rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                                    >
                                        {copied ? (
                                            <CheckCircle2 className="size-4" />
                                        ) : (
                                            <Copy className="size-4" />
                                        )}
                                        {copied ? 'Copied' : 'Copy Link'}
                                    </Button>
                                </div>
                                <div className="w-full rounded-xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800">
                                    <BatchDetail batch={createdBatch} />
                                </div>
                            </div>
                        </div>
                    )}

                    {!createdBatch && (
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/40 px-5 py-14 text-center dark:bg-yellow-400/5">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-yellow-400">
                                <Egg className="size-6 stroke-[2.5] text-zinc-900" />
                            </span>
                            <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                The QR label for your batch appears here after
                                you save.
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
            title: 'My Batches',
            href: '/farm/batches',
        },
        {
            title: 'Record a Batch',
            href: '/farm/batches/create',
        },
    ],
};
