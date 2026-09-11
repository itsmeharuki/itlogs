import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarDays,
    CheckCircle2,
    QrCode,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch/batch-detail';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    SignatureNote,
    TamperBadge,
} from '@/components/verification/tamper-badge';
import { formatDate } from '@/lib/utils';
import type { CustodyLog, EggBatch, Verification } from '@/types';

type Props = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

export default function ConsumerTrace({
    batch,
    custodyLogs,
    verification: initialVerification,
}: Props) {
    const [verification, setVerification] =
        useState<Verification>(initialVerification);
    const [checking, setChecking] = useState(false);

    const isRecalled = batch.status === 'RECALLED';

    /** Re-run the live check from the server on user request. */
    const recheck = async () => {
        setChecking(true);

        try {
            const response = await fetch(`/trace/${batch.id}/inspect`, {
                headers: { Accept: 'application/json' },
            });

            if (response.ok) {
                const data: {
                    verification: Verification;
                } = await response.json();
                setVerification(data.verification);
            }
        } catch {
            // Keep the previous verdict if the re-check fails.
        } finally {
            setChecking(false);
        }
    };

    return (
        <>
            <Head title={`Trace ${batch.reference_code}`} />

            <div className="flex flex-col gap-6">
                <div>
                    <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        VERIFICATION RESULT
                    </span>
                    <h1 className="mt-3 font-cartoon text-3xl font-bold tracking-wide text-zinc-900 uppercase sm:text-4xl dark:text-zinc-100">
                        Batch {batch.reference_code}
                    </h1>
                    <p className="mt-2 max-w-2xl font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        A live check of this tray against its official record.
                    </p>
                </div>

                {isRecalled && (
                    <div className="flex animate-pulse items-center justify-center gap-3 rounded-2xl border-2 border-zinc-900 bg-brand-white p-5 font-cartoon text-xl font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-xl dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <AlertTriangle className="size-8 stroke-[2.5] text-orange-500" />
                        Recalled Batch - Do Not Consume
                    </div>
                )}

                <TamperBadge
                    verified={verification.verified}
                    ledgerHash={verification.ledger_hash}
                    checking={checking}
                    onVerify={recheck}
                />

                <SignatureNote valid={verification.signature_valid} />

                <Card className="border-4 shadow-cartoon-xl">
                    <CardHeader className="bg-orange-500">
                        <CardTitle>Custody History</CardTitle>
                        <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                            {custodyLogs.length} EVENTS
                        </span>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4 font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Follow what happened to this batch from its origin
                            farm through every custody transfer.
                        </p>
                        <CustodyTimeline
                            logs={custodyLogs}
                            harvestDate={batch.laying_date}
                            originFarm={batch.farm}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <QrCode className="size-5 stroke-[2.5]" />
                            Batch Details
                        </CardTitle>
                        <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                            STATUS: {batch.status.replace('_', ' ')}
                        </span>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 lg:grid-cols-2">
                            <div className="flex flex-col gap-4">
                                <div className="rounded-xl border-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <BatchDetail batch={batch} />
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <div
                                    className={`flex items-start gap-3 rounded-xl border-2 border-zinc-900 p-3 dark:border-zinc-100/25 ${
                                        verification.verified
                                            ? 'bg-yellow-100 dark:bg-yellow-400/15'
                                            : 'bg-orange-50 dark:bg-orange-500/10'
                                    }`}
                                >
                                    {verification.verified ? (
                                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 stroke-[2.5] text-yellow-600 dark:text-yellow-400" />
                                    ) : (
                                        <ShieldCheck className="mt-0.5 size-5 shrink-0 stroke-[2.5] text-orange-500" />
                                    )}
                                    <div>
                                        <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                            What this means
                                        </p>
                                        <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                            {verification.verified
                                                ? "The details on this tray match the farm's original sealed record. Every step of its journey is safely locked in and cannot be altered."
                                                : verification.ledger_hash ===
                                                    null
                                                  ? 'This batch was created but its permanent seal is still being prepared. Please check back in a moment.'
                                                  : 'The details on this tray no longer match the sealed record. The batch may have been tampered with — treat it with caution.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-brand-white p-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <CalendarDays className="size-4 shrink-0 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                                    <div>
                                        <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                            Shelf Life
                                        </p>
                                        <p className="font-pixel text-base tracking-wide text-zinc-900 dark:text-zinc-100">
                                            Expires{' '}
                                            {formatDate(batch.expiry_date)} ·{' '}
                                            {batch.days_remaining} days
                                            remaining
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl border-2 border-zinc-900 bg-brand-white p-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                        How It's Kept Safe
                                    </p>
                                    <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                        The moment a farm registers a batch, its
                                        details are permanently sealed in a
                                        secure digital record that nobody can
                                        rewrite. Each time the batch changes
                                        hands, that step is added too. Scanning
                                        this tray simply re-checks that nothing
                                        has been changed along the way.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
