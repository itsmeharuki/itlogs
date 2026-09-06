import { ChevronDown, ChevronRight, QrCode, Truck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { cn, formatDate } from '@/lib/utils';
import type { EggBatch, Holding } from '@/types';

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

        const updateHeight = () => {
            setContentHeight(expanded ? contentRef.current?.scrollHeight ?? 0 : 0);
        };

        updateHeight();

        const observer = new ResizeObserver(updateHeight);
        observer.observe(contentRef.current);

        return () => observer.disconnect();
    }, [expanded]);

    return (
        <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-[0_8px_30px_-18px_rgba(234,88,12,0.45)] dark:border-orange-400/15 dark:bg-zinc-800/50">
            {/* ── Header ── */}
            <button
                type="button"
                onClick={() => setExpanded((p) => !p)}
                className="flex w-full items-center gap-3 border-b border-orange-100/80 bg-gradient-to-r from-orange-50/70 via-white to-yellow-50/50 p-4 text-left transition-colors hover:from-orange-100/70 hover:to-yellow-100/60 active:bg-orange-50 dark:border-white/[0.06] dark:from-orange-500/10 dark:via-zinc-800/50 dark:to-yellow-400/5 dark:hover:from-orange-500/15"
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-500 text-white shadow-sm dark:border-orange-400/20 dark:bg-orange-500/20 dark:text-orange-300">
                    <Truck className="size-5 stroke-[2.5] text-white dark:text-orange-300" />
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
                        <TraceTree batch={batch} />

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

function TraceTree({ batch }: { batch: EggBatch }) {
    const distributorLogs = (batch.custody_logs ?? []).filter(
        (log) =>
            log.action === 'ACCEPTED' &&
            log.from_user?.role === 'farm' &&
            log.to_user?.role === 'logistics',
    );
    const distributor = batch.holdings?.find((holding) => holding.role === 'logistics');

    return (
        <div className="rounded-xl border border-orange-100 bg-white/80 p-4 shadow-sm dark:border-orange-400/15 dark:bg-zinc-900/20">
            <TreeNode
                icon={<FactoryIcon />}
                label="Farm origin"
                summary={batch.farm?.name ?? 'Farm credentials'}
                accent="orange"
            >
                {batch.farm ? (
                    <FarmCredentialList farm={batch.farm} batch={batch} />
                ) : (
                    <EmptySection>Farm profile not available.</EmptySection>
                )}
            </TreeNode>

            <div className="ml-4 flex h-9 items-center border-l-2 border-dashed border-orange-300 pl-5 dark:border-orange-400/30">
                <span className="rounded-full bg-yellow-100 px-2 py-1 text-[9px] font-bold tracking-[0.16em] text-orange-700 uppercase dark:bg-yellow-400/15 dark:text-yellow-300">
                    handoff recorded
                </span>
            </div>

            <TreeNode
                icon={<Truck className="size-4 stroke-[2.5]" />}
                label="Distributor"
                summary={distributor?.name ?? 'Distributor credentials'}
                accent="yellow"
            >
                <DistributorBlock distHolding={distributor} distLogs={distributorLogs} />
            </TreeNode>
        </div>
    );
}

function TreeNode({
    icon,
    label,
    summary,
    accent,
    children,
}: {
    icon: React.ReactNode;
    label: string;
    summary: string;
    accent: 'orange' | 'yellow';
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);

    return (
        <section className="relative">
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                className="mb-2 flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-orange-50 dark:hover:bg-orange-500/10"
                aria-expanded={open}
            >
                <span
                    className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg border text-zinc-900 shadow-sm',
                        accent === 'orange'
                            ? 'border-orange-500 bg-orange-500 text-white'
                            : 'border-yellow-500 bg-yellow-400',
                    )}
                >
                    {icon}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold tracking-[0.16em] text-zinc-900 uppercase dark:text-zinc-100">
                        {label}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                        {summary}
                    </span>
                </span>
                {open ? (
                    <ChevronDown className="size-4 shrink-0 text-orange-500" />
                ) : (
                    <ChevronRight className="size-4 shrink-0 text-orange-500" />
                )}
            </button>
            {open && (
                <div className="ml-4 border-l-2 border-orange-200 pl-5 dark:border-orange-400/20">
                    {children}
                </div>
            )}
        </section>
    );
}

