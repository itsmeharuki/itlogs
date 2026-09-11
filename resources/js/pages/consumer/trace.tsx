import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Building,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    Factory,
    History,
    Mail,
    MapPin,
    Phone,
    QrCode,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { BatchDetail } from '@/components/batch/batch-detail';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { Card, CardContent } from '@/components/ui/card';
import {
    SignatureNote,
    TamperBadge,
} from '@/components/verification/tamper-badge';
import { formatDate } from '@/lib/utils';
import type {
    CustodyLog,
    EggBatch,
    FarmProfile,
    Verification,
} from '@/types';

type Props = {
    batch: EggBatch;
    custodyLogs: CustodyLog[];
    verification: Verification;
};

/** Expandable origin-farm detail rows. Shown inside the custody history card. */
function FarmOriginRows({ farm }: { farm: FarmProfile }) {
    const [expanded, setExpanded] = useState(false);

    const business = farm.business_name?.trim();
    const title = business || farm.name || 'Registered Farm';

    const rows: { label: string; value?: string | null; href?: string }[] = [];
    if (business && business !== farm.name) {
        rows.push({ label: 'Farm / Business', value: business });
    }
    if (farm.name) {
        rows.push({ label: 'Owner', value: farm.name });
    }
    if (farm.barangay) {
        rows.push({ label: 'Barangay', value: farm.barangay });
    }
    if (farm.city) {
        rows.push({ label: 'City / Municipality', value: farm.city });
    }
    if (farm.province) {
        rows.push({ label: 'Province', value: farm.province });
    }
    if (farm.region) {
        rows.push({ label: 'Region', value: farm.region });
    }
    if (farm.mobile) {
        rows.push({ label: 'Mobile', value: farm.mobile, href: `tel:${farm.mobile}` });
    }
    if (farm.business_email) {
        rows.push({ label: 'Email', value: farm.business_email, href: `mailto:${farm.business_email}` });
    }

    return (
        <div className="rounded-xl border-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-800">
            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-400/10 sm:p-3.5"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-yellow-400 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25">
                    <Factory className="size-4.5 stroke-[2.5] sm:size-5" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-pixel text-[10px] leading-none tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                        Origin Farm
                    </span>
                    <span className="mt-0.5 block min-w-0 break-words font-cartoon text-sm leading-snug font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                        {title}
                    </span>
                </span>
                <ChevronDown
                    className={`size-4 shrink-0 stroke-[2.5] text-zinc-900/50 transition-transform duration-200 dark:text-zinc-100/50 ${expanded ? 'rotate-180' : ''}`}
                />
            </button>

            {expanded && (
                <dl className="divide-y divide-dashed divide-zinc-900/15 border-t-2 border-dashed border-zinc-900/15 px-3.5 sm:px-4 dark:divide-zinc-100/15 dark:border-zinc-100/15">
                    {rows.map(({ label, value, href }, index) => {
                        const Icon =
                            label === 'Mobile'
                                ? Phone
                                : label === 'Email'
                                  ? Mail
                                  : label === 'Owner'
                                    ? Factory
                                    : MapPin;

                        const content = (
                            <span className="min-w-0 flex-1 font-sans text-sm leading-snug font-semibold text-zinc-900 break-words dark:text-zinc-100">
                                {value}
                            </span>
                        );

                        return (
                            <div
                                key={`${label}-${index}`}
                                className="flex items-start gap-3 py-2.5"
                            >
                                <span className="flex shrink-0 items-center gap-1.5 pt-0.5">
                                    <Icon className="size-3.5 shrink-0 text-orange-500" />
                                    <dt className="font-cartoon text-[10px] leading-tight font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                        {label}
                                    </dt>
                                </span>
                                {href ? (
                                    <a
                                        href={href}
                                        className="min-w-0 flex-1 font-sans text-sm leading-snug font-semibold text-zinc-900 break-words transition-colors hover:text-orange-600 dark:text-zinc-100 dark:hover:text-yellow-400"
                                    >
                                        {value}
                                    </a>
                                ) : (
                                    content
                                )}
                            </div>
                        );
                    })}
                </dl>
            )}
        </div>
    );
}

