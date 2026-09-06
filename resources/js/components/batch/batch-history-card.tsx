import { ArrowRight, ChevronDown, CheckCircle2, QrCode, Truck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { cn, formatDate } from '@/lib/utils';
import type { CustodyLog, EggBatch, Holding } from '@/types';

type Props = {
    batch: EggBatch;
    subtitle?: React.ReactNode;
};

export function BatchHistoryCard({ batch, subtitle }: Props) {
    const [expanded, setExpanded] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (!contentRef.current) {
            return;
        }

        if (expanded) {
            setContentHeight(contentRef.current.scrollHeight);
        } else {
            const timer = setTimeout(() => setContentHeight(0), 200);

            return () => clearTimeout(timer);
        }
    }, [expanded]);

    const logs = batch.custody_logs ?? [];
    const custodyLogs = logs.filter(
        (log) =>
            log.action === 'ACCEPTED' &&
            Boolean(log.from_user) &&
            Boolean(log.to_user),
    );

    return (
        <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-[0_8px_30px_-18px_rgba(234,88,12,0.45)] dark:border-orange-400/15 dark:bg-zinc-800/50">
            {/* ── Header ── */}
            <button
                type="button"
                onClick={() => setExpanded((p) => !p)}
                className="flex w-full items-center gap-3 border-b border-orange-100/80 bg-gradient-to-r from-orange-50/70 via-white to-yellow-50/50 p-4 text-left transition-colors hover:from-orange-100/70 hover:to-yellow-100/60 active:bg-orange-50 dark:border-white/[0.06] dark:from-orange-500/10 dark:via-zinc-800/50 dark:to-yellow-400/5 dark:hover:from-orange-500/15"
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-500 text-white shadow-sm dark:border-orange-400/20 dark:bg-orange-500/20 dark:text-orange-300">
                    <Truck className="size-5 stroke-[2.5] text-orange-600 dark:text-orange-400" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                        <p className="font-mono text-sm font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                            {batch.reference_code}
                        </p>
                        <BatchStatusBadge status={batch.status} />
                    </div>
                    {subtitle && (
                        <p className="mt-0.5 truncate text-[11px] leading-snug text-zinc-900/60 dark:text-zinc-100/60">
                            {subtitle}
                        </p>
                    )}
                    <p className="mt-1 text-[11px] leading-snug font-medium text-zinc-900/50 dark:text-zinc-100/50">
                        {batch.egg_grade} grade <span className="text-orange-500">•</span> {batch.quantity_trays} trays <span className="text-orange-500">•</span> Laid{' '}
                        {formatDate(batch.laying_date)}
                    </p>
                </div>
                <span
                    className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200',
                        expanded
                            ? 'border-orange-500 bg-orange-500 text-white dark:border-orange-400 dark:bg-orange-500/20 dark:text-orange-300'
                            : 'border-orange-200 bg-white text-orange-500 dark:border-orange-400/20 dark:bg-zinc-800 dark:text-orange-300',
                    )}
                >
                    <ChevronDown
                        className={cn('size-4 transition-transform duration-200', expanded && 'rotate-180')}
                    />
                </span>
            </button>

            {/* ── Expandable section ── */}
            <div
                className="overflow-hidden transition-all duration-200 ease-out"
                style={{ height: expanded ? `${contentHeight}px` : '0px' }}
                aria-hidden={!expanded}
            >
                {expanded && (
                    <div className="border-t border-orange-100 dark:border-white/[0.06]" />
                )}
                <div ref={contentRef} className="bg-[linear-gradient(180deg,rgba(255,247,237,0.5),transparent_35%)] px-4 pb-5 pt-4 dark:bg-[linear-gradient(180deg,rgba(124,45,18,0.08),transparent_35%)]">
                    <div className="flex flex-col gap-4">
                        <CustodyFlow logs={custodyLogs} />

                        <div className="flex items-center justify-between gap-3 border-t border-orange-100 pt-3 dark:border-white/[0.06]">
                            <p className="text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                Scan to verify this batch's farm-to-shelf record.
                            </p>
                            <ShowBatchQr
                                batch={batch}
                                title="Show QR"
                                description="Display this QR on your screen or download it as a PNG."
                                trigger={
                                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600">
                                        <QrCode className="size-3.5" />
                                        Show QR
                                    </span>
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CustodyFlow({ logs }: { logs: CustodyLog[] }) {
    if (logs.length === 0) {
        return <EmptySection>No farm or distributor history available yet.</EmptySection>;
    }

    return (
        <div className="rounded-xl border border-orange-100 bg-white p-3 dark:border-orange-400/15 dark:bg-zinc-900/20">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-orange-600 uppercase dark:text-orange-400">
                <CheckCircle2 className="size-3.5" />
                Farm & distributor history
            </div>
            <div className="flex flex-col">
                {logs.map((log, index) => {
                    const from = log.from_user
                        ? `${log.from_user.role?.toUpperCase() ?? 'USER'} ${log.from_user.name}`
                        : 'SYSTEM';
                    const to = log.to_user
                        ? `${log.to_user.role?.toUpperCase() ?? 'USER'} ${log.to_user.name}`
                        : 'RECORDED';

                    return (
                        <div key={log.id} className="flex items-stretch gap-3">
                            <div className="flex w-5 shrink-0 flex-col items-center">
                                <span className="mt-1.5 size-3 rounded-full border-2 border-orange-500 bg-yellow-400" />
                                {index < logs.length - 1 && <span className="w-px flex-1 bg-orange-200 dark:bg-orange-400/25" />}
                            </div>
                            <div className="flex min-w-0 flex-1 items-center gap-2 pb-3 last:pb-0">
                                <p className="min-w-0 flex-1 truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                    {from}
                                </p>
                                <ArrowRight className="size-3.5 shrink-0 text-orange-500" />
                                <p className="min-w-0 flex-1 truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                    {to}
                                </p>
                                {log.quantity_trays > 0 && (
                                    <span className="shrink-0 rounded-md bg-yellow-400 px-2 py-1 text-[9px] font-bold tracking-wide text-zinc-900">
                                        {log.quantity_trays} TRAYS RECEIVED
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ── Sub-components ────────────────────────────────────────────────────────

// Legacy detail helpers remain available for the farm/distributor history variants.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function SectionHeader({
    icon,
    title,
    subtitle,
}: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
}) {
    return (
        <div className="flex items-center gap-2.5 border-b border-orange-100 pb-2 dark:border-white/[0.06]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-orange-500 bg-orange-500 text-white shadow-sm dark:border-orange-400 dark:bg-orange-500/20 dark:text-orange-400">
                {icon}
            </span>
            <div>
                <h3 className="font-cartoon text-sm font-bold tracking-wide text-orange-600 uppercase dark:text-orange-400">
                    {title}
                </h3>
                <p className="text-[10px] font-pixel tracking-wide text-orange-500 dark:text-orange-400/50">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}

function RoleBadge({ role }: { role?: string }) {
    if (!role) {
        return null;
    }

    return (
        <span className="inline-flex items-center gap-1 rounded-md border-2 border-zinc-900 bg-orange-500 px-1.5 py-0.5 font-pixel text-[10px] font-bold tracking-widest text-zinc-900">
            {role.toUpperCase()}
        </span>
    );
}

function EmptySection({ children }: { children: React.ReactNode }) {
    return (
        <p className="rounded-xl border-2 border-dashed border-zinc-900 bg-zinc-50 py-3 font-pixel text-sm tracking-wide text-zinc-900/40 dark:border-zinc-100/25 dark:bg-zinc-800/40 dark:text-zinc-100/40">
            {children}
        </p>
    );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function FarmCredentials({ farm, batch }: { farm: EggBatch['farm']; batch: EggBatch }) {
    if (!farm) {
        return null;
    }

    return (
        <div className="rounded-xl border border-orange-100 bg-white p-4 dark:border-orange-400/15 dark:bg-zinc-900/20">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Essential fields */}
                <div className="flex items-start gap-2">
                    <BusinessIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">BUSINESS NAME</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{farm.business_name ?? '-'}</p>
                    </div>
                </div>
                <div className="flex items-start gap-2">
                    <UserIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">FARMER</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{farm.name ?? '-'}</p>
                    </div>
                </div>
                <div className="flex items-start gap-2">
                    <MapPinIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">LOCATION</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {[farm.region, farm.province, farm.city, farm.barangay].filter(Boolean).join(', ') ?? '-'}
                        </p>
                    </div>
                </div>
                <div className="flex items-start gap-2">
                    <PhoneIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">MOBILE</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{farm.mobile ?? '-'}</p>
                    </div>
                </div>
                <div className="flex items-start gap-2">
                    <EnvelopeIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">EMAIL</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{farm.business_email ?? '-'}</p>
                    </div>
                </div>
                {/* Detailed fields */}
                <div className="col-span-full grid grid-cols-2 gap-3 border-t border-orange-100 pt-3 sm:grid-cols-3 dark:border-white/[0.06]">
                    <div className="flex items-start gap-2">
                        <PackageIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">FLOCK ID</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.flock_id}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CoopIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">COOP NO.</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.coop_number}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CalendarIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">LAYING DATE</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatDate(batch.laying_date)}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <ClockIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">LAYING TIME</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.laying_time_batch}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <EggIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">EGG GRADE</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.egg_grade}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <ShellIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">SHELL QUALITY</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.shell_quality}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CountIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">QUANTITY</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.quantity_trays} trays · {batch.total_egg_count} eggs</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <ClockIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">EXPIRES</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatDate(batch.expiry_date)}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <TimerIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">SHELF LIFE</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.shelf_life_days} days</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <HenIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">HEN AGE</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.hen_age_weeks} weeks</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CertificateIcon className="mt-0.5 shrink-0 size-3.5 stroke-[2.5] text-zinc-900/50 dark:text-zinc-100/50" />
                        <div className="min-w-0">
                            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">HEALTH CERT NO.</p>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{batch.health_cert_no}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function DistributorBlock({
    distHolding,
    distLogs,
}: {
    distHolding: Holding | undefined;
    distLogs: EggBatch['custody_logs'];
}) {
    if (!distHolding) {
        return (
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-orange-200 bg-orange-50/60 px-4 py-3 dark:border-orange-400/20 dark:bg-orange-500/5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-zinc-900">
                    <TruckIcon />
                </span>
                <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">No distributor custody yet</p>
                    <p className="text-xs text-zinc-900/55 dark:text-zinc-100/55">The handoff will appear here once recorded.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-400/20 dark:bg-orange-500/5">
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white dark:bg-orange-500/20">
                    <TruckIcon />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <RoleBadge role="logistics" />
                        <span className="font-cartoon text-base font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                            {distHolding.name}
                        </span>
                    </div>
                    <p className="mt-1 text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                        {distHolding.quantity_trays} tray{distHolding.quantity_trays !== 1 ? 's' : ''} in custody
                    </p>
                    {distLogs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {distLogs.map((log) => (
                                <span
                                    key={log.id}
                                    className="inline-flex items-center gap-1 rounded-md border-2 border-zinc-900 bg-yellow-100 px-2 py-0.5 font-pixel text-sm tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100"
                                >
                                    {log.quantity_trays > 0 &&
                                        `${log.quantity_trays} TRAY${log.quantity_trays !== 1 ? 'S' : ''} `}
                                    {log.from_user?.name} →
                                    {log.to_user?.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}



// ── Icons ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function FactoryIcon() {
    return (
        <svg
            className="size-4.5 stroke-[2.5] fill-none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path d="M2 20V8h20v12H2Zm2-2h16v-1H4v1Zm0-4h16v-1H4v1Zm0-4h16V9H4v1Z" />
        </svg>
    );
}

function TruckIcon() {
    return (
        <svg
            className="size-4 stroke-[2.5] fill-none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path d="M1M20 8h-4l-2-3H8l-2 3H4m10 4h4l-2 11h-8l-2-11h4M6 18h12v2H6v-2Z" />
        </svg>
    );
}

const BusinessIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V7l8-4v18" />
        <path d="M19 21V11l-6-4" />
        <path d="M9 9v.01" />
        <path d="M9 12v.01" />
        <path d="M9 15v.01" />
        <path d="M9 18v.01" />
    </svg>
);

const UserIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 4-7 8-7s8 3 8 7" />
    </svg>
);

const MapPinIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s-7-7.5-7-13a7 7 0 0 1 14 0c0 5.5-7 13-7 13Z" />
        <circle cx="12" cy="10" r="2.5" />
    </svg>
);

const PhoneIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
);

const EnvelopeIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
);

const PackageIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 9.4 7.55 4.24" />
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
    </svg>
);

const CoopIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12h18" />
        <path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
        <path d="M9 12v5" />
        <path d="M12 12v5" />
        <path d="M15 12v5" />
    </svg>
);

const CalendarIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18" />
    </svg>
);

const ClockIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
    </svg>
);

const EggIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2 7 5l3 3Z" />
        <path d="M14 2l3 3-3 3" />
        <path d="M6.5 7.5 3 12l3.5 4.5" />
        <path d="m17.5 7.5 1.5 4.5-3.5 4.5" />
        <path d="M3 12h18" />
        <path d="M6 12c0 3 2 5 6 5s6-2 6-5" />
    </svg>
);

const ShellIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 3v4" />
        <path d="M15 3v4" />
        <path d="M3 9h18" />
        <path d="m7 12 2 5 2-5" />
        <path d="m11 12 2 5 2-5" />
        <path d="M3.5 20c0-2 2-4 4-4" />
        <path d="M17 20c2-2 4-2 4-2s0 2-1 3" />
    </svg>
);

const CountIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 20V10" />
        <path d="M12 20V4" />
        <path d="M6 20v-6" />
    </svg>
);

const TimerIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 20h20" />
        <path d="M20 4v4" />
        <path d="M4 4v4" />
        <path d="M8 12h8" />
        <circle cx="12" cy="14" r="2" />
    </svg>
);

const HenIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s2-7 7-7 7 2 7 7-2 7-7 7-7-2-7-7Z" />
        <path d="M7 12V7a3 3 0 0 1 6 0v5" />
        <path d="M12 7V4" />
    </svg>
);

const CertificateIcon = (props: { className?: string }) => (
    <svg className={props.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 2 2 9l5 7 7 5 7-5 5-7-1-7Z" />
        <path d="m4 9 3 6 3-6" />
        <path d="M10 16v3" />
        <path d="M14 16v3" />
    </svg>
);
