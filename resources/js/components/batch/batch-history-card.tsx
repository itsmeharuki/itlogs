import { Package } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    batch: EggBatch;
    subtitle?: React.ReactNode;
};

export function BatchHistoryCard({ batch, subtitle }: Props) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-[0_8px_30px_-18px_rgba(234,88,12,0.45)] dark:border-orange-400/15 dark:bg-zinc-800/50">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-500 text-white shadow-sm dark:border-orange-400/20 dark:bg-orange-500/20 dark:text-orange-300">
                <Package className="size-5 stroke-[2.5]" />
            </span>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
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
                    {batch.egg_grade} grade{' '}
                    <span className="text-orange-500">•</span>{' '}
                    {batch.quantity_trays} trays{' '}
                    <span className="text-orange-500">•</span> Laid{' '}
                    {formatDate(batch.laying_date)}
                </p>
            </div>
        </div>
    );
}
