import { Head, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Copy,
    Printer,
    ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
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

            {/* Top bar */}
            <div className="flex items-center justify-between mb-6 print:hidden">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => router.visit(batchesIndex())}
                    className="rounded-xl border-zinc-200 shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                >
                    <ArrowLeft className="size-5" />
                </Button>

                <div className="hidden sm:flex gap-2">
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

            {/* Header */}
            <div className="mb-6 print:hidden">
                <h1 className="font-cartoon text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-100">
                    Batch {batch.reference_code}
                </h1>
                <p className="mt-1.5 max-w-xs text-sm text-zinc-900/60 sm:max-w-2xl sm:mt-2 dark:text-zinc-100/60">
                    Print this label and attach it to the tray. Distributors and
                    retailers scan the QR to take custody; customers scan it to
                    see the full history.
                </p>
            </div>

            {/* Print-only: orange QR with mascot logo */}
            <div className="print-only-qr">
                <QRCodeSVG
                    value={batch.trace_url}
                    size={400}
                    level="H"
                    bgColor="#FFFFFF"
                    fgColor="#F97316"
                    marginSize={0}
                    imageSettings={{
                        src: '/images/Itlogs.png',
                        height: 80,
                        width: 80,
                        excavate: true,
                    }}
                />
            </div>

            {/* Mobile bottom actions */}
            <div className="flex gap-3 mb-6 print:hidden sm:hidden">
                <Button
                    variant="secondary"
                    onClick={() => window.print()}
                    className="flex-1 justify-center rounded-xl font-sans font-semibold tracking-normal"
                >
                    <Printer className="size-4" />
                    Print
                </Button>
                <Button
                    variant="outline"
                    onClick={copyTraceUrl}
                    className="flex-1 justify-center rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                >
                    {copied ? (
                        <CheckCircle2 className="size-4" />
                    ) : (
                        <Copy className="size-4" />
                    )}
                    {copied ? 'Copied' : 'Copy Link'}
                </Button>
            </div>

            {/* Screen-only: card with details */}
            <div className="mx-auto max-w-md print:hidden">
                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-4 sm:px-6 sm:py-5 dark:border-white/5">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-5 text-orange-500" />
                            <h2 className="font-cartoon text-sm font-semibold sm:text-base text-zinc-900 dark:text-zinc-100">
                                itLogs Tray Label
                            </h2>
                        </div>
                        <BatchStatusBadge status={batch.status} />
                    </div>

                    <div className="flex flex-col items-center gap-5 p-4 sm:gap-7 sm:p-10">
                        <QrCode value={batch.trace_url} size={192} />

                        <div className="w-full border-y border-dashed border-zinc-200 py-3 text-center dark:border-white/10">
                            <p className="font-mono text-xl font-semibold tracking-tight sm:text-2xl text-zinc-900 dark:text-zinc-100">
                                {batch.reference_code}
                            </p>
                            <p className="mt-1 text-xs sm:mt-1.5 sm:text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                {batch.egg_grade} ·{' '}
                                {batch.shell_quality.replace(
                                    'GRADE_',
                                    'Grade ',
                                )}
                            </p>
                        </div>

                        <div className="w-full">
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

// Breadcrumbs are passed dynamically from the controller
// so the label shows the actual batch reference code.
