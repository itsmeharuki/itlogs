import { router } from '@inertiajs/react';
import { CheckCircle2, History, RotateCcw, X, XCircle } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import type { CameraQrScannerHandle } from '@/components/verification/camera-qr-scanner';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { FarmOriginCard } from '@/components/batch/farm-origin-card';
import { TamperBadge } from '@/components/verification/tamper-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/lib/utils';
import { pickup } from '@/routes/logistics/batches';
import { receive } from '@/routes/retail/batches';
import { show } from '@/routes/trace';
import type { CustodyLog, EggBatch, UserRole, Verification } from '@/types';

/** Detect role from URL path — safe outside Inertia context. */
function detectRoleFromPath():
    'farm' | 'distributor' | 'retail' | 'customer' | undefined {
    const path = window.location.pathname;
    if (path.startsWith('/farm')) return 'farm';
    if (path.startsWith('/logistics')) return 'distributor';
    if (path.startsWith('/retail')) return 'retail';
    if (path.startsWith('/consumer')) return 'customer';
    return undefined;
}

const CameraQrScanner = lazy(() =>
    import('@/components/verification/camera-qr-scanner').then((module) => ({
        default: module.CameraQrScanner,
    })),
);

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

type VerifyState =
    | 'scan'
    | 'loading'
    | 'confirm'
    | 'transferring'
    | 'result'
    | 'rejected'
    | 'error';

type VerifyResult = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** Hook to detect if screen is mobile (< 768px). */
function useIsMobile() {
    const [isMobile, setIsMobile] = useState(
        typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    );

    useEffect(() => {
        const mql = window.matchMedia('(max-width: 767px)');
        const handler = (e: MediaQueryListEvent | MediaQueryList) =>
            setIsMobile(e.matches);
        handler(mql);
        mql.addEventListener('change', handler);
        return () => mql.removeEventListener('change', handler);
    }, []);

    return isMobile;
}

