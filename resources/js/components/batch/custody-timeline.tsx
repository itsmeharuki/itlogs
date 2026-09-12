import {
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    Factory,
    RotateCcw,
    ShieldCheck,
    ThermometerSun,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { CustodyLog, FarmProfile } from '@/types';

type CustodyHandler = NonNullable<CustodyLog['to_user']>;

/** "DISTRIBUTOR" -> "Distributor" for natural-language titles. */
function capRole(role?: string | null): string | null {
    if (!role) return null;
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** Role chip — small coloured tag. */
function RoleChip({ role }: { role?: string | null }) {
    if (!role) return null;

    return (
        <span className="inline-flex shrink-0 items-center rounded-md border-2 border-zinc-900 bg-yellow-400 px-1.5 py-0.5 font-pixel text-[10px] leading-none font-bold tracking-widest text-zinc-900 dark:border-zinc-100/25 dark:text-zinc-100">
            {role.toUpperCase()}
        </span>
    );
}

/** Best display name for a handler. */
function displayName(handler: CustodyHandler | null): string {
    if (!handler) return 'System';
    return handler.business_name ?? handler.name;
}

/** One labeled row. Empty values not rendered. */
function DetailRow({ label, value }: { label: string; value?: ReactNode }) {
    if (value === null || value === undefined || value === '') return null;

    return (
        <div className="flex min-w-0 flex-col gap-1">
            <span className="font-cartoon text-[10px] leading-none font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                {label}
            </span>
            <span className="min-w-0 break-words font-sans text-sm leading-snug font-semibold text-zinc-900 dark:text-zinc-100">
                {value}
            </span>
        </div>
    );
}

/**
 * Full-width profile block for one party. Merges farm profile on origin stop
 * so there is exactly ONE source block — no duplication.
 */
function PartyBlock({
    heading,
    handler,
    tone,
    farmProfile,
}: {
    heading: string;
    handler: CustodyHandler | null;
    tone: 'from' | 'to';
    farmProfile?: FarmProfile | null;
}) {
    if (!handler) return null;

    return (
        <div
            className={cn(
                'rounded-xl border-2 p-3 sm:p-3.5',
                tone === 'to'
                    ? 'border-orange-300 bg-orange-50 dark:border-orange-500/30 dark:bg-orange-500/10'
                    : 'border-zinc-200 bg-brand-white dark:border-zinc-100/15 dark:bg-zinc-800/60',
            )}
        >
            <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                    {heading}
                </span>
                <RoleChip role={handler.role} />
            </div>
            <p className="mt-1.5 min-w-0 break-words font-cartoon text-sm leading-snug font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                {displayName(handler)}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                <DetailRow
                    label="Business"
                    value={
                        farmProfile?.business_name?.trim() ||
                        handler.business_name
                    }
                />
                <DetailRow label="Contact" value={handler.name} />
                <DetailRow
                    label="Barangay"
                    value={farmProfile?.barangay ?? handler.barangay}
                />
                {farmProfile ? (
                    <>
                        <DetailRow
                            label="City / Municipality"
                            value={farmProfile.city}
                        />
                        <DetailRow
                            label="Province"
                            value={farmProfile.province}
                        />
                    </>
                ) : (
                    <DetailRow
                        label="Location"
                        value={handler.location}
                    />
                )}
                <DetailRow
                    label="Region"
                    value={farmProfile?.region ?? handler.region}
                />
            </div>
        </div>
    );
}

/** Metric chip inside the transaction block. */
function MetricChip({
    icon: Icon,
    children,
    tone = 'neutral',
}: {
    icon?: LucideIcon;
    children: React.ReactNode;
    tone?: 'neutral' | 'warn';
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-md border-2 border-zinc-900 px-2 py-0.5 font-pixel text-xs tracking-wide text-zinc-900 sm:text-sm dark:border-zinc-100/25 dark:text-zinc-100',
                tone === 'warn'
                    ? 'bg-orange-500'
                    : 'bg-yellow-100 dark:bg-yellow-400/20',
            )}
        >
            {Icon && <Icon className="size-3 stroke-[2.5]" />}
            {children}
        </span>
    );
}

