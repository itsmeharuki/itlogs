import { CheckCircle2, History, QrCode, RotateCcw, Truck, XCircle } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import type { CameraQrScannerHandle } from '@/components/camera-qr-scanner';
import { CustodyTimeline } from '@/components/custody-timeline';
import { TamperBadge } from '@/components/tamper-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { pickup } from '@/routes/logistics/batches';
import { receive } from '@/routes/retail/batches';
import { show } from '@/routes/trace';
import type { CustodyLog, EggBatch, UserRole, Verification } from '@/types';

/** Detect role from URL path — safe outside Inertia context. */
function detectRoleFromPath(): UserRole | undefined {
    const path = window.location.pathname;
    if (path.startsWith('/farm')) return 'FARM';
    if (path.startsWith('/logistics')) return 'LOGISTICS';
    if (path.startsWith('/retail')) return 'RETAIL';
    if (path.startsWith('/consumer')) return 'CUSTOMER';
    return undefined;
}

const CameraQrScanner = lazy(() =>
    import('@/components/camera-qr-scanner').then((module) => ({
        default: module.CameraQrScanner,
    })),
);

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

type VerifyState = 'scan' | 'loading' | 'transferring' | 'result' | 'error';

type VerifyResult = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export function VerifyModal({ open, onOpenChange }: Props) {
    const role = detectRoleFromPath();
    const [state, setState] = useState<VerifyState>('scan');
    const [result, setResult] = useState<VerifyResult | null>(null);
    const [transferMessage, setTransferMessage] = useState('');
    const [session, setSession] = useState(0);
    const scannerRef = useRef<CameraQrScannerHandle | null>(null);

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            scannerRef.current?.stop();
            setState('scan');
            setResult(null);
            setTransferMessage('');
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

            // Auto-transfer custody based on role
            if (role === 'LOGISTICS' && data.batch.status === 'CREATED') {
                setState('transferring');
                setTransferMessage('Taking custody...');
                try {
                    const transferRes = await fetch(pickup(id).url, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                            'X-XSRF-TOKEN': decodeURIComponent(
                                document.cookie
                                    .split('; ')
                                    .find((c) => c.startsWith('XSRF-TOKEN='))
                                    ?.split('=')[1] ?? '',
                            ),
                        },
                    });
                    if (transferRes.ok) {
                        setTransferMessage(`✅ Batch ${data.batch.reference_code} is now in your custody!`);
                        setResult({ ...data, batch: { ...data.batch, status: 'IN_CUSTODY' } });
                    } else {
                        setTransferMessage('⚠️ Could not take custody. Batch may already be taken.');
                    }
                } catch {
                    setTransferMessage('⚠️ Network error. Try again.');
                }
            } else if (role === 'RETAIL' && data.batch.status === 'IN_CUSTODY') {
                setState('transferring');
                setTransferMessage('Receiving delivery...');
                try {
                    const transferRes = await fetch(receive(id).url, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                            'X-XSRF-TOKEN': decodeURIComponent(
                                document.cookie
                                    .split('; ')
                                    .find((c) => c.startsWith('XSRF-TOKEN='))
                                    ?.split('=')[1] ?? '',
                            ),
                        },
                    });
                    if (transferRes.ok) {
                        setTransferMessage(`✅ Batch ${data.batch.reference_code} received and delivered!`);
                        setResult({ ...data, batch: { ...data.batch, status: 'DELIVERED' } });
                    } else {
                        setTransferMessage('⚠️ Could not receive delivery.');
                    }
                } catch {
                    setTransferMessage('⚠️ Network error. Try again.');
                }
            }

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
            <DialogContent className="!flex max-h-[88vh] max-w-md flex-col gap-0 overflow-hidden rounded-2xl border border-zinc-300 bg-white p-0 shadow-none dark:border-zinc-100/30 dark:bg-zinc-800">
                {/* Header */}
                <DialogHeader className="px-6 py-5 text-left">
                    <div className="flex items-center gap-3">
                        <img
                            src="/images/Itlogs.png"
                            alt="ItLogs"
                            className="size-9 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                Verify a Batch
                            </DialogTitle>
                            <DialogDescription className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                Scan a tray label to check it against the
                                ledger.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="min-h-0 flex-1 overflow-y-auto border-t border-zinc-200 bg-dot-subtle px-6 py-5 dark:border-zinc-100/15">
                    {state === 'scan' && (
                        <div className="mx-auto w-full max-w-xs">
                            <Suspense
                                fallback={
                                    <div className="flex aspect-square items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/40">
                                        <Spinner className="size-5" />
                                    </div>
                                }
                            >
                                <CameraQrScanner
                                    ref={scannerRef}
                                    key={session}
                                    flat
                                    onScan={handleScan}
                                />
                            </Suspense>
                        </div>
                    )}

                    {state === 'loading' && (
                        <div className="flex min-h-48 flex-col items-center justify-center gap-4">
                            <Spinner className="size-7 text-orange-500" />
                            <p className="text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Checking batch...
                            </p>
                        </div>
                    )}

                    {state === 'error' && (
                        <div className="flex flex-col items-center gap-4 py-6 text-center">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-500/10">
                                <XCircle className="size-6 text-red-500" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    Batch not found
                                </p>
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                    No matching batch found in the system.
                                </p>
                            </div>
                            <Button
                                onClick={scanAnother}
                                size="sm"
                                className="rounded-lg font-semibold"
                            >
                                <RotateCcw className="size-3.5" />
                                Try Again
                            </Button>
                        </div>
                    )}

                    {state === 'result' && result && (
                        <div className="flex flex-col gap-4">
                            {/* Batch info */}
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {result.batch.reference_code}
                                    </p>
                                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                        {result.batch.egg_grade} ·{' '}
                                        {result.batch.quantity_trays} trays ·{' '}
                                        {result.batch.farm?.name}
                                    </p>
                                </div>
                                <BatchStatusBadge
                                    status={result.batch.status}
                                />
                            </div>

                            {/* Transfer message */}
                            {transferMessage && (
                                <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 dark:border-orange-800 dark:bg-orange-900/20">
                                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                        {transferMessage}
                                    </p>
                                </div>
                            )}

                            {/* Tamper check */}
                            <TamperBadge
                                verified={result.verification.verified}
                                ledgerHash={result.verification.ledger_hash}
                            />

                            {/* History */}
                            <div>
                                <div className="mb-2 flex items-center gap-1.5">
                                    <History className="size-3.5 text-zinc-400" />
                                    <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                                        Custody History
                                    </span>
                                    <span className="ml-auto text-xs text-zinc-400">
                                        {result.custodyLogs.length}
                                    </span>
                                </div>
                                <div className="max-h-56 overflow-y-auto rounded-xl border border-zinc-100 p-3 dark:border-zinc-100/10 dark:bg-zinc-900/30">
                                    <CustodyTimeline
                                        logs={result.custodyLogs}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {state === 'result' && (
                    <div className="border-t border-zinc-200 px-6 py-3.5 dark:border-zinc-100/15">
                        <div className="flex gap-2">
                            <Button
                                onClick={scanAnother}
                                size="sm"
                                className="flex-1 rounded-lg font-semibold"
                            >
                                <QrCode className="size-3.5" />
                                Scan Another
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                size="sm"
                                className="flex-1 rounded-lg font-semibold"
                            >
                                Done
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
