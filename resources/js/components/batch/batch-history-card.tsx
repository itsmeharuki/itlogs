import { ChevronDown, ChevronUp, Truck } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { CustodyTimeline } from '@/components/batch/custody-timeline';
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

            {/* Expandable timeline */}
            {expanded && (
                <div className="border-t border-zinc-100 px-3.5 pb-3.5 pt-3 dark:border-zinc-700/50">
                    {batch.custody_logs && batch.custody_logs.length > 0 ? (
                        <CustodyTimeline logs={batch.custody_logs} />
                    ) : (
                        <p className="py-4 text-center text-xs text-zinc-900/40 dark:text-zinc-100/40">
                            No scan history yet
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
