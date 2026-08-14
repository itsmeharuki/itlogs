import { Head, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Copy, Printer, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { QrCode } from '@/components/qr-code';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { index as batchesIndex } from '@/routes/farm/batches';
import type { EggBatch } from '@/types';

export default function BatchLabel({ batch }: { batch: EggBatch }) {
    const [copied, setCopied] = useState(false);

    const copyTraceUrl = async () => {
        await navigator.clipboard.writeText(batch.trace_url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    };

    return (
        <>
            <Head title={`Label ${batch.reference_code}`} />

            <div className="print:hidden mb-6 flex flex-wrap items-center justify-between gap-4">
                <Button variant="outline" onClick={() => router.visit(batchesIndex())}>
                    <ArrowLeft className="size-4 stroke-[2.5]" />
                    Back to Batches
                </Button>

                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => window.print()}>
                        <Printer className="size-4 stroke-[2.5]" />
                        Print
                    </Button>
                    <Button variant="outline" onClick={copyTraceUrl}>
                        {copied ? <CheckCircle2 className="size-4 stroke-[2.5]" /> : <Copy className="size-4 stroke-[2.5]" />}
                        {copied ? 'Copied' : 'Copy Trace Link'}
                    </Button>
                </div>
            </div>

            <div className="print:hidden mb-6">
                <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                    TRAY LABEL
                </span>
                <h1 className="mt-3 font-cartoon text-3xl font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
                    Batch {batch.reference_code}
                </h1>
                <p className="mt-2 max-w-2xl font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    Print this label and attach it to the tray. Scanners use the QR code to
                    load the custody handshake; consumers use it to verify authenticity.
                </p>
            </div>

            <div className="mx-auto max-w-md">
                <Card>
                    <CardHeader className="items-center justify-center text-center">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-5 stroke-[2.5]" />
                            <CardTitle>itLogs Tray Label</CardTitle>
                        </div>
                        <BatchStatusBadge status={batch.status} />
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center gap-4">
                            <QrCode value={batch.trace_url} size={192} />

                            <div className="w-full border-y-2 border-dashed border-zinc-900 py-3 text-center dark:border-zinc-100/25">
                                <p className="font-pixel text-2xl tracking-wide text-zinc-900 dark:text-zinc-100">
                                    {batch.reference_code}
                                </p>
                                <p className="mt-1 font-cartoon text-sm font-bold uppercase tracking-wider text-zinc-900/70 dark:text-zinc-100/70">
                                    {batch.egg_grade} · {batch.shell_quality.replace('GRADE_', 'Grade ')}
                                </p>
                            </div>

                            <BatchDetail batch={batch} />

                            <p className="text-center font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                SCAN TO VERIFY THIS TRAY AGAINST THE BESU LEDGER
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

BatchLabel.layout = {
    breadcrumbs: [
        {
            title: 'Farm Batches',
            href: '/farm/batches',
        },
        {
            title: 'Tray Label',
            href: '/farm/batches/label',
        },
    ],
};
