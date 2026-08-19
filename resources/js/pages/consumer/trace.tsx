import { Head } from '@inertiajs/react';
import { AlertTriangle, CalendarDays, Fingerprint, QrCode } from 'lucide-react';
import { BatchDetail } from '@/components/batch-detail';
import { CustodyTimeline } from '@/components/custody-timeline';
import { SignatureNote, TamperBadge } from '@/components/tamper-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    verification,
}: Props) {
    const isRecalled = batch.status === 'RECALLED';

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
                />

                <SignatureNote valid={verification.signature_valid} />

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
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-xl border-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-800">
                                <BatchDetail batch={batch} />
                            </div>

                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-yellow-100 p-3 dark:border-zinc-100/25 dark:bg-yellow-400/15">
                                    <Fingerprint className="size-4 shrink-0 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                                    <div className="min-w-0">
                                        <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                            Digital Fingerprint
                                        </p>
                                        <p className="truncate font-pixel text-base tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {verification.live_hash}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-brand-white p-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                                    <Fingerprint className="size-4 shrink-0 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                                    <div className="min-w-0">
                                        <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                            Sealed Record
                                        </p>
                                        <p className="truncate font-pixel text-base tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {verification.ledger_hash ??
                                                'NONE - NOT ANCHORED'}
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
                                        How It's Checked
                                    </p>
                                    <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                        Every batch is sealed with a unique
                                        digital code. If the record is changed
                                        or tampered with at any point, the code
                                        no longer matches - and we flag it right
                                        away.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Handling History</CardTitle>
                        <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                            {custodyLogs.length} EVENTS
                        </span>
                    </CardHeader>
                    <CardContent>
                        <CustodyTimeline logs={custodyLogs} />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
