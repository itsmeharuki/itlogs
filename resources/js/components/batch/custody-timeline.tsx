import {
    AlertTriangle,
    Building,
    CheckCircle2,
    Factory,
    MapPin,
    RotateCcw,
    ShieldCheck,
    ThermometerSun,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils';
import type { CustodyAction, CustodyLog } from '@/types';

const ACTION_META: Record<CustodyAction, { title: string; icon: LucideIcon }> =
    {
        MINTED: { title: 'Farm Origin', icon: Factory },
        ACCEPTED: { title: 'Accepted', icon: CheckCircle2 },
        REJECTED: { title: 'Rejected', icon: AlertTriangle },
        RECALLED: { title: 'Recalled', icon: RotateCcw },
    };

/** Columns rendered for a handler detail row. */
type HandlerDetail = {
    label: string;
    value: string;
    icon: LucideIcon;
};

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

type CustodyHandler = NonNullable<CustodyLog['to_user']>;

/**
 * Build the real detail rows for a handler from whatever profile data
 * actually exists. Only rows with a value are returned — the timeline
 * never renders placeholders for missing data.
 */
function handlerDetails(handler: CustodyHandler | null): HandlerDetail[] {
    if (!handler) {
        return [];
    }

    const details: HandlerDetail[] = [];

    if (handler.role) {
        details.push({
            label: 'Role',
            value: handler.role.toUpperCase(),
            icon: Building,
        });
    }

    if (handler.business_name) {
        details.push({
            label: 'Business',
            value: handler.business_name,
            icon: Building,
        });
    }

    if (handler.location) {
        details.push({
            label: 'Location',
            value: handler.location,
            icon: MapPin,
        });
    }

    return details;
}

function HandlerDetailRow({ detail }: { detail: HandlerDetail }) {
    const Icon = detail.icon;

    return (
        <div className="flex items-start gap-2">
            <Icon className="mt-0.5 size-3.5 shrink-0 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
            <div className="min-w-0">
                <p className="font-pixel text-[10px] tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                    {detail.label}
                </p>
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {detail.value}
                </p>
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

export function CustodyTimeline({ logs, hideTitle = false }: {
    logs: CustodyLog[];
    hideTitle?: boolean;
}) {
    if (logs.length === 0) {
        return (
            <p className="font-pixel text-lg tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                NO HANDLING EVENTS YET
            </p>
        );
    }

    return (
        <ol className="relative flex flex-col">
            {logs.map((log, index) => {
                const { title, icon: Icon } = ACTION_META[log.action];
                const isLast = index === logs.length - 1;
                const receiverDetails = handlerDetails(log.to_user);

                return (
                    <li
                        key={log.id}
                        className="relative flex gap-4 pb-6 last:pb-0"
                    >
                        {!isLast && (
                            <span
                                aria-hidden
                                className="absolute top-12 left-[22px] h-[calc(100%-3rem)] w-1 border-x-2 border-dashed border-zinc-900 dark:border-zinc-100/25"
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
                            <Icon className="size-5 stroke-[2.5]" />
                        </span>

                        <div className="min-w-0 flex-1">
                            {/* ── Title row ── */}
                            {!hideTitle && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <h4 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                        {title}
                                    </h4>
                                    <span className="font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                        {formatDateTime(log.created_at)}
                                    </span>
                                </div>
                            )}

                            {/* ── Transfer direction + role badges ── */}
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 font-sans text-sm">
                                {log.from_user && (
                                    <>
                                        <RoleBadge role={log.from_user.role} />
                                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                            {log.from_user.name}
                                        </span>
                                        <span className="text-zinc-900/40 dark:text-zinc-100/40">
                                            -&gt;
                                        </span>
                                    </>
                                )}
                                <RoleBadge role={log.to_user?.role} />
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    {log.to_user?.name ?? 'System'}
                                </span>
                            </div>

                            {/* ── Receiver details — only real data ── */}
                            {receiverDetails.length > 0 && (
                                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
                                    {receiverDetails.map((detail) => (
                                        <HandlerDetailRow
                                            key={`${log.id}-${detail.label}`}
                                            detail={detail}
                                        />
                                    ))}
                                </div>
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
