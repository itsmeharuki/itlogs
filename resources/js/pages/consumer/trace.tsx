import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarDays,
    CheckCircle2,
    Egg,
    Factory,
    History,
    ShieldCheck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import {
    SignatureNote,
    TamperBadge,
} from '@/components/verification/tamper-badge';
import { cn, formatDate } from '@/lib/utils';
import type { CustodyLog, EggBatch, Verification } from '@/types';

type Props = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

/** One labeled fact in the batch facts grid. Empty values are not rendered. */
function Fact({ label, value }: { label: string; value?: ReactNode }) {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    return (
        <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-cartoon text-[10px] leading-none font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                {label}
            </span>
            <span className="min-w-0 break-words font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:text-zinc-100">
                {value}
            </span>
        </div>
    );
}

/** Compact stat tile for the batch summary. */
function Stat({
    label,
    value,
    accent = false,
}: {
    label: string;
    value: string;
    accent?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col gap-0.5 rounded-xl border-2 border-zinc-900 p-2.5 dark:border-zinc-100/25',
                accent
                    ? 'bg-yellow-400'
                    : 'bg-brand-white dark:bg-zinc-800',
            )}
        >
            <span className="font-cartoon text-[10px] leading-none font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                {label}
            </span>
            <span className="min-w-0 break-words font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:text-zinc-100">
                {value}
            </span>
        </div>
    );
}

