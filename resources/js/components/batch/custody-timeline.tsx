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
import { useState } from 'react';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { CustodyLog, FarmProfile } from '@/types';

type CustodyHandler = NonNullable<CustodyLog['to_user']>;

/** "DISTRIBUTOR" -> "Distributor" for natural-language titles. */
function capRole(role?: string | null): string | null {
    if (!role) {
        return null;
    }

    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** Role chip for a party. */
function RoleChip({ role }: { role?: string | null }) {
    if (!role) {
        return null;
    }

    return (
        <span className="inline-flex shrink-0 items-center rounded-md border-2 border-zinc-900 bg-yellow-400 px-1.5 py-0.5 font-pixel text-[10px] leading-none font-bold tracking-widest text-zinc-900 dark:border-zinc-100/25 dark:text-zinc-100">
            {role.toUpperCase()}
        </span>
    );
}

/** Best display name for a handler: business name, else personal name. */
function displayName(handler: CustodyHandler | null): string {
    if (!handler) {
        return 'System';
    }

    return handler.business_name ?? handler.name;
}

/** One labeled row inside a detail block. Empty values are not rendered. */
function DetailRow({ label, value }: { label: string; value?: ReactNode }) {
    if (value === null || value === undefined || value === '') {
        return null;
    }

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
 * Full-width profile block for one party: role chip, identity, and every
 * address/contact field their profile holds. Rows without data are skipped.
 */
function PartyBlock({
    heading,
    handler,
    tone,
}: {
    heading: string;
    handler: CustodyHandler | null;
    tone: 'from' | 'to';
}) {
    if (!handler) {
        return null;
    }

    return (
        <div
            className={cn(
                'rounded-xl border-2 p-3.5 sm:p-4',
                tone === 'to'
                    ? 'border-zinc-900 bg-orange-50 dark:border-zinc-100/25 dark:bg-orange-500/10'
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
            <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                <DetailRow
                    label="Business"
                    value={handler.business_name}
                />
                <DetailRow label="Contact" value={handler.name} />
                <DetailRow label="Barangay" value={handler.barangay} />
                <DetailRow label="Location" value={handler.location} />
                <DetailRow label="Region" value={handler.region} />
            </div>
        </div>
    );
}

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
                'inline-flex items-center gap-1 rounded-md border-2 border-zinc-900 px-2 py-0.5 font-pixel text-sm tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:text-zinc-100',
                tone === 'warn'
                    ? 'bg-orange-500'
                    : 'bg-yellow-100 dark:bg-yellow-400/20',
            )}
        >
            {Icon && <Icon className="size-3.5 stroke-[2.5]" />}
            {children}
        </span>
    );
}

