import {
    AlertTriangle,
    Building,
    CalendarDays,
    CheckCircle2,
    Factory,
    MapPin,
    RotateCcw,
    ShieldCheck,
    ThermometerSun,
    Truck,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { CustodyLog } from '@/types';

type CustodyHandler = NonNullable<CustodyLog['to_user']>;

/** Role badge: a hard-to-miss chip identifying the party's role. */
function RoleBadge({ role }: { role?: string }) {
    if (!role) {
        return null;
    }

    return (
        <span className="inline-flex shrink-0 items-center rounded-md border-2 border-zinc-900 bg-yellow-400 px-1.5 py-0.5 font-pixel text-[10px] leading-none font-bold tracking-widest text-zinc-900 dark:border-zinc-100/25 dark:text-zinc-100">
            {role.toUpperCase()}
        </span>
    );
}

/**
 * One party in a transaction: role badge, identity, business name and the
 * real location from their profile. Rows without data are not rendered.
 */
function PartyCard({
    label,
    handler,
    tone,
}: {
    label: string;
    handler: CustodyHandler | null;
    tone: 'from' | 'to';
}) {
    const location = handler?.location;
    const hasInfo = Boolean(handler?.business_name || location);

    return (
        <div
            className={cn(
                'min-w-0 flex-1 rounded-lg border-2 p-2.5',
                tone === 'to'
                    ? 'border-zinc-900 bg-orange-50 dark:border-zinc-100/25 dark:bg-orange-500/10'
                    : 'border-zinc-200 bg-brand-white dark:border-zinc-100/15 dark:bg-zinc-800/60',
            )}
        >
            <p className="font-pixel text-[10px] leading-none tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                {label}
            </p>
            <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
                <RoleBadge role={handler?.role} />
                <span className="min-w-0 break-words text-sm leading-snug font-bold text-zinc-900 dark:text-zinc-100">
                    {handler?.name ?? 'System'}
                </span>
            </div>
            {hasInfo && (
                <div className="mt-1.5 flex flex-col gap-1">
                    {handler?.business_name && (
                        <p className="flex items-start gap-1.5 text-xs leading-snug font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                            <Building className="mt-0.5 size-3.5 shrink-0 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                            <span className="min-w-0">{handler.business_name}</span>
                        </p>
                    )}
                    {location && (
                        <p className="flex items-start gap-1.5 text-xs leading-snug font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                            <MapPin className="mt-0.5 size-3.5 shrink-0 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                            <span className="min-w-0">{location}</span>
                        </p>
                    )}
                </div>
            )}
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

export function CustodyTimeline({
    logs,
    hideTitle = false,
    harvestDate,
}: {
    logs: CustodyLog[];
    hideTitle?: boolean;
    /** Harvest (laying) date shown on the origin event. */
    harvestDate?: string | null;
}) {
    return (
        <ol className="relative flex flex-col">
            {logs.map((log, index) => {
                const meta = {
                    MINTED: {
                        title: 'Harvested at Farm',
                        summary:
                            'Batch registered and permanently sealed at the origin farm.',
                        icon: Factory as LucideIcon,
                    },
                    ACCEPTED: {
                        title: 'Custody Transfer',
                        summary: 'Batch received by the next handler.',
                        icon: CheckCircle2 as LucideIcon,
                    },
                    REJECTED: {
                        title: 'Rejected',
                        summary: 'Batch transfer was rejected.',
                        icon: AlertTriangle as LucideIcon,
                    },
                    RECALLED: {
                        title: 'Recalled',
                        summary: 'Batch was marked for recall.',
                        icon: RotateCcw as LucideIcon,
                    },
                }[log.action];
                const isLast = index === logs.length - 1;
                const isOrigin = log.action === 'MINTED';

                return (
                    <li
                        key={log.id}
                        className="relative flex gap-3 pb-5 last:pb-0 sm:gap-4 sm:pb-6"
                    >
                        {/* Timeline rail: icon node + dashed connector */}
                        <div className="flex flex-col items-center">
                            <span
                                className={cn(
                                    'flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25',
                                    log.action === 'RECALLED' ||
                                        log.action === 'ACCEPTED'
                                        ? 'bg-orange-500 text-zinc-900'
                                        : log.action === 'REJECTED'
                                          ? 'bg-brand-white text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                                          : 'bg-yellow-400 text-zinc-900',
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
                            {/* ── What happened + when ── */}
                            {!hideTitle && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                    <h4 className="font-cartoon text-sm font-bold tracking-wide text-zinc-900 uppercase sm:text-base dark:text-zinc-100">
                                        {meta.title}
                                    </h4>
                                    <span className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                        {formatDateTime(log.created_at)}
                                    </span>
                                </div>
                            )}

                            <p className="mt-0.5 font-sans text-xs leading-snug font-semibold text-zinc-900/70 sm:text-sm dark:text-zinc-100/70">
                                {meta.summary}
                            </p>

                            {/* ── The transaction: who sent → who received ── */}
                            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                                <PartyCard
                                    label={
                                        isOrigin
                                            ? 'Produced by'
                                            : log.action === 'ACCEPTED'
                                              ? 'Sent by'
                                              : 'Held by'
                                    }
                                    handler={log.from_user ?? log.to_user}
                                    tone={isOrigin ? 'to' : 'from'}
                                />
                                {log.action !== 'MINTED' && (
                                    <PartyCard
                                        label="Received by"
                                        handler={log.to_user}
                                        tone="to"
                                    />
                                )}
                            </div>

                            {/* ── Receiver line — the most important fact, on every event ── */}
                            {log.action !== 'MINTED' && log.to_user && (
                                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:text-zinc-100">
                                    <UserRound className="size-3.5 shrink-0 stroke-[2.5] text-orange-500" />
                                    <span className="text-zinc-900/60 dark:text-zinc-100/60">
                                        RECEIVED BY
                                    </span>
                                    <span className="break-words text-zinc-900 uppercase dark:text-zinc-100">
                                        {(
                                            log.to_user.business_name ??
                                            log.to_user.name
                                        ).toUpperCase()}
                                    </span>
                                    <span className="text-zinc-900/60 dark:text-zinc-100/60">
                                        ON{' '}
                                        {formatDateTime(log.created_at).toUpperCase()}
                                    </span>
                                    {log.to_user.role && (
                                        <span className="rounded-md border-2 border-zinc-900 bg-orange-500 px-1.5 py-0.5 text-[10px] leading-none font-bold text-zinc-900 dark:border-zinc-100/25">
                                            {log.to_user.role.toUpperCase()}
                                        </span>
                                    )}
                                </p>
                            )}

                            {/* ── Harvest date on the origin event ── */}
                            {isOrigin && harvestDate && (
                                <p className="mt-2 flex items-center gap-1.5 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900/70 dark:text-zinc-100/70">
                                    <CalendarDays className="size-3.5 shrink-0 stroke-[2.5]" />
                                    HARVESTED ON{' '}
                                    {formatDate(harvestDate).toUpperCase()}
                                </p>
                            )}

                            {/* ── Quantity moved (when recorded) ── */}
                            {log.action === 'ACCEPTED' &&
                                log.quantity_trays > 0 && (
                                    <div className="mt-2">
                                        <MetricChip>
                                            {log.quantity_trays} TRAY
                                            {log.quantity_trays !== 1
                                                ? 'S'
                                                : ''}{' '}
                                            RECEIVED
                                        </MetricChip>
                                    </div>
                                )}

                            {/* ── Rejection / recall reasons ── */}
                            {log.action === 'RECALLED' &&
                                log.rejection_reason && (
                                    <p className="mt-2 rounded-lg border-2 border-zinc-900 bg-yellow-100 p-2 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                        {log.rejection_reason.toUpperCase()}
                                    </p>
                                )}

                            {log.action === 'REJECTED' &&
                                log.rejection_reason && (
                                    <p className="mt-2 rounded-lg border-2 border-zinc-900 bg-brand-white p-2 font-pixel text-sm leading-relaxed tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                                        REASON:{' '}
                                        {log.rejection_reason.toUpperCase()}
                                    </p>
                                )}

                            {/* ── Condition metrics ── */}
                            {(log.temperature_celsius !== null ||
                                log.humidity_percentage !== null ||
                                log.breakage_count > 0 ||
                                log.vehicle_plate_no) && (
                                <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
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

                            {/* ── Blockchain seal ── */}
                            {log.besu_tx_hash && (
                                <p className="mt-2 flex items-center gap-1.5 font-pixel text-sm tracking-wide text-yellow-600 dark:text-yellow-400">
                                    <ShieldCheck className="size-3.5 shrink-0 stroke-[2.5]" />
                                    SEALED ON THE PERMANENT RECORD
                                </p>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

