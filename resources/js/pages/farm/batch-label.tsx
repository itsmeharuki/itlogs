import { Head, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Copy,
    Printer,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch-detail';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { QrCode } from '@/components/qr-code';
import { Button } from '@/components/ui/button';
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

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
                <Button
                    variant="outline"
                    onClick={() => router.visit(batchesIndex())}
                    className="rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                >
                    <ArrowLeft className="size-4" />
                    Back to Batches
                </Button>

                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="secondary"
                        onClick={() => window.print()}
                        className="rounded-xl font-sans font-semibold tracking-normal"
                    >
                        <Printer className="size-4" />
                        Print
                    </Button>
                    <Button
                        variant="outline"
                        onClick={copyTraceUrl}
                        className="rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                    >
                        {copied ? (
                            <CheckCircle2 className="size-4" />
                        ) : (
                            <Copy className="size-4" />
                        )}
                        {copied ? 'Copied' : 'Copy Link'}
                    </Button>
                </div>
            </div>

            <div className="mb-6 print:hidden">
                <h1 className="font-cartoon text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                    Batch {batch.reference_code}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    Print this label and attach it to the tray. Distributors and
                    retailers scan the QR to take custody; customers scan it to
                    see the full history.
                </p>
            </div>

            <div className="mx-auto max-w-md">
                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-6 py-5 dark:border-white/5">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-5 text-orange-500" />
                            <h2 className="font-cartoon text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                itLogs Tray Label
                            </h2>
                        </div>
                        <BatchStatusBadge status={batch.status} />
                    </div>

                    <div className="flex flex-col items-center gap-7 p-6 sm:p-10">
                        <QrCode value={batch.trace_url} size={192} />

                        <div className="w-full border-y border-dashed border-zinc-200 py-3 text-center dark:border-white/10">
                            <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                {batch.reference_code}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                {batch.egg_grade} ·{' '}
                                {batch.shell_quality.replace(
                                    'GRADE_',
                                    'Grade ',
                                )}
                            </p>
                        </div>

                        <div className="w-full rounded-xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800">
                            <BatchDetail batch={batch} />
                        </div>

                        <p className="text-center text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                            Scan this QR to see the batch history
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

BatchLabel.layout = {
    breadcrumbs: [
        {
            title: 'My Batches',
            href: '/farm/batches',
        },
        {
            title: 'Tray Label',
            href: '/farm/batches/label',
        },
    ],
};
