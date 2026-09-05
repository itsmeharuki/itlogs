import { ChevronDown, ChevronUp, Truck, QrCode } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { Button } from '@/components/ui/button';
import { cn, formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    batch: EggBatch;
    /** Role-specific label shown below the batch code */
    subtitle?: React.ReactNode;
};

export function BatchHistoryCard({ batch, subtitle }: Props) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="rounded-2xl border border-zinc-100 bg-white shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
            {/* Header — tap to expand */}
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center gap-3 p-3.5 text-left transition-colors active:bg-zinc-50 dark:active:bg-zinc-800/30"
            >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                    <Truck className="size-[18px] text-orange-500" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {batch.reference_code}
                        </p>
                        <BatchStatusBadge status={batch.status} />
                    </div>
                    {subtitle && (
                        <p className="mt-0.5 truncate text-[11px] text-zinc-900/50 dark:text-zinc-100/50">
                            {subtitle}
                        </p>
                    )}
                    <p className="mt-0.5 text-[10px] text-zinc-900/40 dark:text-zinc-100/40">
                        {batch.egg_grade} · {batch.quantity_trays} trays · Laid{' '}
                        {formatDate(batch.laying_date)}
                    </p>
                </div>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-700">
                    {expanded ? (
                        <ChevronUp className="size-4 text-zinc-500" />
                    ) : (
                        <ChevronDown className="size-4 text-zinc-500" />
                    )}
                </span>
            </button>

            {/* Expandable detailed section */}
            {expanded && (
                <div className="border-t border-zinc-100 px-3.5 pb-3.5 pt-3 dark:border-zinc-700/50">
                    <div className="flex flex-col gap-4">
                        {/* ── Custody timeline ── */}
                        {batch.custody_logs && batch.custody_logs.length > 0 ? (
                            <CustodyTimeline logs={batch.custody_logs} />
                        ) : (
                            <p className="py-4 text-center text-xs text-zinc-900/40 dark:text-zinc-100/40">
                                No scan history yet
                            </p>
                        )}

                        {/* ── Batch metadata (detailed) ── */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            <DetailMeta label="Egg grade" value={batch.egg_grade} />
                            <DetailMeta label="Shell quality" value={batch.shell_quality} />
                            <DetailMeta label="Quantity" value={`${batch.quantity_trays} trays · ${batch.total_egg_count} eggs`} />
                            <DetailMeta label="Laying date" value={formatDate(batch.laying_date)} />
                            <DetailMeta label="Laying time" value={batch.laying_time_batch} />
                            <DetailMeta label="Expires" value={formatDate(batch.expiry_date)} />
                            <DetailMeta label="Shelf life" value={`${batch.shelf_life_days} days`} />
                            <DetailMeta label="Farm" value={batch.farm?.name ?? 'Unknown'} />
                            <DetailMeta label="Flock ID" value={batch.flock_id} />
                            <DetailMeta label="Coop" value={batch.coop_number} />
                        </div>

                        {/* ── Show QR action (consistent with inventory) ── */}
                        <div className="flex justify-end">
                            <ShowBatchQr
                                batch={batch}
                                title="Show QR to customer"
                                description="Display this QR on your screen or download it as a PNG. When a customer scans it, they see the batch's farm-to-shelf history — scanning doesn't change your stock."
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/** Single metadata row inside the expanded card. */
function DetailMeta({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="flex flex-col gap-0.5">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                {label}
            </p>
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {value}
            </p>
        </div>
    );
}
