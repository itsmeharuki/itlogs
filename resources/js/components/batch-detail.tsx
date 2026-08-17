import type { ReactNode } from 'react';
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
    return (
        <dl className="divide-y divide-dashed divide-zinc-900/20 dark:divide-zinc-100/10">
            <Row label="Batch Code">{batch.reference_code}</Row>
            <Row label="Flock">{batch.flock_id}</Row>
            <Row label="Coop / Shed">{batch.coop_number}</Row>
            <Row label="Hen Age">{batch.hen_age_weeks} weeks</Row>
            <Row label="Health Cert">{batch.health_cert_no}</Row>
            <Row label="Laying Date">{formatDate(batch.laying_date)}</Row>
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
    );
}