function FarmCredentialList({ farm, batch }: { farm: NonNullable<EggBatch['farm']>; batch: EggBatch }) {
    const rows = [
        { icon: <BusinessIcon />, label: 'Business name', value: farm.business_name ?? '-' },
        { icon: <UserIcon />, label: 'Farmer', value: farm.name ?? '-' },
        {
            icon: <MapPinIcon />,
            label: 'Location',
            value: [farm.region, farm.province, farm.city, farm.barangay].filter(Boolean).join(', ') || '-',
        },
        { icon: <PhoneIcon />, label: 'Mobile', value: farm.mobile ?? '-' },
        { icon: <EnvelopeIcon />, label: 'Email', value: farm.business_email ?? '-' },
        { icon: <PackageIcon />, label: 'Flock ID', value: batch.flock_id },
        { icon: <CoopIcon />, label: 'Coop no.', value: batch.coop_number },
        { icon: <CalendarIcon />, label: 'Laying date', value: formatDate(batch.laying_date) },
        { icon: <ClockIcon />, label: 'Laying time', value: batch.laying_time_batch },
        { icon: <EggIcon />, label: 'Egg grade', value: batch.egg_grade },
        { icon: <ShellIcon />, label: 'Shell quality', value: batch.shell_quality },
        {
            icon: <CountIcon />,
            label: 'Quantity',
            value: `${batch.quantity_trays} trays · ${batch.total_egg_count} eggs`,
        },
        { icon: <ClockIcon />, label: 'Expires', value: formatDate(batch.expiry_date) },
        { icon: <TimerIcon />, label: 'Shelf life', value: `${batch.shelf_life_days} days` },
        { icon: <HenIcon />, label: 'Hen age', value: `${batch.hen_age_weeks} weeks` },
        { icon: <CertificateIcon />, label: 'Health cert no.', value: batch.health_cert_no },
    ];

    return (
        <div className="overflow-hidden rounded-xl border border-orange-100 bg-white dark:border-orange-400/15 dark:bg-zinc-900/20">
            {rows.map((row) => (
                <div
                    key={row.label}
                    className="grid grid-cols-[1.25rem_minmax(7rem,0.8fr)_minmax(0,1.5fr)] items-center gap-3 border-b border-orange-100 px-3 py-2.5 last:border-0 dark:border-white/[0.06]"
                >
                    <span className="flex size-5 items-center justify-center text-orange-500">
                        {row.icon}
                    </span>
                    <span className="truncate text-[10px] font-bold tracking-[0.08em] text-zinc-900/50 uppercase dark:text-zinc-100/50">
                        {row.label}
                    </span>
                    <span className="min-w-0 truncate text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {row.value}
                    </span>
                </div>
            ))}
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
        <div className="rounded-xl border border-orange-100 bg-orange-50/30 p-3 dark:border-orange-400/15 dark:bg-zinc-900/20">
            <div className="grid grid-cols-1 divide-y divide-orange-100 dark:divide-white/[0.06] [&>div]:flex [&>div]:items-center [&>div]:gap-3 [&>div]:py-2.5 [&>div>div]:flex [&>div>div]:min-w-0 [&>div>div]:flex-1 [&>div>div]:items-center [&>div>div]:justify-between [&>div>div]:gap-3 [&>div>div>p:last-child]:text-right [&>div>svg]:mt-0 [&>div>svg]:size-4 [&>div>svg]:shrink-0 [&>div>svg]:text-orange-500 [&_p:first-child]:shrink-0">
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
                <div className="col-span-full grid grid-cols-1 divide-y divide-orange-100 border-t border-orange-100 pt-2 dark:divide-white/[0.06] dark:border-white/[0.06] [&>div]:flex [&>div]:items-center [&>div]:gap-3 [&>div]:py-2.5 [&>div>div]:flex [&>div>div]:min-w-0 [&>div>div]:flex-1 [&>div>div]:items-center [&>div>div]:justify-between [&>div>div]:gap-3 [&>div>div>p:last-child]:text-right [&>div>svg]:mt-0 [&>div>svg]:size-4 [&>div>svg]:shrink-0 [&>div>svg]:text-orange-500 [&_p:first-child]:shrink-0">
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
    distHolding: Holding | undefined;
    distLogs: EggBatch['custody_logs'];
}) {
    const distributorUser = distLogs.find(
        (log) => log.to_user?.role === 'logistics',
    )?.to_user;
    const distributorName = distHolding?.name ?? distributorUser?.name;
    const distributorQuantity =
        distHolding?.quantity_trays ?? distLogs[0]?.quantity_trays ?? 0;

    if (!distributorName) {
        return (
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-orange-200 bg-orange-50/60 px-4 py-3 dark:border-orange-400/20 dark:bg-orange-500/5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-zinc-900">
                    <Truck className="size-4 stroke-[2.5]" />
                </span>
                <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">No distributor custody yet</p>
                    <p className="text-xs text-zinc-900/55 dark:text-zinc-100/55">The handoff will appear here once recorded.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50/70 p-4 shadow-sm dark:border-yellow-400/20 dark:bg-yellow-400/5">
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-zinc-900 shadow-sm">
                    <Truck className="size-4 stroke-[2.5]" />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-orange-500 px-2 py-1 text-[9px] font-bold tracking-[0.14em] text-white uppercase">
                            logistics
                        </span>
                        <span className="font-cartoon text-base font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                            {distributorName}
                        </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        {distributorQuantity} tray{distributorQuantity !== 1 ? 's' : ''} received
                    </p>
                    {distLogs.length > 0 && (
                        <div className="mt-3 flex items-center gap-2 rounded-lg border border-yellow-200 bg-white/70 px-3 py-2 text-xs dark:border-yellow-400/15 dark:bg-zinc-900/20">
                            <Truck className="size-4 shrink-0 stroke-[2.5] text-orange-500" />
                            {distLogs.map((log) => (
                                <span
                                    key={log.id}
                                    className="min-w-0 truncate font-semibold text-zinc-900 dark:text-zinc-100"
                                >
                                    {log.quantity_trays > 0 &&
                                        `${log.quantity_trays} TRAY${log.quantity_trays !== 1 ? 'S' : ''} `}
                                    {log.from_user?.name} to {log.to_user?.name}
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
