import {
    ArrowRight,
    CalendarDays,
    ChevronDown,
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

function capRole(role?: string | null): string | null {
    if (!role) {
        return null;
    }

    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

function RoleChip({ role }: { role?: string | null }) {
    if (!role) {
        return null;
    }

    return (
        <span className="inline-flex shrink-0 items-center rounded-full bg-yellow-100 px-2 py-0.5 font-pixel text-[10px] leading-none font-bold tracking-widest text-amber-700 dark:bg-yellow-400/20 dark:text-yellow-500">
            {role.toUpperCase()}
        </span>
    );
}

function displayName(handler: CustodyHandler | null): string {
    if (!handler) {
        return 'System';
    }

    return handler.business_name ?? handler.name;
}

function DetailRow({ label, value }: { label: string; value?: ReactNode }) {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    return (
        <div className="flex min-w-0 flex-col gap-1">
            <span className="font-cartoon text-[10px] leading-none font-bold tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
                {label}
            </span>
            <span className="min-w-0 font-sans text-sm leading-snug font-semibold break-words text-zinc-900 dark:text-zinc-100">
                {value}
            </span>
        </div>
    );
}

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
    if (!handler) {
        return null;
    }

    return (
        <div
            className={cn(
                'min-w-0 rounded-xl p-3 sm:p-3.5',
                tone === 'to'
                    ? 'bg-orange-50 dark:bg-orange-500/10'
                    : 'bg-zinc-50 dark:bg-zinc-700/50',
            )}
        >
            <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="font-pixel text-[10px] leading-none tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
                    {heading}
                </span>
                <RoleChip role={handler.role} />
            </div>
            <p className="mt-2 min-w-0 font-cartoon text-sm leading-snug font-bold tracking-wide break-words text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                {displayName(handler)}
            </p>
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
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
                    <DetailRow label="Location" value={handler.location} />
                )}
                <DetailRow
                    label="Region"
                    value={farmProfile?.region ?? handler.region}
                />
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
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-pixel text-xs tracking-wide sm:text-sm',
                tone === 'warn'
                    ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300',
            )}
        >
            {Icon && <Icon className="size-3 stroke-[2.5]" />}
            {children}
        </span>
    );
}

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

        if (!el) {
            return;
        }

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

    const nodeBg = {
        MINTED: 'bg-yellow-400 text-amber-800',
        ACCEPTED: 'bg-orange-500 text-white',
        REJECTED:
            'bg-zinc-200 text-zinc-600 dark:bg-zinc-600 dark:text-zinc-300',
        RECALLED: 'bg-red-500 text-white',
    }[log.action];

    const connectorColor = {
        MINTED: 'from-yellow-300 to-orange-300',
        ACCEPTED: 'from-orange-300 to-orange-300',
        REJECTED: 'from-zinc-200 to-zinc-200',
        RECALLED: 'from-red-300 to-orange-300',
    }[log.action];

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
                {/* Timeline rail */}
                <div className="flex flex-col items-center">
                    <span
                        className={cn(
                            'flex size-10 shrink-0 items-center justify-center rounded-full font-pixel text-sm font-bold sm:size-11 sm:text-base',
                            nodeBg,
                        )}
                    >
                        {stepNumber}
                    </span>
                    {!isLast && (
                        <span
                            aria-hidden
                            className={cn(
                                'mt-1 min-h-6 w-0.5 rounded-full bg-gradient-to-b',
                                connectorColor,
                            )}
                        />
                    )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 pb-5 last:pb-0">
                    {/* Title + date */}
                    {!hideTitle && (
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h4 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                {title}
                            </h4>
                            <span className="font-pixel text-xs tracking-wide text-zinc-400 sm:text-sm dark:text-zinc-500">
                                {formatDateTime(log.created_at)}
                            </span>
                        </div>
                    )}

                    {/* Flow line */}
                    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-sans text-sm leading-snug font-semibold text-zinc-700 dark:text-zinc-300">
                        {isOrigin ? (
                            <>
                                <RoleChip role={source?.role} />
                                <span className="min-w-0 break-words text-zinc-900 dark:text-zinc-100">
                                    {displayName(source)}
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="min-w-0 break-words">
                                    {displayName(source)}
                                </span>
                                <ArrowRight className="size-3.5 shrink-0 stroke-[2.5] text-orange-400" />
                                <span className="min-w-0 font-bold break-words text-zinc-900 dark:text-zinc-100">
                                    {displayName(receiver)}
                                </span>
                                <RoleChip role={receiver?.role} />
                            </>
                        )}
                    </p>

                    {/* Harvest date */}
                    {isOrigin && harvestDate && (
                        <p className="mt-1.5 flex items-center gap-1.5 font-pixel text-xs tracking-wide text-zinc-500 sm:text-sm dark:text-zinc-400">
                            <CalendarDays className="size-3 shrink-0 stroke-[2.5]" />
                            HARVESTED ON {formatDate(harvestDate).toUpperCase()}
                        </p>
                    )}

                    {/* Rejection / recall reason */}
                    {(log.action === 'RECALLED' || log.action === 'REJECTED') &&
                        log.rejection_reason && (
                            <p className="mt-2 rounded-lg bg-orange-50 px-2.5 py-1.5 font-pixel text-xs tracking-wide text-orange-700 sm:text-sm dark:bg-orange-500/10 dark:text-orange-400">
                                {log.action === 'REJECTED' ? 'REASON: ' : ''}
                                {log.rejection_reason.toUpperCase()}
                            </p>
                        )}

                    {/* View Details toggle */}
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        className="mt-3 inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 font-pixel text-[11px] leading-none tracking-wide text-zinc-600 transition-all hover:bg-zinc-200 active:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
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

                    {/* Expanded detail panel */}
                    {expanded && (
                        <div className="mt-3 flex min-w-0 flex-col gap-3 rounded-xl bg-zinc-50 p-3 sm:p-3.5 dark:bg-zinc-700/50">
                            <PartyBlock
                                heading={sourceHeading}
                                handler={source}
                                tone={isOrigin ? 'to' : 'from'}
                                farmProfile={isOrigin ? originFarm : null}
                            />

                            {log.action !== 'MINTED' && (
                                <PartyBlock
                                    heading="Received by"
                                    handler={receiver}
                                    tone="to"
                                />
                            )}

                            {/* Transaction details */}
                            {(log.action === 'ACCEPTED' ||
                                log.temperature_celsius !== null ||
                                log.humidity_percentage !== null ||
                                log.breakage_count > 0 ||
                                log.vehicle_plate_no) && (
                                <div className="min-w-0 rounded-xl bg-white p-3 dark:bg-zinc-800">
                                    <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
                                        Transaction
                                    </p>
                                    <div className="mt-3 grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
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
                                        <div className="mt-3.5 flex flex-wrap gap-2">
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
                                                <MetricChip
                                                    icon={ThermometerSun}
                                                >
                                                    {log.humidity_percentage}%
                                                    RH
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
                                <div className="flex min-w-0 items-center gap-1.5 rounded-lg bg-yellow-50 px-2.5 py-1.5 dark:bg-yellow-500/10">
                                    <ShieldCheck className="size-3.5 shrink-0 stroke-[2.5] text-yellow-600 dark:text-yellow-400" />
                                    <span className="font-pixel text-xs tracking-wide text-yellow-700 sm:text-sm dark:text-yellow-400">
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