export default function ConsumerTrace({
    batch,
    custodyLogs,
    verification: initialVerification,
}: Props) {
    const [verification, setVerification] =
        useState<Verification>(initialVerification);
    const [checking, setChecking] = useState(false);

    const isRecalled = batch.status === 'RECALLED';
    const farm = batch.farm;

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

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
                {/* ═══ 1. VERDICT HERO — the scan answer, front and center ═══ */}
                <div className="flex flex-col items-center gap-2 text-center">
                    <span className="inline-flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-yellow-400 px-2.5 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        <Egg className="size-4 stroke-[2.5]" />
                        BATCH {batch.reference_code}
                    </span>
                    {isRecalled && (
                        <span className="inline-flex animate-pulse items-center gap-2 rounded-xl border-2 border-zinc-900 bg-orange-500 px-3 py-1.5 font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-sm">
                            <AlertTriangle className="size-4 stroke-[2.5]" />
                            Recalled — Do Not Consume
                        </span>
                    )}
                </div>

                <TamperBadge
                    verified={verification.verified}
                    ledgerHash={verification.ledger_hash}
                    checking={checking}
                    onVerify={recheck}
                />

                <SignatureNote valid={verification.signature_valid} />

                {/* ═══ 2. THE JOURNEY — origin + every receiver, one timeline ═══ */}
                <section className="rounded-2xl border-4 border-zinc-900 bg-brand-white shadow-cartoon-xl dark:border-zinc-100/25 dark:bg-zinc-800">
                    {/* Header */}
                    <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-orange-500 p-4 sm:p-5 dark:border-zinc-100/25">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25 dark:bg-zinc-800">
                            <History className="size-4.5 stroke-[2.5] sm:size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <h2 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase sm:text-lg dark:text-zinc-100">
                                Batch Journey
                            </h2>
                            <p className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                {custodyLogs.length}{' '}
                                {custodyLogs.length === 1
                                    ? 'STOP'
                                    : 'STOPS'}{' '}
                                FROM THE FARM
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 p-4 sm:p-5">
                        {/* Origin farm — the starting point of the journey */}
                        <div className="rounded-xl border-2 border-zinc-900 bg-yellow-400/40 p-3 sm:p-3.5 dark:border-zinc-100/25 dark:bg-yellow-400/10">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-yellow-400 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25">
                                    <Factory className="size-4.5 stroke-[2.5] sm:size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                        WHERE IT BEGAN
                                    </p>
                                    <p className="mt-1 min-w-0 break-words font-cartoon text-sm leading-snug font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                        {farm?.business_name?.trim() ||
                                            farm?.name ||
                                            'Origin Farm'}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                                <Fact
                                    label="Owner"
                                    value={farm?.name}
                                />
                                <Fact
                                    label="Location"
                                    value={
                                        [
                                            farm?.city,
                                            farm?.province,
                                        ]
                                            .filter(Boolean)
                                            .join(', ') || null
                                    }
                                />
                                <Fact
                                    label="Harvested"
                                    value={formatDate(
                                        batch.laying_date,
                                    ).toUpperCase()}
                                />
                                <Fact
                                    label="Region"
                                    value={farm?.region}
                                />
                            </div>
                        </div>

                        {/* Custody chain — every stop with received-by emphasis */}
                        <CustodyTimeline
                            logs={custodyLogs}
                            harvestDate={batch.laying_date}
                        />

                        {/* What this means — plain-language security note */}
                        <div
                            className={cn(
                                'flex items-start gap-3 rounded-xl border-2 border-zinc-900 p-3 dark:border-zinc-100/25',
                                verification.verified
                                    ? 'bg-yellow-100 dark:bg-yellow-400/15'
                                    : 'bg-orange-50 dark:bg-orange-500/10',
                            )}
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
                                    Every step above was recorded the moment it
                                    happened and sealed permanently — nobody
                                    can rewrite this history.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══ 3. THE BATCH — what's inside the tray ═══ */}
                <section className="rounded-2xl border-4 border-zinc-900 bg-brand-white shadow-cartoon-xl dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-yellow-400 p-4 sm:p-5 dark:border-zinc-100/25">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25 dark:bg-zinc-800">
                            <Egg className="size-4.5 stroke-[2.5] sm:size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <h2 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase sm:text-lg dark:text-zinc-100">
                                About The Eggs
                            </h2>
                            <p className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                GRADE {batch.egg_grade} ·{' '}
                                {batch.status.replace('_', ' ').toUpperCase()}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 p-4 sm:p-5">
                        {/* The three numbers a buyer cares about */}
                        <div className="grid grid-cols-3 gap-2">
                            <Stat
                                label="Trays"
                                value={String(batch.quantity_trays)}
                                accent
                            />
                            <Stat
                                label="Eggs"
                                value={batch.total_egg_count.toLocaleString()}
                            />
                            <Stat
                                label="Days Fresh"
                                value={`${batch.days_remaining ?? 0}`}
                            />
                        </div>

                        {/* Full spec grid */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border-2 border-zinc-900 p-3 sm:grid-cols-3 sm:p-4 dark:border-zinc-100/25">
                            <Fact
                                label="Batch Code"
                                value={batch.reference_code}
                            />
                            <Fact label="Egg Grade" value={batch.egg_grade} />
                            <Fact
                                label="Shell Quality"
                                value={batch.shell_quality.replace(
                                    'GRADE_',
                                    'Grade ',
                                )}
                            />
                            <Fact label="Flock" value={batch.flock_id} />
                            <Fact
                                label="Coop / Shed"
                                value={batch.coop_number}
                            />
                            <Fact
                                label="Hen Age"
                                value={`${batch.hen_age_weeks} weeks`}
                            />
                            <Fact
                                label="Health Cert"
                                value={batch.health_cert_no}
                            />
                            <Fact
                                label="Harvest Date"
                                value={formatDate(batch.laying_date)}
                            />
                            <Fact
                                label="Harvest Time"
                                value={batch.laying_time_batch}
                            />
                            <Fact
                                label="Expires"
                                value={formatDate(batch.expiry_date)}
                            />
                            <Fact
                                label="Shelf Life"
                                value={`${batch.shelf_life_days} days`}
                            />
                        </div>

                        {/* Plain-language trust note */}
                        <div className="rounded-xl border-2 border-zinc-900 bg-brand-white p-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                            <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                How It's Kept Safe
                            </p>
                            <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                The moment a farm registers a batch, its
                                details are permanently sealed in a secure
                                digital record that nobody can rewrite. Each
                                time the batch changes hands, that step is
                                added too. Scanning this tray simply re-checks
                                that nothing has been changed along the way.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