/** One stop on the journey: compact summary + expandable detail panel. */
function TimelineStop({
    log,
    isLast,
    hideTitle = false,
    harvestDate,
    originFarm,
}: {
    log: CustodyLog;
    isLast: boolean;
    hideTitle?: boolean;
    harvestDate?: string | null;
    /** Full farm profile for the origin stop's details panel. */
    originFarm?: FarmProfile | null;
}) {
    const [expanded, setExpanded] = useState(false);

    const isOrigin = log.action === 'MINTED';
    const source = log.from_user ?? log.to_user;
    const receiver = log.to_user;

    const meta = {
        MINTED: {
            icon: Factory as LucideIcon,
            node: 'bg-yellow-400',
        },
        ACCEPTED: {
            icon: CheckCircle2 as LucideIcon,
            node: 'bg-orange-500',
        },
        REJECTED: {
            icon: AlertTriangle as LucideIcon,
            node: 'bg-brand-white',
        },
        RECALLED: {
            icon: RotateCcw as LucideIcon,
            node: 'bg-orange-500',
        },
    }[log.action];

    // ── Role-visible stop title ──
    // e.g. "Received by Distributor", "Rejected", "Harvested at Farm".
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
        <li className="relative flex gap-3 pb-5 last:pb-0 sm:gap-4 sm:pb-6">
            {/* Timeline rail: node + dashed connector */}
            <div className="flex flex-col items-center">
                <span
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25',
                        meta.node,
                        log.action === 'REJECTED' &&
                            'text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100',
                    )}
                >
                    <meta.icon className="size-4.5 stroke-[2.5] sm:size-5" />
                </span>
                {!isLast && (
                    <span
                        aria-hidden
                        className="mt-1 min-h-8 w-0 flex-1 border-x-2 border-dashed border-zinc-900/40 dark:border-zinc-100/25"
                    />
                )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
                {/* ── What happened (with role) + when ── */}
                {!hideTitle && (
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <h4 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                            {title}
                        </h4>
                        <span className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                            {formatDateTime(log.created_at)}
                        </span>
                    </div>
                )}

                {/* ── Compact flow: source → receiver (roles visible) ── */}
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

                {/* ── Harvest date stays visible on the origin stop ── */}
                {isOrigin && harvestDate && (
                    <p className="mt-1.5 flex items-center gap-1.5 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900/70 dark:text-zinc-100/70">
                        <CalendarDays className="size-3.5 shrink-0 stroke-[2.5]" />
                        HARVESTED ON {formatDate(harvestDate).toUpperCase()}
                    </p>
                )}

                {/* ── Rejection / recall reason stays visible ── */}
                {(log.action === 'RECALLED' || log.action === 'REJECTED') &&
                    log.rejection_reason && (
                        <p className="mt-1.5 rounded-lg border-2 border-zinc-900 bg-yellow-100 p-2 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                            {log.action === 'REJECTED' ? 'REASON: ' : ''}
                            {log.rejection_reason.toUpperCase()}
                        </p>
                    )}

                {/* ── Expand toggle ── */}
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-brand-white px-2.5 py-1.5 font-pixel text-[11px] leading-none tracking-wide text-zinc-900 shadow-cartoon-sm transition-colors hover:bg-yellow-50 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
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

                {/* ── Detail panel: full party profiles + transaction ── */}
                {expanded && (
                    <div className="mt-3 flex flex-col gap-3 rounded-xl border-2 border-dashed border-zinc-900/25 p-3 dark:border-zinc-100/20">
                        {/* Origin farm credentials — the source of it all */}
                        {isOrigin && originFarm && (
                            <div className="rounded-xl border-2 border-zinc-900 bg-yellow-400/40 p-3.5 sm:p-4 dark:border-zinc-100/25 dark:bg-yellow-400/10">
                                <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                    Farm Details
                                </p>
                                <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                                    <DetailRow
                                        label="Farm / Business"
                                        value={
                                            originFarm.business_name?.trim() ||
                                            null
                                        }
                                    />
                                    <DetailRow
                                        label="Owner"
                                        value={originFarm.name}
                                    />
                                    <DetailRow
                                        label="Barangay"
                                        value={originFarm.barangay}
                                    />
                                    <DetailRow
                                        label="City / Municipality"
                                        value={originFarm.city}
                                    />
                                    <DetailRow
                                        label="Province"
                                        value={originFarm.province}
                                    />
                                    <DetailRow
                                        label="Region"
                                        value={originFarm.region}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Sender profile */}
                        <PartyBlock
                            heading={sourceHeading}
                            handler={source}
                            tone={isOrigin ? 'to' : 'from'}
                        />

                        {/* Receiver profile */}
                        {log.action !== 'MINTED' && (
                            <PartyBlock
                                heading="Received by"
                                handler={receiver}
                                tone="to"
                            />
                        )}

                        {/* Transaction details — only real, recorded data */}
                        {(log.action === 'ACCEPTED' ||
                            log.temperature_celsius !== null ||
                            log.humidity_percentage !== null ||
                            log.breakage_count > 0 ||
                            log.vehicle_plate_no) && (
                            <div className="rounded-xl border-2 border-zinc-200 bg-brand-white p-3.5 dark:border-zinc-100/15 dark:bg-zinc-800/60">
                                <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                                    Transaction
                                </p>
                                <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                                    {log.action === 'ACCEPTED' &&
                                        log.quantity_trays > 0 && (
                                            <DetailRow
                                                label="Trays Received"
                                                value={log.quantity_trays}
                                            />
                                        )}
                                    <DetailRow
                                        label="Recorded At"
                                        value={formatDateTime(log.created_at)}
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

                                {/* Condition summary chips */}
                                {(log.temperature_celsius !== null ||
                                    log.humidity_percentage !== null ||
                                    log.breakage_count > 0 ||
                                    log.vehicle_plate_no) && (
                                    <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                                        {log.temperature_celsius !== null && (
                                            <MetricChip
                                                icon={ThermometerSun}
                                                tone="warn"
                                            >
                                                {log.temperature_celsius}C
                                            </MetricChip>
                                        )}
                                        {log.humidity_percentage !== null && (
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
                            <p className="flex items-center gap-1.5 font-pixel text-sm tracking-wide text-yellow-600 dark:text-yellow-400">
                                <ShieldCheck className="size-3.5 shrink-0 stroke-[2.5]" />
                                SEALED ON THE PERMANENT RECORD
                            </p>
                        )}
                    </div>
                )}
            </div>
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
    /** Harvest (laying) date shown on the origin event. */
    harvestDate?: string | null;
    /** Farm profile rendered inside the origin stop's details panel. */
    originFarm?: FarmProfile | null;
}) {
    return (
        <ol className="relative flex flex-col">
            {logs.map((log, index) => (
                <TimelineStop
                    key={log.id}
                    log={log}
                    isLast={index === logs.length - 1}
                    hideTitle={hideTitle}
                    harvestDate={log.action === 'MINTED' ? harvestDate : null}
                    originFarm={originFarm}
                />
            ))}
        </ol>
    );
}
