import { ChevronDown, Truck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { cn, formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    batch: EggBatch;
    /** Role-specific label shown below the batch code */
    subtitle?: React.ReactNode;
};

export function BatchHistoryCard({ batch, subtitle }: Props) {
    const [expanded, setExpanded] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

    // Measure the expanded content height for smooth transition
    useEffect(() => {
        if (!contentRef.current) {
            return;
        }

        if (expanded) {
            setContentHeight(contentRef.current.scrollHeight);
        } else {
            // Reset after transition completes — content will be removed by
            // the parent conditional, but we need the height to animate to 0.
            const timer = setTimeout(() => setContentHeight(0), 200);
            return () => clearTimeout(timer);
        }
    }, [expanded]);

    return (
        <div className="rounded-2xl border border-zinc-100 bg-white shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50 overflow-hidden">
            {/* Header — tap to expand */}
            <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-50/70 active:bg-zinc-50 dark:hover:bg-zinc-800/30 dark:active:bg-zinc-800/40"
            >
                {/* Icon */}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-500/10">
                    <Truck className="size-5 stroke-[2.5] text-orange-600 dark:text-orange-400" />
                </span>

                {/* Content */}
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

                {/* Chevron */}
                <span
                    className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg border-2 transition-transform duration-200',
                        expanded
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-100',
                    )}
                >
                    <ChevronDown className={cn('size-4 transition-transform duration-200', expanded && 'rotate-180')} />
                </span>
            </button>

            {/* Expandable detailed section — smooth height transition */}
            <div
                className="overflow-hidden transition-all duration-200 ease-out"
                style={{
                    height: expanded ? `${contentHeight}px` : '0px',
                }}
            >
                <div ref={contentRef} className="px-4 pb-4 pt-3">
                    <div className="flex flex-col gap-4">
                        {/* ── Custody timeline ── */}
                        {batch.custody_logs && batch.custody_logs.length > 0 ? (
                            <CustodyTimeline
                                logs={batch.custody_logs}
                                farm={batch.farm ?? undefined}
                            />
                        ) : (
                            <div className="py-5 text-center">
                                <p className="text-xs font-medium uppercase tracking-widest text-zinc-900/40 dark:text-zinc-100/40">
                                    No scan history yet
                                </p>
                                <p className="mt-1 text-[10px] text-zinc-900/30 dark:text-zinc-100/30">
                                    Tap the batch header to expand · scan a batch to add history
                                </p>
                            </div>
                        )}

                        {/* ── Batch metadata — same card style as custody timeline ── */}
                        <div className="grid grid-cols-2 gap-3">
                            <MetadataBadge label="Egg Grade" value={batch.egg_grade} />
                            <MetadataBadge label="Shell Quality" value={batch.shell_quality} />
                            <MetadataBadge label="Quantity" value={`${batch.quantity_trays} trays · ${batch.total_egg_count} eggs`} />
                            <MetadataBadge label="Laying Date" value={formatDate(batch.laying_date)} />
                            <MetadataBadge label="Laying Time" value={batch.laying_time_batch} />
                            <MetadataBadge label="Expires" value={formatDate(batch.expiry_date)} />
                            <MetadataBadge label="Shelf Life" value={`${batch.shelf_life_days} days`} />
                            <MetadataBadge label="Farm" value={batch.farm?.name ?? 'Unknown'} />
                            <MetadataBadge label="Flock ID" value={batch.flock_id} />
                            <MetadataBadge label="Coop No." value={batch.coop_number} />
                        </div>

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

/**
 * Metadata badge — same card-like style as custody timeline nodes so the
 * expanded history section reads as one consistent surface, not two separate
 * components glued together.
 */
function MetadataBadge({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="flex flex-col gap-1 rounded-xl border-2 border-zinc-900 bg-brand-white px-3 py-2.5 dark:border-zinc-100/25 dark:bg-zinc-800/60">
            <p className="text-[10px] font-pixel tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                {label}
            </p>
            <p className="text-sm font-bold tracking-wide text-zinc-900 dark:text-zinc-100">
                {value}
            </p>
        </div>
    );
}
