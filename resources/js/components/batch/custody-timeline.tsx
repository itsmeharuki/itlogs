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
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FarmOriginCard } from '@/components/batch/farm-origin-card';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { CustodyLog, FarmProfile } from '@/types';

type CustodyHandler = NonNullable<CustodyLog['to_user']>;

function RoleBadge({ role }: { role?: string }) {
    if (!role) {
        return null;
    }

    const label = role.toUpperCase();

    return (
        <span className="inline-flex items-center gap-1 rounded-md border-2 border-zinc-900 bg-brand-white px-1.5 py-0.5 font-pixel text-[10px] font-bold tracking-widest text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
            {label}
        </span>
    );
}

/**
 * One party in a transaction: role badge, business/person identity and the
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

    return (
        <div
            className={cn(
                'min-w-0 flex-1 rounded-lg border-2 p-2.5',
                tone === 'to'
                    ? 'border-zinc-900 bg-orange-50 dark:border-zinc-100/25 dark:bg-orange-500/10'
                    : 'border-zinc-200 bg-brand-white dark:border-zinc-100/15 dark:bg-zinc-800/60',
            )}
        >
            <p className="font-pixel text-[10px] tracking-wide text-zinc-900/50 uppercase dark:text-zinc-100/50">
                {label}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <RoleBadge role={handler?.role} />
                <span className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {handler?.name ?? 'System'}
                </span>
            </div>
            {(handler?.business_name || location) && (
                <div className="mt-1.5 flex flex-col gap-1">
                    {handler?.business_name && (
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                            <Building className="size-3.5 shrink-0 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                            <span className="truncate">
                                {handler.business_name}
                            </span>
                        </p>
                    )}
                    {location && (
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                            <MapPin className="size-3.5 shrink-0 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                            <span className="truncate">{location}</span>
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
    originFarm,
}: {
    logs: CustodyLog[];
    hideTitle?: boolean;
    /** Harvest (laying) date shown on the origin event. */
    harvestDate?: string | null;
    /** Farm profile shown inside the batch's origin transaction. */
    originFarm?: FarmProfile | null;
}) {
    return (
        <ol className="relative flex flex-col">
            {logs.map((log, index) => {
                const meta = {
                    MINTED: {
                        title: 'Origin Farm Registration',
                        summary:
                            'Batch registered and sealed at the origin farm.',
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

                return (
                    <li
                        key={log.id}
                        className={cn(
                            'relative flex gap-4 pb-6 last:pb-0',
                            log.action === 'MINTED' &&
                                'rounded-xl border-2 border-orange-500/60 bg-orange-50/60 p-3 dark:bg-orange-500/10',
                        )}
                    >
                        {!isLast && (
                            <span
                                aria-hidden
                                className="absolute top-12 left-5.5 h-[calc(100%-3rem)] w-1 border-x-2 border-dashed border-zinc-900 dark:border-zinc-100/25"
                            />
                        )}

                        <span
                            className={cn(
                                'flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25',
                                log.action === 'RECALLED'
                                    ? 'bg-orange-500 text-zinc-900'
                                    : log.action === 'REJECTED'
                                      ? 'bg-brand-white text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                                      : log.action === 'ACCEPTED'
                                        ? 'bg-orange-500 text-zinc-900'
                                        : 'bg-yellow-400 text-zinc-900',
                            )}
                        >
                            <meta.icon className="size-5 stroke-[2.5]" />
                        </span>

                        <div className="min-w-0 flex-1">
                            {/* ── Title + when it happened ── */}
                            {!hideTitle && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <h4 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                        {meta.title}
                                    </h4>
                                    <span className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                        {formatDateTime(log.created_at)}
                                    </span>
                                </div>
                            )}

                            <p className="mt-1 font-sans text-sm font-semibold text-zinc-900/70 dark:text-zinc-100/70">
                                {meta.summary}
                            </p>

                            {/* ── The transaction: who → who ── */}
                            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                                <PartyCard
                                    label={
                                        log.action === 'MINTED'
                                            ? 'Produced by'
                                            : log.action === 'ACCEPTED'
                                              ? 'Sent by'
                                              : 'Held by'
                                    }
                                    handler={log.from_user ?? log.to_user}
                                    tone={
                                        log.action === 'MINTED' ? 'to' : 'from'
                                    }
                                />
                                {log.action !== 'MINTED' && (
                                    <>
                                        <span className="hidden self-center font-pixel text-sm text-zinc-900/40 sm:block dark:text-zinc-100/40">
                                            -&gt;
                                        </span>
                                        <PartyCard
                                            label="Received by"
                                            handler={log.to_user}
                                            tone="to"
                                        />
                                    </>
                                )}
                            </div>

                            {/* ── Harvest date on the origin event ── */}
                            {log.action === 'MINTED' && harvestDate && (
                                <p className="mt-2 flex items-center gap-1.5 font-pixel text-sm tracking-wide text-zinc-900/70 dark:text-zinc-100/70">
                                    <CalendarDays className="size-3.5 stroke-[2.5]" />
                                    HARVESTED ON{' '}
                                    {formatDate(harvestDate).toUpperCase()}
                                </p>
                            )}

                            {log.action === 'MINTED' && originFarm && (
                                <FarmOriginCard
                                    farm={originFarm}
                                    showContact={false}
                                    className="mt-3 rounded-xl shadow-none"
                                />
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
                                    <p className="mt-2 rounded-lg border-2 border-zinc-900 bg-yellow-100 p-2 font-pixel text-sm tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                        {log.rejection_reason.toUpperCase()}
                                    </p>
                                )}

                            {log.action === 'REJECTED' &&
                                log.rejection_reason && (
                                    <p className="mt-2 rounded-lg border-2 border-zinc-900 bg-brand-white p-2 font-pixel text-sm tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                                        REASON:{' '}
                                        {log.rejection_reason.toUpperCase()}
                                    </p>
                                )}

                            {/* ── Condition metrics ── */}
                            {(log.temperature_celsius !== null ||
                                log.humidity_percentage !== null ||
                                log.breakage_count > 0 ||
                                log.vehicle_plate_no) && (
                                <div className="mt-2 flex flex-wrap gap-2">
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
                                    <ShieldCheck className="size-3.5 stroke-[2.5]" />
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