/** Compact expandable card — custody history OR batch details. */
function ExpandableSection({
    icon: Icon,
    iconBg,
    title,
    subtitle,
    count,
    expanded,
    onToggle,
    children,
}: {
    icon: React.ElementType;
    iconBg: string;
    title: string;
    subtitle?: string;
    count?: string;
    expanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}) {
    return (
        <Card>
            <button
                type="button"
                onClick={onToggle}
                className="flex w-full items-center gap-3 p-3.5 text-left sm:p-4"
                aria-expanded={expanded}
            >
                <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25 ${iconBg}`}
                >
                    <Icon className="size-4.5 stroke-[2.5] sm:size-5" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                        {title}
                    </span>
                    {subtitle && (
                        <span className="block font-sans text-xs leading-snug font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            {subtitle}
                        </span>
                    )}
                </span>
                {count && (
                    <span className="shrink-0 rounded-lg border-2 border-zinc-900 bg-brand-white px-2 py-0.5 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800">
                        {count}
                    </span>
                )}
                <ChevronDown
                    className={`size-5 shrink-0 stroke-[2.5] text-zinc-900/50 transition-transform duration-200 dark:text-zinc-100/50 ${expanded ? 'rotate-180' : ''}`}
                />
            </button>

            {expanded && (
                <CardContent className="border-t-2 border-dashed border-zinc-900/15 p-4 sm:p-5 dark:border-zinc-100/15">
                    {children}
                </CardContent>
            )}
        </Card>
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
    const [historyOpen, setHistoryOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);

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

            <div className="flex flex-col gap-4 sm:gap-6">
                {/* ── Compact header ── */}
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0">
                        <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-2.5 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                            VERIFICATION RESULT
                        </span>
                        <h1 className="mt-2 font-cartoon text-2xl font-bold tracking-wide text-zinc-900 uppercase sm:text-4xl dark:text-zinc-100">
                            Batch {batch.reference_code}
                        </h1>
                        <p className="mt-1 font-sans text-sm leading-snug font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            A live check of this tray against its official
                            record.
                        </p>
                    </div>
                    {isRecalled && (
                        <span className="inline-flex animate-pulse items-center gap-2 rounded-xl border-2 border-zinc-900 bg-orange-500 px-3 py-2 font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-sm">
                            <AlertTriangle className="size-5 stroke-[2.5]" />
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

                {/* ── Custody History — compact expandable card ── */}
                <ExpandableSection
                    icon={History}
                    iconBg="bg-orange-500 text-zinc-900"
                    title="Custody History"
                    subtitle="Where it came from and who received it"
                    count={`${custodyLogs.length} ${custodyLogs.length === 1 ? 'event' : 'events'}`}
                    expanded={historyOpen}
                    onToggle={() => setHistoryOpen((v) => !v)}
                >
                    <div className="flex flex-col gap-4">
                        {batch.farm && (
                            <FarmOriginRows farm={batch.farm} />
                        )}
                        <CustodyTimeline
                            logs={custodyLogs}
                            harvestDate={batch.laying_date}
                        />
                    </div>
                </ExpandableSection>

                {/* ── Batch Details — compact expandable card ── */}
                <ExpandableSection
                    icon={QrCode}
                    iconBg="bg-brand-white text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                    title="Batch Details"
                    subtitle={`Status: ${batch.status.replace('_', ' ')}`}
                    expanded={detailsOpen}
                    onToggle={() => setDetailsOpen((v) => !v)}
                >
                    <div className="grid gap-4 lg:grid-cols-2">
                        <div className="rounded-xl border-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-800">
                            <BatchDetail batch={batch} />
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
                                            : verification.ledger_hash === null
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
                                        Expires {formatDate(batch.expiry_date)}{' '}
                                        · {batch.days_remaining} days remaining
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border-2 border-zinc-900 bg-brand-white p-3 dark:border-zinc-100/25 dark:bg-zinc-800">
                                <p className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                    How It's Kept Safe
                                </p>
                                <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                    The moment a farm registers a batch, its
                                    details are permanently sealed in a secure
                                    digital record that nobody can rewrite.
                                    Each time the batch changes hands, that step
                                    is added too. Scanning this tray simply
                                    re-checks that nothing has been changed
                                    along the way.
                                </p>
                            </div>
                        </div>
                    </div>
                </ExpandableSection>
            </div>
        </>
    );
}
