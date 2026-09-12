import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Egg,
    History,
    ShieldCheck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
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
    if (value === null || value === undefined || value === '') return null;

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

/** Animated stat tile — bounces in on scroll. */
function Stat({
    label,
    value,
    accent = false,
    delay = 0,
}: {
    label: string;
    value: string;
    accent?: boolean;
    delay?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={cn(
                'flex min-w-0 flex-col gap-0.5 rounded-xl border-2 border-zinc-900 p-3 transition-all duration-500 ease-out dark:border-zinc-100/25 sm:p-3.5',
                accent
                    ? 'bg-gradient-to-br from-yellow-400 to-amber-400 shadow-cartoon-sm'
                    : 'bg-brand-white shadow-cartoon-sm dark:bg-zinc-800',
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-2 opacity-0',
            )}
            style={{ transitionDelay: `${delay}ms` }}
        >
            <span className="font-cartoon text-[10px] leading-none font-bold tracking-widest text-zinc-900/60 uppercase dark:text-zinc-100/60">
                {label}
            </span>
            <span className="min-w-0 break-words font-pixel text-lg leading-relaxed tracking-wide text-zinc-900 sm:text-xl dark:text-zinc-100">
                {value}
            </span>
        </div>
    );
}

/** Fade-in section wrapper. */
function FadeSection({
    children,
    delay = 0,
    className,
}: {
    children: React.ReactNode;
    delay?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={cn(
                'transition-all duration-600 ease-out',
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-4 opacity-0',
                className,
            )}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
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

    const recheck = async () => {
        setChecking(true);
        try {
            const response = await fetch(`/trace/${batch.id}/inspect`, {
                headers: { Accept: 'application/json' },
            });
            if (response.ok) {
                const data: { verification: Verification } =
                    await response.json();
                setVerification(data.verification);
            }
        } catch {
            // Keep previous verdict
        } finally {
            setChecking(false);
        }
    };

    return (
        <>
            <Head title={`Trace ${batch.reference_code}`} />

            <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 sm:gap-5">
                {/* ═══ 1. VERDICT HERO ═══ */}
                <FadeSection className="flex flex-col items-center gap-2 text-center">
                    <span className="inline-flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-gradient-to-r from-yellow-400 to-amber-400 px-3 py-1.5 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 sm:text-base">
                        <Egg className="size-4 stroke-[2.5] sm:size-5" />
                        BATCH {batch.reference_code}
                    </span>
                    {isRecalled && (
                        <span className="inline-flex animate-pulse items-center gap-2 rounded-xl border-2 border-zinc-900 bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1.5 font-cartoon text-xs font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-sm dark:border-zinc-100/25 sm:text-sm">
                            <AlertTriangle className="size-3.5 stroke-[2.5] sm:size-4" />
                            Recalled — Do Not Consume
                        </span>
                    )}
                </FadeSection>

                {/* ═══ 2. VERIFICATION BADGE ═══ */}
                <FadeSection delay={60}>
                    <TamperBadge
                        verified={verification.verified}
                        ledgerHash={verification.ledger_hash}
                        checking={checking}
                        onVerify={recheck}
                    />
                </FadeSection>

                <FadeSection delay={100}>
                    <SignatureNote valid={verification.signature_valid} />
                </FadeSection>

                {/* ═══ 3. BATCH JOURNEY ═══ */}
                <FadeSection delay={140}>
                    <section className="overflow-hidden rounded-2xl border-4 border-zinc-900 bg-brand-white shadow-cartoon-xl dark:border-zinc-100/25 dark:bg-zinc-800">
                        {/* Gradient header */}
                        <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 p-3.5 sm:p-4 dark:border-zinc-100/25">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm sm:size-10 dark:border-zinc-100/25 dark:bg-zinc-800">
                                <History className="size-4 stroke-[2.5] sm:size-4.5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                    Batch Journey
                                </h2>
                                <p className="font-pixel text-xs tracking-wide text-zinc-900/60 sm:text-sm dark:text-zinc-100/60">
                                    {custodyLogs.length}{' '}
                                    {custodyLogs.length === 1
                                        ? 'STOP'
                                        : 'STOPS'}{' '}
                                    FROM THE FARM
                                </p>
                            </div>
                            {/* Step count badge */}
                            <span className="flex size-8 items-center justify-center rounded-full border-2 border-zinc-900 bg-brand-white font-pixel text-sm font-bold text-zinc-900 shadow-cartoon-sm sm:size-9 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                                {custodyLogs.length}
                            </span>
                        </div>

                        <div className="flex flex-col gap-2 p-3 sm:gap-3 sm:p-4">
                            <CustodyTimeline
                                logs={custodyLogs}
                                harvestDate={batch.laying_date}
                                originFarm={batch.farm}
                            />
                        </div>
                    </section>
                </FadeSection>

                {/* ═══ 4. ABOUT THE EGGS ═══ */}
                <FadeSection delay={200}>
                    <section className="overflow-hidden rounded-2xl border-4 border-zinc-900 bg-brand-white shadow-cartoon-xl dark:border-zinc-100/25 dark:bg-zinc-800">
                        {/* Gradient header */}
                        <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 p-3.5 sm:p-4 dark:border-zinc-100/25">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm sm:size-10 dark:border-zinc-100/25 dark:bg-zinc-800">
                                <Egg className="size-4 stroke-[2.5] sm:size-4.5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                    About The Eggs
                                </h2>
                                <p className="font-pixel text-xs tracking-wide text-zinc-900/60 sm:text-sm dark:text-zinc-100/60">
                                    GRADE {batch.egg_grade} ·{' '}
                                    {batch.status
                                        .replace('_', ' ')
                                        .toUpperCase()}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-4">
                            {/* Key stat tiles — the numbers buyers care about */}
                            <div className="grid grid-cols-3 gap-2">
                                <Stat
                                    label="Trays"
                                    value={String(batch.quantity_trays)}
                                    accent
                                    delay={0}
                                />
                                <Stat
                                    label="Eggs"
                                    value={batch.total_egg_count.toLocaleString()}
                                    delay={60}
                                />
                                <Stat
                                    label="Days Fresh"
                                    value={`${batch.days_remaining ?? 0}`}
                                    delay={120}
                                />
                            </div>

                            {/* Full spec grid */}
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-xl border-2 border-zinc-900 p-3 sm:grid-cols-3 sm:gap-y-3 sm:p-3.5 dark:border-zinc-100/25">
                                <Fact
                                    label="Batch Code"
                                    value={batch.reference_code}
                                />
                                <Fact
                                    label="Egg Grade"
                                    value={batch.egg_grade}
                                />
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

                            {/* Trust note */}
                            <div className="flex items-start gap-2.5 rounded-xl border-2 border-zinc-900/15 bg-yellow-50/50 p-3 dark:border-zinc-100/15 dark:bg-yellow-400/5">
                                <ShieldCheck className="mt-0.5 size-4 shrink-0 stroke-[2.5] text-yellow-600 dark:text-yellow-400" />
                                <div>
                                    <p className="font-cartoon text-[10px] font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                        How It's Kept Safe
                                    </p>
                                    <p className="mt-0.5 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                        Every batch detail is permanently sealed
                                        on a secure digital record. Each custody
                                        step is added too. Scanning re-checks
                                        that nothing has been changed.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </FadeSection>
            </div>
        </>
    );
}
