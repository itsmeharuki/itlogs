import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 border-b border-dashed border-zinc-900/20 py-2 last:border-none dark:border-zinc-100/10">
            <dt className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                {label}
            </dt>
            <dd className="font-pixel text-base tracking-wide text-zinc-900 dark:text-zinc-100">
                {children}
            </dd>
        </div>
    );
}

export function BatchDetail({ batch }: { batch: EggBatch }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="w-full">
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-brand-white px-4 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-yellow-50 dark:border-white/10 dark:bg-zinc-800/50 dark:text-zinc-100 dark:hover:bg-yellow-400/10"
            >
                <span className="font-cartoon tracking-wide">
                    Batch Details
                </span>
                <ChevronDown
                    className={`size-4 shrink-0 text-zinc-900/50 transition-transform duration-200 dark:text-zinc-100/50 ${
                        expanded ? 'rotate-180' : ''
                    }`}
                />
            </button>

            <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expanded
                        ? 'mt-3 max-h-[800px] opacity-100'
                        : 'max-h-0 opacity-0'
                }`}
            >
                <dl className="divide-y divide-dashed divide-zinc-900/20 dark:divide-zinc-100/10">
                    <Row label="Batch Code">{batch.reference_code}</Row>
                    <Row label="Flock">{batch.flock_id}</Row>
                    <Row label="Coop / Shed">{batch.coop_number}</Row>
                    <Row label="Hen Age">{batch.hen_age_weeks} weeks</Row>
                    <Row label="Health Cert">{batch.health_cert_no}</Row>
                    <Row label="Laying Date">
                        {formatDate(batch.laying_date)}
                    </Row>
                    <Row label="Harvest Time">{batch.laying_time_batch}</Row>
                    <Row label="Egg Grade">{batch.egg_grade}</Row>
                    <Row label="Shell Quality">
                        {batch.shell_quality.replace('GRADE_', 'Grade ')}
                    </Row>
                    <Row label="Quantity">{batch.quantity_trays} trays</Row>
                    <Row label="Total Eggs">
                        {batch.total_egg_count.toLocaleString()}
                    </Row>
                    <Row label="Expiry">{formatDate(batch.expiry_date)}</Row>
                    <Row label="Shelf Life">{batch.shelf_life_days} days</Row>
                </dl>
            </div>
        </div>
    );
}
