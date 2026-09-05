import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Copy,
    Printer,
    ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch/batch-detail';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { QrCode } from '@/components/verification/qr-code';
import { QrDownload } from '@/components/verification/qr-download';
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

            {/* Top bar — desktop only */}
            <div className="mb-4 hidden items-center justify-between print:hidden sm:flex">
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

            {/* Header */}
            <div className="mb-4 print:hidden">
                <h1 className="hidden font-cartoon text-2xl font-bold text-zinc-900 sm:block sm:text-3xl dark:text-zinc-100">
                    Batch {batch.reference_code}
                </h1>
                <p className="mt-1.5 hidden max-w-xs text-sm text-zinc-900/60 sm:mt-2 sm:block sm:max-w-2xl dark:text-zinc-100/60">
                    Print this label and attach it to the tray. Distributors and
                    retailers scan the QR to take custody; customers scan it to
                    see the full history.
                </p>
                <div className="mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 p-4 text-white shadow-lg shadow-orange-500/20 sm:hidden">
                    <div className="flex items-center gap-3">
                        <img
                            src="/images/mascot.png"
                            alt="ItLogs Mascot"
                            className="size-12 shrink-0 rounded-xl object-cover"
                        />
                        <div>
                            <p className="text-sm font-bold">Scan to Track</p>
                            <p className="mt-0.5 text-xs text-white/70">QR label for this batch</p>
                        </div>
                    </div>
                </div>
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
            <div className="mb-6 flex gap-3 sm:hidden print:hidden">
                <Button
                    variant="secondary"
                    onClick={() => window.print()}
                    className="flex-1 justify-center rounded-xl border border-zinc-200 bg-white font-sans font-semibold tracking-normal shadow-sm dark:border-white/10 dark:bg-zinc-800/50"
                >
                    <Printer className="size-4" />
                    Print
                </Button>
                <Button
                    variant="outline"
                    onClick={copyTraceUrl}
                    className="flex-1 justify-center rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-orange-50 dark:border-white/10 dark:hover:bg-orange-500/10"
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
                <div className="overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-4 sm:px-6 sm:py-5 dark:border-white/5">
                        <div className="flex items-center gap-2">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                <ShieldCheck className="size-[18px] text-orange-500" />
                            </span>
                            <h2 className="font-cartoon text-sm font-semibold text-zinc-900 sm:text-base dark:text-zinc-100">
                                itLogs Tray Label
                            </h2>
                        </div>
                        <BatchStatusBadge status={batch.status} />
                    </div>

                    <div className="flex flex-col items-center gap-5 p-4 sm:gap-7 sm:p-10">
                        <QrCode value={batch.trace_url} size={192} />

                        <div className="w-full border-y border-dashed border-zinc-200 py-3 text-center dark:border-white/10">
                            <p className="font-mono text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-100">
                                {batch.reference_code}
                            </p>
                            <p className="mt-1 text-xs font-medium text-zinc-900/60 sm:mt-1.5 sm:text-sm dark:text-zinc-100/60">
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

                        <div className="w-full border-t border-dashed border-zinc-200 pt-4 dark:border-white/10">
                            <p className="mb-2 text-center font-cartoon text-xs font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                Download Label
                            </p>
                            <QrDownload
                                value={batch.trace_url}
                                fileName={`itlogs-${batch.reference_code}.png`}
                                withLogo
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

// Breadcrumbs are passed dynamically from the controller
// so the label shows the actual batch reference code.
