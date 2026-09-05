import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import type { CustodyLog, DeliveryItem, EggBatch } from '@/types';

type Props = {
    item: DeliveryItem;
    onShowQr?: (batch: EggBatch) => void;
};

/** Expandable delivery card for the receive page. Collapsed shows the
 *  essentials; expanded (arrow-down chevron) reveals full batch
 *  credentials — farm info, batch metadata, custody log, blockchain
 *  record. */
export function ExpandableDeliveryCard({ item, onShowQr }: Props) {
    const [expanded, setExpanded] = useState(false);
    const batch = item.batch;

    if (!batch) {
        return null;
    }

    const counterparty = item.counterparty ?? batch.farm?.name ?? 'Farm';

    return (
        <div
            className="border border-zinc-200 bg-brand-white rounded-2xl overflow-hidden transition-all duration-200 hover:border-orange-200 dark:border-zinc-100/25 dark:bg-zinc-900/50 dark:hover:border-orange-500/30"
        >
            {/* ── Collapsed header (always visible) ── */}
            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="w-full flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-yellow-50/50 dark:hover:bg-yellow-500/5"
            >
                <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2.5">
                    {/* Icon */}
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#18181B"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M3 7h18v13H3z" />
                            <path d="M3 7l6 6 6-6" />
                        </svg>
                    </div>

                    {/* Reference + status */}
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                {batch.reference_code}
                            </p>
                            <BatchStatusBadge status={batch.status} />
                        </div>
                        <p className="mt-1 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                            {counterparty} · {batch.egg_grade} ·{' '}
                            {item.quantity_trays} trays · Expires{' '}
                            {formatDate(batch.expiry_date)}
                        </p>
                    </div>
                </div>

                {/* Right: Show QR button + chevron */}
                <div className="shrink-0 flex items-center gap-2">
                    {onShowQr && batch && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                onShowQr(batch);
                            }}
                            className="shrink-0 rounded-xl border-orange-200 px-2.5 py-1.5 text-xs font-semibold text-orange-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-orange-500/30 dark:text-orange-400 dark:hover:bg-orange-500/10 dark:hover:text-orange-300"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                                <path d="M14 14h3v3" />
                            </svg>
                            Show QR
                        </Button>
                    )}
                    <ChevronDown
                    className={`size-5 shrink-0 stroke-[2.5] text-zinc-900/50 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                    } dark:text-zinc-100/50`}
                    aria-hidden="true"
                />
                </div>
            </button>

            {/* ── Expanded section (arrow-down reveals) ── */}
            {expanded && (
                <div className="border-t border-zinc-100 px-5 py-4 dark:border-white/5">
                    <div className="flex flex-col gap-4">
                        {/* Counterparty / supplier info */}
                        <div>
                            <p className="text-[11px] uppercase tracking-widest font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                                From
                            </p>
                            <p className="mt-0.5 font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                                {counterparty}
                            </p>
                            {batch.farm?.business_name && (
                                <p className="mt-0.5 truncate text-xs text-zinc-900/60 dark:text-zinc-100/60">
                                    {batch.farm.business_name}
                                </p>
                            )}
                        </div>

                        {/* Batch metadata grid */}
                        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                            <DetailLabel label="Batch reference" value={batch.reference_code} />
                            <DetailLabel label="Egg grade" value={batch.egg_grade} />
                            <DetailLabel label="Shell quality" value={batch.shell_quality} />
                            <DetailLabel label="Quantity" value={`${item.quantity_trays} trays · ${batch.total_egg_count} eggs`} />
                            <DetailLabel label="Laying date" value={formatDate(batch.laying_date)} />
                            <DetailLabel label="Expires" value={formatDate(batch.expiry_date)} />
                            <DetailLabel label="Shelf life" value={`${batch.shelf_life_days} days`} />
                            <DetailLabel label="Laying time" value={batch.laying_time_batch} />
                            <DetailLabel label="Farm ID" value={batch.farm_id} />
                            <DetailLabel label="Coop number" value={batch.coop_number} />
                            <DetailLabel label="Flock ID" value={batch.flock_id} />
                            <DetailLabel label="Hen age" value={`${batch.hen_age_weeks} weeks`} />
                            <DetailLabel label="Health cert" value={batch.health_cert_no} />
                            <DetailLabel label="Status" value={batch.status} />
                        </div>

                        {/* Custody log / history */}
                        {batch.custody_logs.length > 0 && (
                            <div>
                                <p className="text-[11px] uppercase tracking-widest font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                                    Custody log
                                </p>
                                <ul className="mt-2 space-y-2">
                                    {batch.custody_logs.map((log: CustodyLog) => (
                                        <li
                                            key={log.id}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2 text-xs dark:bg-zinc-800/40"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                                    {log.action === 'MINTED'
                                                        ? 'Batch created'
                                                        : log.action === 'ACCEPTED'
                                                        ? 'Received'
                                                        : log.action === 'REJECTED'
                                                        ? 'Rejected'
                                                        : log.action === 'RECALLED'
                                                        ? 'Recalled'
                                                        : log.action}
                                                </p>
                                                <p className="mt-0.5 text-zinc-900/50 dark:text-zinc-100/50">
                                                    {log.from_user ? `From ${log.from_user.name}` : ''}{' '}
                                                    {log.to_user ? `→ ${log.to_user.name}` : ''}
                                                    {log.quantity_trays > 0 ? ` · ${log.quantity_trays} trays` : ''}
                                                    {log.vehicle_plate_no ? ` · ${log.vehicle_plate_no}` : ''}
                                                    {log.temperature_celsius !== null ? ` · ${log.temperature_celsius}°C` : ''}
                                                    {log.humidity_percentage !== null ? ` · ${log.humidity_percentage}%` : ''}
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-zinc-900/40 dark:text-zinc-100/40">
                                                {formatDate(log.created_at)}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Blockchain info */}
                        {batch.besu_tx_hash && (
                            <div className="rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2.5 dark:bg-zinc-800/40">
                                <p className="text-[11px] uppercase tracking-widest font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                                    Blockchain record
                                </p>
                                <p className="mt-1 font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100 break-all">
                                    {batch.besu_tx_hash}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onShowQr?.(batch);
                                    }}
                                    className="mt-2 shrink-0 rounded-xl border-orange-200 px-2.5 py-1.5 text-xs font-semibold text-orange-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-orange-500/30 dark:text-orange-400 dark:hover:bg-orange-500/10 dark:hover:text-orange-300"
                                >
                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect x="3" y="3" width="7" height="7" rx="1" />
                                        <rect x="14" y="3" width="7" height="7" rx="1" />
                                        <rect x="3" y="14" width="7" height="7" rx="1" />
                                        <path d="M14 14h3v3" />
                                    </svg>
                                    View QR
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/** Single metadata row inside the expanded card. */
function DetailLabel({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="flex flex-col gap-0.5">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-zinc-900/40 dark:text-zinc-100/40">
                {label}
            </p>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                {value}
            </p>
        </div>
    );
}