/** Fade-in on scroll wrapper. */
function FadeIn({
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
            { threshold: 0.15 },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={cn(
                'transition-all duration-500 ease-out',
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-3 opacity-0',
                className,
            )}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}

/** One stop on the journey: numbered node + expandable detail panel. */
function TimelineStop({
    log,
    isLast,
    index,
    hideTitle = false,
    harvestDate,
    originFarm,
}: {
    log: CustodyLog;
    isLast: boolean;
    index: number;
    hideTitle?: boolean;
    harvestDate?: string | null;
    originFarm?: FarmProfile | null;
}) {
    const [expanded, setExpanded] = useState(false);

    const isOrigin = log.action === 'MINTED';
    const source = log.from_user ?? log.to_user;
    const receiver = log.to_user;
    const stepNumber = index + 1;

    const meta = {
        MINTED: {
            icon: Factory as LucideIcon,
            gradient: 'from-yellow-400 to-amber-500',
            ring: 'ring-yellow-400/30',
        },
        ACCEPTED: {
            icon: CheckCircle2 as LucideIcon,
            gradient: 'from-orange-400 to-orange-600',
            ring: 'ring-orange-400/30',
        },
        REJECTED: {
            icon: AlertTriangle as LucideIcon,
            gradient: 'from-zinc-300 to-zinc-400',
            ring: 'ring-zinc-300/30',
        },
        RECALLED: {
            icon: RotateCcw as LucideIcon,
            gradient: 'from-orange-500 to-red-500',
            ring: 'ring-orange-500/30',
        },
    }[log.action];

    // Role-visible title
    let title: string;
    if (isOrigin) {
        title = 'Harvested at Farm';
    } else if (log.action === 'ACCEPTED') {
        const role = capRole(receiver?.role);
        title = role ? `Received by ${role}` : 'Custody Transfer';
    } else if (log.action === 'REJECTED') {
        const role = capRole(receiver?.role);
        title = role ? `Rejected by ${role}` : 'Transfer Rejected';
    } else {
        title = 'Batch Recalled';
    }

    const sourceHeading = isOrigin
        ? 'Produced by'
        : log.action === 'ACCEPTED'
          ? 'Sent by'
          : 'Held by';

    return (
        <li className="relative flex gap-3 last:pb-0 sm:gap-4">
            <FadeIn delay={index * 80} className="contents">
                {/* ── Timeline rail ── */}
                <div className="flex flex-col items-center pt-0.5">
                    {/* Numbered node */}
                    <span
                        className={cn(
                            'relative flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-zinc-900 bg-gradient-to-br font-pixel text-sm font-bold text-zinc-900 shadow-cartoon-sm sm:size-11 sm:text-base dark:border-zinc-100/25',
                            meta.gradient,
                        )}
                    >
                        {stepNumber}
                    </span>
                    {/* Connector line */}
                    {!isLast && (
                        <div className="relative mt-1 flex w-0 flex-1 justify-center">
                            <span
                                aria-hidden
                                className="min-h-6 w-0.5 bg-gradient-to-b from-zinc-900/30 to-zinc-900/10 dark:from-zinc-100/30 dark:to-zinc-100/10"
                            />
                        </div>
                    )}
                </div>

                {/* ── Content ── */}
                <div className="min-w-0 flex-1 pb-4 last:pb-0">
                    {/* Title + date */}
                    {!hideTitle && (
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h4 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                {title}
                            </h4>
                            <span className="font-pixel text-xs tracking-wide text-zinc-900/50 sm:text-sm dark:text-zinc-100/50">
                                {formatDateTime(log.created_at)}
                            </span>
                        </div>
                    )}

                    {/* Compact flow line: source ➜ receiver */}
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-sans text-sm leading-snug font-semibold text-zinc-900/80 dark:text-zinc-100/80">
                        {isOrigin ? (
                            <>
                                <RoleChip role={source?.role} />
                                <span className="min-w-0 break-words">
                                    {displayName(source)}
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="min-w-0 break-words">
                                    {displayName(source)}
                                </span>
                                <ArrowRight className="size-3.5 shrink-0 stroke-[2.5] text-orange-500" />
                                <span className="min-w-0 break-words font-bold text-zinc-900 dark:text-zinc-100">
                                    {displayName(receiver)}
                                </span>
                                <RoleChip role={receiver?.role} />
                            </>
                        )}
                    </p>

                    {/* Harvest date — origin stop only */}
                    {isOrigin && harvestDate && (
                        <p className="mt-1.5 flex items-center gap-1.5 font-pixel text-xs tracking-wide text-zinc-900/60 sm:text-sm dark:text-zinc-100/60">
                            <CalendarDays className="size-3 shrink-0 stroke-[2.5]" />
                            HARVESTED ON {formatDate(harvestDate).toUpperCase()}
                        </p>
                    )}

                    {/* Rejection / recall reason */}
                    {(log.action === 'RECALLED' || log.action === 'REJECTED') &&
                        log.rejection_reason && (
                            <p className="mt-1.5 rounded-lg border-2 border-orange-300 bg-orange-50 p-2 font-pixel text-xs tracking-wide text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400 sm:text-sm">
                                {log.action === 'REJECTED' ? 'REASON: ' : ''}
                                {log.rejection_reason.toUpperCase()}
                            </p>
                        )}

                    {/* ── View Details toggle ── */}
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        className="mt-2.5 inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-brand-white px-2.5 py-1 font-pixel text-[11px] leading-none tracking-wide text-zinc-900 shadow-cartoon-sm transition-all hover:-translate-y-0.5 hover:bg-yellow-50 active:translate-y-0 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                        aria-expanded={expanded}
                    >
                        {expanded ? 'HIDE DETAILS' : 'VIEW DETAILS'}
                        <ChevronDown
                            className={cn(
                                'size-3 stroke-[2.5] transition-transform duration-200',
                                expanded && 'rotate-180',
                            )}
                        />
                    </button>

                    {/* ── Expanded detail panel ── */}
                    {expanded && (
                        <div className="mt-3 flex flex-col gap-2.5 rounded-xl border-2 border-dashed border-zinc-900/20 p-3 sm:gap-3 dark:border-zinc-100/15">
                            {/* Source / Farm block */}
                            <PartyBlock
                                heading={sourceHeading}
                                handler={source}
                                tone={isOrigin ? 'to' : 'from'}
                                farmProfile={isOrigin ? originFarm : null}
                            />

                            {/* Receiver block — not on MINTED */}
                            {log.action !== 'MINTED' && (
                                <PartyBlock
                                    heading="Received by"
                                    handler={receiver}
                                    tone="to"
                                />
                            )}

                            {/* Transaction details — real recorded data only */}
                            {(log.action === 'ACCEPTED' ||
                                log.temperature_celsius !== null ||
                                log.humidity_percentage !== null ||
                                log.breakage_count > 0 ||
                                log.vehicle_plate_no) && (
                                <div className="rounded-xl border-2 border-zinc-200 bg-brand-white p-3 dark:border-zinc-100/15 dark:bg-zinc-800/60">
                                    <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                        Transaction
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                                        {log.action === 'ACCEPTED' &&
                                            log.quantity_trays > 0 && (
                                                <DetailRow
                                                    label="Trays Received"
                                                    value={log.quantity_trays}
                                                />
                                            )}
                                        <DetailRow
                                            label="Recorded At"
                                            value={formatDateTime(
                                                log.created_at,
                                            )}
                                        />
                                        {log.temperature_celsius !== null && (
                                            <DetailRow
                                                label="Temperature"
                                                value={`${log.temperature_celsius}°C`}
                                            />
                                        )}
                                        {log.humidity_percentage !== null && (
                                            <DetailRow
                                                label="Humidity"
                                                value={`${log.humidity_percentage}% RH`}
                                            />
                                        )}
                                        {log.breakage_count > 0 && (
                                            <DetailRow
                                                label="Broken Eggs"
                                                value={log.breakage_count}
                                            />
                                        )}
                                        {log.vehicle_plate_no && (
                                            <DetailRow
                                                label="Vehicle"
                                                value={log.vehicle_plate_no}
                                            />
                                        )}
                                    </div>

                                    {/* Condition chips */}
                                    {(log.temperature_celsius !== null ||
                                        log.humidity_percentage !== null ||
                                        log.breakage_count > 0 ||
                                        log.vehicle_plate_no) && (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {log.temperature_celsius !==
                                                null && (
                                                <MetricChip
                                                    icon={ThermometerSun}
                                                    tone="warn"
                                                >
                                                    {log.temperature_celsius}C
                                                </MetricChip>
                                            )}
                                            {log.humidity_percentage !==
                                                null && (
                                                <MetricChip icon={ThermometerSun}>
                                                    {log.humidity_percentage}% RH
                                                </MetricChip>
                                            )}
                                            {log.breakage_count > 0 && (
                                                <MetricChip tone="warn">
                                                    {log.breakage_count} BROKEN
                                                </MetricChip>
                                            )}
                                            {log.vehicle_plate_no && (
                                                <MetricChip icon={Truck}>
                                                    {log.vehicle_plate_no}
                                                </MetricChip>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Blockchain seal */}
                            {log.besu_tx_hash && (
                                <div className="flex items-center gap-1.5 rounded-lg border-2 border-yellow-300 bg-yellow-50 px-2.5 py-1.5 dark:border-yellow-500/30 dark:bg-yellow-500/10">
                                    <ShieldCheck className="size-3.5 shrink-0 stroke-[2.5] text-yellow-600 dark:text-yellow-400" />
                                    <span className="font-pixel text-xs tracking-wide text-yellow-700 dark:text-yellow-400 sm:text-sm">
                                        SEALED ON PERMANENT RECORD
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </FadeIn>
        </li>
    );
}

export function CustodyTimeline({
    logs,
    hideTitle = false,
    harvestDate,
    originFarm,
}: {
    logs: CustodyLog[];
    hideTitle?: boolean;
    harvestDate?: string | null;
    originFarm?: FarmProfile | null;
}) {
    return (
        <ol className="relative flex flex-col">
            {logs.map((log, index) => (
                <TimelineStop
                    key={log.id}
                    log={log}
                    isLast={index === logs.length - 1}
                    index={index}
                    hideTitle={hideTitle}
                    harvestDate={log.action === 'MINTED' ? harvestDate : null}
                    originFarm={originFarm}
                />
            ))}
        </ol>
    );
}
