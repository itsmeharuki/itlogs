import { ChevronDown, Truck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    batch: EggBatch;
    subtitle?: React.ReactNode;
};

export function BatchHistoryCard({ batch, subtitle }: Props) {
    const [expanded, setExpanded] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (!contentRef.current) return;
        if (expanded) {
            setContentHeight(contentRef.current.scrollHeight);
        } else {
            const timer = setTimeout(() => setContentHeight(0), 200);
            return () => clearTimeout(timer);
        }
    }, [expanded]);

    const logs = batch.custody_logs ?? [];
    const farmLogs = logs.filter((l) => l.action === 'MINTED' || l.from_user?.role === 'farm' || l.to_user?.role === 'farm');
    const distLogs = logs.filter((l) => l.from_user?.role === 'logistics' || l.to_user?.role === 'logistics');
    const retailLogs = logs.filter((l) => l.from_user?.role === 'retail' || l.to_user?.role === 'retail');

    const farmHolding = batch.holdings?.find(
        (h) => h.role === 'farm' && h.quantity_trays > 0
    );
    const distHolding = batch.holdings?.find(
        (h) => h.role === 'logistics' && h.quantity_trays > 0
    );
    const retailHolding = batch.holdings?.find(
        (h) => h.role === 'retail' && h.quantity_trays > 0
    );

    return (
        <div className="rounded-2xl border border-zinc-100 bg-white shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50 overflow-hidden">
            {/* ── Header ── */}
            <button
                type="button"
                onClick={() => setExpanded((p) => !p)}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-50/70 active:bg-zinc-50 dark:hover:bg-zinc-800/30 dark:active:bg-zinc-800/40"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-500/10">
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
                    <p className="mt-1 text-[10px] leading-snug text-zinc-900/40 dark:text-zinc-100/40">
                        {batch.egg_grade} · {batch.quantity_trays} trays · Laid{' '}
                        {formatDate(batch.laying_date)}
                    </p>
                </div>
                <span
                    className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg border-2 transition-transform duration-200',
                        expanded
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-100',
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
                    <div className="border-t border-zinc-200 dark:border-zinc-700 my-4"/>
                )}
                <div ref={contentRef} className="px-4 pb-4 pt-3">
                    <div className="flex flex-col gap-5">
                        {/* ════════════════════════════════════════════
                            SECTION 1 — FARM ORIGIN
                        ════════════════════════════════════════════ */}
                        <SectionHeader
                            icon={<FactoryIcon />}
                            title="Farm Origin"
                            subtitle={formatDate(batch.laying_date)}
                        />

                        {batch.farm ? (
                            <FarmCredentials farm={batch.farm} batch={batch} />
                        ) : (
                            <EmptySection>Farm profile not available</EmptySection>
                        )}

                        {/* Farm custody events */}
                        {farmLogs.length > 0 && (
                            <div className="mt-3">
                                <CustodyTimeline logs={farmLogs} farm={batch.farm} hideTitle={true} />
                            </div>
                        )}

                        {/* ════════════════════════════════════════════
                            SECTION 2 — DISTRIBUTOR
                        ════════════════════════════════════════════ */}
                        <SectionHeader
                            icon={<TruckIcon />}
                            title="Distributor"
                            subtitle={
                                distHolding
                                    ? `${distHolding.name} · ${distHolding.quantity_trays} tray${distHolding.quantity_trays !== 1 ? 's' : ''} in custody`
                                    : 'No distributor custody yet'
                            }
                        />

                        <DistributorBlock distHolding={distHolding} distLogs={distLogs} />
                        )

                        {distLogs.length > 0 && (
                            <div className="mt-3">
                                <CustodyTimeline logs={distLogs} />
                            </div>
                        )}

                        {/* ════════════════════════════════════════════
                            SECTION 3 — RETAILER
                        ════════════════════════════════════════════ */}
                        <SectionHeader
                            icon={<StoreIcon />}
                            title="Retailer"
                            subtitle={
                                retailHolding
                                    ? `${retailHolding.name} · ${retailHolding.quantity_trays} tray${retailHolding.quantity_trays !== 1 ? 's' : ''} in stock`
                                    : 'No retailer custody yet'
                            }
                        />

                        <RetailerBlock retailHolding={retailHolding} retailLogs={retailLogs} />
                        )

                        {retailLogs.length > 0 && (
                            <div className="mt-3">
                                <CustodyTimeline logs={retailLogs} />
                            </div>
                        )}

                        {/* ── Show QR action ── */}
                        <div className="flex justify-end pt-1">
                            <ShowBatchQr
                                batch={batch}
                                title="Show QR to customer"
                                description="Display this QR on your screen or download it as a PNG. When a customer scans it, they see the batch's farm-to-shelf history — scanning doesn't change your stock."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Sub-components ────────────────────────────────────────────────────────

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
        <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-orange-500 bg-orange-500 text-white dark:border-orange-400 dark:bg-orange-500/20 dark:text-orange-400">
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
    if (!role) return null;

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

function FarmCredentials({ farm, batch }: { farm: EggBatch['farm']; batch: EggBatch }) {
    if (!farm) return null;
    return (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/40">
            <div className="grid grid-cols-1 gap-y-3">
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
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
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

function DistributorBlock({
    distHolding,
    distLogs,
}: {
    distHolding: import('@/types').Holding | undefined;
    distLogs: EggBatch['custody_logs'];
}) {
    return (
        <div className="rounded-xl border-2 border-orange-500 bg-brand-white p-4 dark:border-orange-400/30 dark:bg-zinc-800/60">
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white dark:bg-orange-500/20">
                    <TruckIcon />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <RoleBadge role="logistics" />
                        <span className="font-cartoon text-base font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                            {distHolding?.name ?? 'No distributor custody yet'}
                        </span>
                    </div>
                    <p className="mt-1 text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                        {distHolding
                            ? `${distHolding.quantity_trays} tray${distHolding.quantity_trays !== 1 ? 's' : ''} in custody`
                            : 'No distributor custody yet'}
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

function RetailerBlock({
    retailHolding,
    retailLogs,
}: {
    retailHolding: import('@/types').Holding | undefined;
    retailLogs: EggBatch['custody_logs'];
}) {
    return (
        <div className="rounded-xl border-2 border-zinc-900 bg-brand-white p-4 dark:border-zinc-100/25 dark:bg-zinc-800/60">
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-zinc-900 dark:bg-yellow-400/20">
                    <StoreIcon />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <RoleBadge role="retail" />
                        <span className="font-cartoon text-base font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                            {retailHolding?.name ?? 'No retailer custody yet'}
                        </span>
                    </div>
                    <p className="mt-1 text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                        {retailHolding
                            ? `${retailHolding.quantity_trays} tray${retailHolding.quantity_trays !== 1 ? 's' : ''} in stock`
                            : 'No retailer custody yet'}
                    </p>
                    {retailLogs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {retailLogs.map((log) => (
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

function StoreIcon() {
    return (
        <svg
            className="size-4 stroke-[2.5] fill-none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path d="M3 8h18M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2M5 8v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M5 8h14M13 12v4M11 12v4" />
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