export function VerifyModal({ open, onOpenChange }: Props) {
    const role = detectRoleFromPath();
    const canApprove =
        role === 'farm' || role === 'distributor' || role === 'retail';
    const isMobile = useIsMobile();
    const [state, setState] = useState<VerifyState>('scan');
    const [result, setResult] = useState<VerifyResult | null>(null);
    const [transferMessage, setTransferMessage] = useState('');
    const [session, setSession] = useState(0);
    const [checking, setChecking] = useState(false);
    const scannerRef = useRef<CameraQrScannerHandle | null>(null);

    /**
     * User-triggered re-verification: re-fetches the live check from the
     * server so anyone can confirm the record still matches its sealed copy.
     */
    const recheck = async () => {
        if (!result) {
            return;
        }

        setChecking(true);

        try {
            const response = await fetch(
                `${show(result.batch.id).url}/inspect`,
                { headers: { Accept: 'application/json' } },
            );

            if (response.ok) {
                const data: VerifyResult = await response.json();
                setResult(data);
            }
        } catch {
            // Keep the previous verdict if the re-check fails.
        } finally {
            setChecking(false);
        }
    };

    // The scanner component now auto-starts the camera (autoStart prop), so on
    // mobile we only need to strip html5-qrcode's white scan-region box after
    // the feed is live.
    useEffect(() => {
        if (open && isMobile && state === 'scan') {
            const timer = setTimeout(() => {
                const el = document.getElementById('scan-region-highlight');
                if (el) {
                    el.style.background = 'transparent';
                    el.style.borderColor = 'transparent';
                    el.querySelectorAll('div').forEach((child) => {
                        child.style.background = 'transparent';
                        child.style.borderColor = 'transparent';
                    });
                }
            }, 1200);
            return () => clearTimeout(timer);
        }
    }, [open, isMobile, state, session]);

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

            // Retailers & distributors confirm before custody changes.
            const canPickup =
                role === 'distributor' && data.batch.status === 'CREATED';
            const canReceive =
                role === 'retail' &&
                (data.batch.status === 'IN_CUSTODY' ||
                    data.batch.status === 'CREATED');

            if (canPickup || canReceive) {
                setState('confirm');

                return true;
            }

            setState('result');

            return true;
        } catch {
            setState('error');

            return true;
        }
    };

    /** Runs the custody transfer after the user approves the scan. */
    const approve = async () => {
        if (!result) {
            return;
        }

        const { batch } = result;
        const id = batch.id;

        setState('transferring');

        if (role === 'distributor' && batch.status === 'CREATED') {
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
                    setTransferMessage(
                        `✅ Batch ${batch.reference_code} is now in your custody!`,
                    );
                    setResult({
                        ...result,
                        batch: { ...batch, status: 'IN_CUSTODY' },
                    });
                    // Refresh the dashboard so the inventory updates automatically.
                    router.reload();
                } else {
                    setTransferMessage(
                        '⚠️ Could not take custody. Batch may already be taken.',
                    );
                }
            } catch {
                setTransferMessage('⚠️ Network error. Try again.');
            }
        } else if (
            role === 'retail' &&
            (batch.status === 'IN_CUSTODY' || batch.status === 'CREATED')
        ) {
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
                    setTransferMessage(
                        `✅ Batch ${batch.reference_code} received and delivered!`,
                    );
                    setResult({
                        ...result,
                        batch: { ...batch, status: 'DELIVERED' },
                    });
                    // Refresh the page so the retailer's incoming list and the
                    // distributor's on-hand inventory deduct automatically.
                    router.reload();
                } else {
                    setTransferMessage('⚠️ Could not receive delivery.');
                }
            } catch {
                setTransferMessage('⚠️ Network error. Try again.');
            }
        }

        setState('result');
    };

    /** Declines the custody change — nothing is recorded or transferred. */
    const reject = () => {
        setTransferMessage(
            `❌ Batch ${result?.batch.reference_code ?? ''} rejected — no custody was taken.`,
        );
        setState('rejected');
    };

    const scanAnother = () => {
        setResult(null);
        setState('scan');
        setSession((value) => value + 1);
    };

    /* ── Shared scan content ── */
    const scanContent = (
        <>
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
                            autoStart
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

            {state === 'confirm' && result && (
                <div className="flex flex-col gap-4">
                    {/* Section label */}
                    <div className="flex items-center gap-2">
                        <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                            {role === 'retail'
                                ? 'Delivered From'
                                : 'Taking Custody From'}
                        </span>
                        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-100/15" />
                    </div>

                    {/* Full origin farm profile (expanded, labeled rows) */}
                    <FarmOriginCard farm={result.batch.farm} defaultExpanded />

                    {/* Section label */}
                    <div className="flex items-center gap-2">
                        <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                            Batch Details
                        </span>
                        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-100/15" />
                    </div>

                    {/* Batch summary as labeled rows */}
                    <div className="rounded-2xl border-2 border-zinc-900 bg-brand-white px-4 py-2 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800">
                        <dl className="divide-y divide-dashed divide-zinc-900/15 dark:divide-zinc-100/15">
                            <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                    Reference
                                </dt>
                                <dd className="flex items-center gap-2">
                                    <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {result.batch.reference_code}
                                    </span>
                                    <BatchStatusBadge
                                        status={result.batch.status}
                                    />
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                    Egg Grade
                                </dt>
                                <dd className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {result.batch.egg_grade}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                    Quantity
                                </dt>
                                <dd className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {result.batch.quantity_trays} trays
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                    Laying Date
                                </dt>
                                <dd className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {formatDate(result.batch.laying_date)}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {canApprove && (
                        <>
                            <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 dark:border-yellow-800 dark:bg-yellow-900/20">
                                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {role === 'retail'
                                        ? 'Receive this batch?'
                                        : 'Take custody of this batch?'}
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                    Approving records the transfer on the
                                    permanent record. Rejecting leaves it with
                                    the current holder.
                                </p>
                            </div>

                            <div className="mx-auto flex w-full max-w-sm flex-col gap-2.5 pt-1">
                                <Button
                                    variant="secondary"
                                    onClick={approve}
                                    size="lg"
                                    className="w-full text-base"
                                >
                                    <CheckCircle2 className="size-5" />
                                    Approved
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => handleOpenChange(false)}
                                    size="lg"
                                    className="w-full text-base"
                                >
                                    Cancel
                                </Button>
                                <button
                                    type="button"
                                    onClick={reject}
                                    className="mx-auto mt-1 text-xs font-semibold text-red-500 underline decoration-dotted underline-offset-2 transition-colors hover:text-red-600 dark:text-red-400"
                                >
                                    Reject this batch instead
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {state === 'rejected' && (
                <div className="flex flex-col items-center gap-4 py-6 text-center">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-500/10">
                        <XCircle className="size-6 text-red-500" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            Batch rejected
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            No custody was taken. You can scan another batch.
                        </p>
                    </div>
                    <Button
                        onClick={scanAnother}
                        size="lg"
                        className="rounded-xl text-base"
                    >
                        <RotateCcw className="size-4" />
                        Scan Another
                    </Button>
                </div>
            )}

            {state === 'transferring' && (
                <div className="flex min-h-48 flex-col items-center justify-center gap-4">
                    <Spinner className="size-7 text-orange-500" />
                    <p className="text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        {transferMessage}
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
                    {/* Batch + origin header */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {result.batch.reference_code}
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                {result.batch.egg_grade} ·{' '}
                                {result.batch.quantity_trays} trays ·{' '}
                                {formatDate(result.batch.laying_date)}
                            </p>
                        </div>
                        <BatchStatusBadge status={result.batch.status} />
                    </div>

                    {/* Transfer message */}
                    {transferMessage && (
                        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 dark:border-orange-800 dark:bg-orange-900/20">
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {transferMessage}
                            </p>
                        </div>
                    )}

                    {/* Tamper check — with user-triggered re-verify */}
                    <TamperBadge
                        verified={result.verification.verified}
                        ledgerHash={result.verification.ledger_hash}
                        checking={checking}
                        onVerify={recheck}
                    />

                    {/* Full origin farm credentials */}
                    <div>
                        <p className="mb-2 font-cartoon text-xs font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                            Origin Farm
                        </p>
                        <FarmOriginCard
                            farm={result.batch.farm}
                            defaultExpanded
                        />
                    </div>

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
                            <CustodyTimeline logs={result.custodyLogs} />
                        </div>
                    </div>
                </div>
            )}
        </>
    );

    /* ── Footer (shared, desktop) ── */
    const footer =
        state === 'result' ? (
            <div className="border-t border-zinc-200 px-6 py-4 dark:border-zinc-100/15">
                <div className="mx-auto flex w-full max-w-sm flex-col gap-2.5">
                    <Button
                        variant="secondary"
                        onClick={() => handleOpenChange(false)}
                        size="lg"
                        className="w-full text-base"
                    >
                        <CheckCircle2 className="size-5" />
                        Approved
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        size="lg"
                        className="w-full text-base"
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        ) : null;

    /* ══════════════════════════════════════════════════════════════
       MOBILE — Full-screen camera overlay (native feel)
       ══════════════════════════════════════════════════════════════ */
    if (isMobile) {
        return (
            <div
                className={`fixed inset-0 z-[200] flex h-[100dvh] flex-col bg-white transition-opacity duration-300 dark:bg-zinc-900 ${
                    open
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
            >
                {/* Top bar */}
                <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-100/15">
                    <div className="flex items-center gap-2.5">
                        <img
                            src="/images/Itlogs.png"
                            alt="ItLogs"
                            className="size-8 shrink-0"
                        />
                        <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                Scan QR Code
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                Point camera at batch label
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => handleOpenChange(false)}
                        className="flex size-10 items-center justify-center rounded-full bg-zinc-100 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                    >
                        <X className="size-5 text-zinc-600 dark:text-zinc-400" />
                    </button>
                </div>

                {/* Camera area */}
                <div className="relative flex-1 bg-black">
                    {open && state === 'scan' && (
                        <>
                            <div className="absolute inset-0">
                                <Suspense
                                    fallback={
                                        <div className="flex h-full items-center justify-center">
                                            <Spinner className="size-7 text-orange-500" />
                                        </div>
                                    }
                                >
                                    <CameraQrScanner
                                        ref={scannerRef}
                                        key={session}
                                        fullScreen
                                        autoStart={open}
                                        onScan={handleScan}
                                    />
                                </Suspense>
                            </div>

                            {/* QR scanning frame overlay */}
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="relative h-[260px] w-[260px]">
                                    {/* Corner brackets */}
                                    <div className="absolute top-0 left-0 h-8 w-8 rounded-tl-2xl border-t-4 border-l-4 border-orange-500" />
                                    <div className="absolute top-0 right-0 h-8 w-8 rounded-tr-2xl border-t-4 border-r-4 border-orange-500" />
                                    <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-orange-500" />
                                    <div className="absolute right-0 bottom-0 h-8 w-8 rounded-br-2xl border-r-4 border-b-4 border-orange-500" />

                                    {/* Scanning line animation */}
                                    <div className="absolute top-0 right-2 left-2 h-0.5 animate-[scanLine_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-orange-400 to-transparent" />
                                </div>
                            </div>

                            {/* Hint text */}
                            <div className="pointer-events-none absolute right-0 bottom-8 left-0 text-center">
                                <p className="text-sm font-medium text-white/80 drop-shadow-lg">
                                    Align QR code within the frame
                                </p>
                            </div>
                        </>
                    )}

                    {/* Loading / Result overlays — clean white blur, no dark overlay */}
                    {state !== 'scan' && (
                        <div className="absolute inset-0 overflow-y-auto bg-white/95 backdrop-blur-xl dark:bg-zinc-900/95">
                            <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-4 p-5">
                                {state === 'loading' && (
                                    <>
                                        <Spinner className="size-9 text-orange-500" />
                                        <p className="mt-3 text-center font-sans text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                            Checking batch...
                                        </p>
                                    </>
                                )}

                                {state === 'confirm' && result && (
                                    <div className="flex max-h-full w-full flex-col gap-4 overflow-y-auto pb-2">
                                        {/* Section label */}
                                        <div className="flex items-center gap-3">
                                            <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                                {role === 'retail'
                                                    ? 'Delivered From'
                                                    : 'Taking Custody From'}
                                            </span>
                                            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-100/15" />
                                        </div>

                                        {/* Full farm profile — expanded with labeled rows */}
                                        <FarmOriginCard
                                            farm={result.batch.farm}
                                            defaultExpanded
                                        />

                                        {/* Batch summary as labeled rows */}
                                        <div className="rounded-2xl border-2 border-zinc-900 bg-white px-4 py-2 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800">
                                            <dl className="divide-y divide-dashed divide-zinc-900/15 dark:divide-zinc-100/15">
                                                <div className="flex items-center justify-between gap-4 py-3">
                                                    <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                                        Reference
                                                    </dt>
                                                    <dd className="flex flex-wrap items-center justify-end gap-2">
                                                        <span className="font-mono text-base font-bold text-zinc-900 dark:text-zinc-100">
                                                            {
                                                                result.batch
                                                                    .reference_code
                                                            }
                                                        </span>
                                                        <BatchStatusBadge
                                                            status={
                                                                result.batch
                                                                    .status
                                                            }
                                                        />
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between gap-4 py-3">
                                                    <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                                        Egg Grade
                                                    </dt>
                                                    <dd className="font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {result.batch.egg_grade}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between gap-4 py-3">
                                                    <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                                        Quantity
                                                    </dt>
                                                    <dd className="font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {
                                                            result.batch
                                                                .quantity_trays
                                                        }{' '}
                                                        trays
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between gap-4 py-3">
                                                    <dt className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                                        Laying Date
                                                    </dt>
                                                    <dd className="font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {formatDate(
                                                            result.batch
                                                                .laying_date,
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>

                                        <div className="rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-4 shadow-cartoon-sm">
                                            <p className="font-sans text-base font-bold text-zinc-900">
                                                {role === 'retail'
                                                    ? 'Receive this batch?'
                                                    : 'Take custody of this batch?'}
                                            </p>
                                            <p className="mt-1 font-sans text-sm leading-relaxed font-medium text-zinc-800">
                                                Approving records the transfer
                                                on the permanent record.
                                                Rejecting leaves it with the
                                                current holder.
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-2.5">
                                            {canApprove && (
                                                <Button
                                                    variant="secondary"
                                                    onClick={approve}
                                                    size="lg"
                                                    className="w-full text-base"
                                                >
                                                    <CheckCircle2 className="size-5" />
                                                    Approved
                                                </Button>
                                            )}
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    handleOpenChange(false)
                                                }
                                                size="lg"
                                                className="w-full text-base"
                                            >
                                                Cancel
                                            </Button>
                                            <button
                                                type="button"
                                                onClick={reject}
                                                className="mx-auto mt-1 text-xs font-semibold text-red-500 underline decoration-dotted underline-offset-2 transition-colors hover:text-red-600 dark:text-red-400"
                                            >
                                                Reject this batch instead
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {state === 'rejected' && (
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <span className="flex size-14 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-500/15">
                                            <XCircle className="size-7 text-red-500" />
                                        </span>
                                        <p className="font-sans text-base font-bold text-zinc-900 dark:text-zinc-100">
                                            Batch rejected
                                        </p>
                                        <p className="font-sans text-sm text-zinc-500 dark:text-zinc-400">
                                            No custody was taken.
                                        </p>
                                        <Button
                                            onClick={scanAnother}
                                            size="lg"
                                            className="mt-2 w-full rounded-xl text-base"
                                        >
                                            <RotateCcw className="size-4" />
                                            Scan Another
                                        </Button>
                                    </div>
                                )}

                                {state === 'transferring' && (
                                    <>
                                        <Spinner className="size-9 text-orange-500" />
                                        <p className="mt-3 text-center font-sans text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                            {transferMessage}
                                        </p>
                                    </>
                                )}

                                {state === 'error' && (
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <span className="flex size-14 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-500/15">
                                            <XCircle className="size-7 text-red-500" />
                                        </span>
                                        <p className="font-sans text-base font-bold text-zinc-900 dark:text-zinc-100">
                                            Batch not found
                                        </p>
                                        <p className="font-sans text-sm text-zinc-500 dark:text-zinc-400">
                                            No matching batch found in the
                                            system.
                                        </p>
                                        <Button
                                            onClick={scanAnother}
                                            size="lg"
                                            className="mt-2 w-full rounded-xl text-base"
                                        >
                                            <RotateCcw className="size-4" />
                                            Try Again
                                        </Button>
                                    </div>
                                )}

                                {state === 'result' && result && (
                                    <div className="flex max-h-full w-full flex-col gap-4 overflow-y-auto pb-2">
                                        {/* Section label */}
                                        <div className="flex items-center gap-3">
                                            <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                                {role === 'retail' &&
                                                (result.batch.status ===
                                                    'DELIVERED' ||
                                                    result.batch.status ===
                                                        'IN_CUSTODY')
                                                    ? 'Received From'
                                                    : 'Batch Details'}
                                            </span>
                                            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-100/15" />
                                        </div>

                                        <div className="rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800">
                                            <div className="flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="font-mono text-base font-bold text-zinc-900 dark:text-zinc-100">
                                                        {
                                                            result.batch
                                                                .reference_code
                                                        }
                                                    </p>
                                                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                                                        {result.batch.egg_grade}{' '}
                                                        ·{' '}
                                                        {
                                                            result.batch
                                                                .quantity_trays
                                                        }{' '}
                                                        trays ·{' '}
                                                        {formatDate(
                                                            result.batch
                                                                .laying_date,
                                                        )}
                                                    </p>
                                                </div>
                                                <BatchStatusBadge
                                                    status={result.batch.status}
                                                />
                                            </div>

                                            {transferMessage && (
                                                <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-3 dark:border-orange-800 dark:bg-orange-900/20">
                                                    <p className="text-sm leading-relaxed font-medium text-zinc-900 dark:text-zinc-100">
                                                        {transferMessage}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="mt-4">
                                                <TamperBadge
                                                    verified={
                                                        result.verification
                                                            .verified
                                                    }
                                                    ledgerHash={
                                                        result.verification
                                                            .ledger_hash
                                                    }
                                                    checking={checking}
                                                    onVerify={recheck}
                                                />
                                            </div>
                                        </div>

                                        {/* Origin farm */}
                                        <div className="flex items-center gap-3">
                                            <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                                Origin Farm
                                            </span>
                                            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-100/15" />
                                        </div>
                                        <FarmOriginCard
                                            farm={result.batch.farm}
                                            defaultExpanded
                                        />

                                        {result.custodyLogs.length > 0 && (
                                            <div className="rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800">
                                                <div className="mb-3 flex items-center gap-1.5">
                                                    <History className="size-4 text-zinc-400" />
                                                    <span className="font-cartoon text-xs font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                                        Custody History
                                                    </span>
                                                    <span className="ml-auto text-xs text-zinc-400">
                                                        {
                                                            result.custodyLogs
                                                                .length
                                                        }
                                                    </span>
                                                </div>
                                                <div className="max-h-44 overflow-y-auto rounded-xl border border-zinc-100 p-2 dark:border-zinc-100/10">
                                                    <CustodyTimeline
                                                        logs={
                                                            result.custodyLogs
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {canApprove && (
                                            <div className="flex flex-col gap-2.5 pt-1">
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        handleOpenChange(false)
                                                    }
                                                    size="lg"
                                                    className="w-full text-base"
                                                >
                                                    <CheckCircle2 className="size-5" />
                                                    Approved
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    onClick={() =>
                                                        handleOpenChange(false)
                                                    }
                                                    size="lg"
                                                    className="w-full text-base"
                                                >
                                                    Cancel
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    /* ══════════════════════════════════════════════════════════════
       DESKTOP — Original modal dialog
       ══════════════════════════════════════════════════════════════ */
    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="!flex max-h-[88vh] w-full flex-col gap-0 overflow-hidden rounded-2xl border border-zinc-300 bg-white p-0 shadow-none sm:max-w-2xl dark:border-zinc-100/30 dark:bg-zinc-800">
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
                                Scan a tray label to see the farm it came from
                                and confirm it's authentic.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="min-h-0 flex-1 overflow-y-auto border-t border-zinc-200 bg-dot-subtle px-6 py-5 dark:border-zinc-100/15">
                    {scanContent}
                </div>

                {/* Footer */}
                {footer}
            </DialogContent>
        </Dialog>
    );
}
