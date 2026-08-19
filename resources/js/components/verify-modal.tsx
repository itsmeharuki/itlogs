import { History, QrCode, RotateCcw, ScanSearch, XCircle } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import type { CameraQrScannerHandle } from '@/components/camera-qr-scanner';
import { CustodyTimeline } from '@/components/custody-timeline';
import { TamperBadge } from '@/components/tamper-badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { show } from '@/routes/trace';
import type { CustodyLog, EggBatch, Verification } from '@/types';

const CameraQrScanner = lazy(() =>
    import('@/components/camera-qr-scanner').then((module) => ({ default: module.CameraQrScanner })),
);

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

type VerifyState = 'scan' | 'loading' | 'result' | 'error';

type VerifyResult = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export function VerifyModal({ open, onOpenChange }: Props) {
    const [state, setState] = useState<VerifyState>('scan');
    const [result, setResult] = useState<VerifyResult | null>(null);
    const [session, setSession] = useState(0);
    const scannerRef = useRef<CameraQrScannerHandle | null>(null);

    // Reset the flow every time the modal closes, so the next open always
    // starts fresh with the scanner.
    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            // Release the camera first so the unmount cleanup never races
            // with a live stream (html5-qrcode throws if cleared mid-scan).
            scannerRef.current?.stop();

            setState('scan');
            setResult(null);
        }

        onOpenChange(nextOpen);
    };

    const handleScan = async (raw: string): Promise<boolean> => {
        const match = raw.match(UUID_PATTERN);
        const id = match ? match[0] : raw.trim();

        if (!id) {
            return false;
        }

        setState('loading');

        try {
            const response = await fetch(`${show(id).url}/inspect`, {
                headers: { Accept: 'application/json' },
            });

            if (!response.ok) {
                throw new Error('batch not found');
            }

            const data: VerifyResult = await response.json();
            setResult(data);
            setState('result');

            return true;
        } catch {
            setState('error');

            return true;
        }
    };

    const scanAnother = () => {
        setResult(null);
        setState('scan');
        setSession((value) => value + 1);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="!flex max-h-[88vh] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white p-0 shadow-cartoon-xl sm:max-w-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                {/* Neubrutalist accent strip */}
                <span aria-hidden className="h-1.5 shrink-0 bg-orange-500 dark:bg-yellow-400" />

                <DialogHeader className="border-b-2 border-zinc-900 px-6 py-5 text-left dark:border-zinc-100/25">
                    <div className="flex items-start gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                            <ScanSearch className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle className="font-cartoon text-2xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                Verify a Batch
                            </DialogTitle>
                            <DialogDescription className="mt-1 font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Scan a tray label to check it against the ledger.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="min-h-0 flex-1 overflow-y-auto bg-grid-paper px-6 py-6">
                    {state === 'scan' && (
                        <div className="relative mx-auto w-full max-w-sm">
                            {/* Pixel corner brackets framing the scanner */}
                            <span aria-hidden className="pointer-events-none absolute -top-2 -left-2 z-10 size-5 border-t-4 border-l-4 border-orange-500 dark:border-yellow-400" />
                            <span aria-hidden className="pointer-events-none absolute -top-2 -right-2 z-10 size-5 border-t-4 border-r-4 border-orange-500 dark:border-yellow-400" />
                            <span aria-hidden className="pointer-events-none absolute -bottom-2 -left-2 z-10 size-5 border-b-4 border-l-4 border-orange-500 dark:border-yellow-400" />
                            <span aria-hidden className="pointer-events-none absolute -right-2 -bottom-2 z-10 size-5 border-r-4 border-b-4 border-orange-500 dark:border-yellow-400" />
                            <Suspense
                                fallback={
                                    <div className="flex aspect-square items-center justify-center rounded-2xl bg-zinc-900">
                                        <p className="animate-pulse font-pixel text-lg tracking-wide text-zinc-100">
                                            Loading...
                                        </p>
                                    </div>
                                }
                            >
                                <CameraQrScanner ref={scannerRef} key={session} flat onScan={handleScan} />
                            </Suspense>
                        </div>
                    )}

                    {state === 'loading' && (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-4">
                            <Spinner className="size-9" />
                            <p className="animate-pulse font-sans text-sm font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                                Checking...
                            </p>
                        </div>
                    )}

                    {state === 'error' && (
                        <div className="flex flex-col items-center gap-5 py-8 text-center">
                            <XCircle className="size-9 stroke-[2.5] text-orange-500" />
                            <p className="font-cartoon text-lg font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                Batch not found
                            </p>
                            <Button size="lg" onClick={scanAnother}>
                                <RotateCcw className="size-5 stroke-[2.5]" />
                                Try Again
                            </Button>
                        </div>
                    )}

                    {state === 'result' && result && (
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="font-pixel text-2xl tracking-wide text-zinc-900 dark:text-zinc-100">
                                        {result.batch.reference_code}
                                    </p>
                                    <p className="mt-1 font-sans text-sm font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                        {result.batch.egg_grade} · {result.batch.quantity_trays} trays ·{' '}
                                        {result.batch.total_egg_count.toLocaleString()} eggs · From{' '}
                                        {result.batch.farm?.name}
                                    </p>
                                </div>
                                <BatchStatusBadge status={result.batch.status} />
                            </div>

                            <TamperBadge
                                verified={result.verification.verified}
                                ledgerHash={result.verification.ledger_hash}
                            />

                            <section>
                                <div className="mb-3 flex items-center gap-2">
                                    <History className="size-5 stroke-[2.5]" />
                                    <h3 className="font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                        History
                                    </h3>
                                    <span className="ml-auto font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                        {result.custodyLogs.length} EVENTS
                                    </span>
                                </div>
                                <div className="max-h-64 overflow-y-auto rounded-xl border-2 border-zinc-900 bg-brand-white p-4 dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <CustodyTimeline logs={result.custodyLogs} />
                                </div>
                            </section>
                        </div>
                    )}
                </div>

                {state === 'result' && (
                    <div className="border-t-2 border-zinc-900 bg-brand-white px-6 py-4 dark:border-zinc-100/25 dark:bg-zinc-800">
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button size="lg" variant="secondary" onClick={scanAnother} className="flex-1">
                                <QrCode className="size-5 stroke-[2.5]" />
                                Scan Another
                            </Button>
                            <Button size="lg" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                                Done
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
