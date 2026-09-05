import { Head } from '@inertiajs/react';
import { Package, Search, Truck } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { EmptyState } from '@/components/common/empty-state';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    myCustody: EggBatch[];
};

export default function LogisticsIndex({ myCustody }: Props) {
    const [search, setSearch] = useState('');

    const filtered = myCustody.filter((batch) => {
        if (!search.trim()) {
            return true;
        }

        const q = search.toLowerCase();

        return (
            batch.reference_code.toLowerCase().includes(q) ||
            batch.farm?.name?.toLowerCase().includes(q) ||
            batch.egg_grade?.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head title="Distributor" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ═══════════════════════════════════════════════════════════
                    DESKTOP LAYOUT — hidden on mobile
                ═══════════════════════════════════════════════════════════ */}
                <div className="hidden flex-col gap-8 md:flex md:gap-10">
                    {/* ── Page header ── */}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                Distributor
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Batches currently in your custody. Scan a farm's
                                QR label to take custody — the sidebar's "Verify
                                a Batch" opens the scanner.
                            </p>
                        </div>
                    </div>

                    {/* ── In my custody ── */}
                    <section>
                        <div className="mb-5 flex items-center gap-2">
                            <Truck className="size-5 stroke-[2.5] text-orange-500" />
                            <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                In your custody
                            </h2>
                            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                                {myCustody.length}
                            </span>
                        </div>

                        {myCustody.length === 0 ? (
                            <EmptyState
                                title="No batches in custody"
                                description="Scan a farm's QR code to take custody of their batch."
                            />
                        ) : (
                            <>
                                {/* Search */}
                                <div className="mb-4">
                                    <div className="relative w-full sm:max-w-xs">
                                        <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50" />
                                        <Input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            placeholder="Search reference, farm..."
                                            className="rounded-xl border border-zinc-200 bg-brand-white pl-10 font-sans text-sm text-zinc-900 placeholder:text-zinc-900/40 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                        />
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white dark:border-zinc-100/25">
                                    <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                        {filtered.length === 0 ? (
                                            <li className="px-5 py-10 text-center">
                                                <p className="text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                                    No batches match "{search}"
                                                </p>
                                            </li>
                                        ) : (
                                            filtered.map((batch) => (
                                                <li
                                                    key={batch.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                                                <Package className="size-3.5 text-zinc-900" />
                                                            </span>
                                                            <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                                {
                                                                    batch.reference_code
                                                                }
                                                            </p>
                                                            <BatchStatusBadge
                                                                status={
                                                                    batch.status
                                                                }
                                                            />
                                                        </div>
                                                        <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                            From {batch.farm?.name}{' '}
                                                            · {batch.egg_grade} ·{' '}
                                                            {batch.quantity_trays}{' '}
                                                            trays ·{' '}
                                                            {batch.total_egg_count.toLocaleString()}{' '}
                                                            eggs
                                                        </p>
                                                        <p className="mt-1 text-xs text-zinc-900/40 dark:text-zinc-100/40">
                                                            Laid{' '}
                                                            {formatDate(
                                                                batch.laying_date,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="hidden text-xs font-medium text-zinc-900/50 sm:inline dark:text-zinc-100/50">
                                                            Awaiting retailer
                                                        </span>
                                                        <ShowBatchQr
                                                            batch={batch}
                                                            title="Scan to Receive"
                                                            description="Show this to the retailer — they scan it with their itLogs scanner to receive the delivery. The batch only leaves your stock when they approve."
                                                        />
                                                    </div>
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>
                            </>
                        )}
                    </section>
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    MOBILE LAYOUT (< 768px)
                ═══════════════════════════════════════════════════════════ */}
                <div className="flex flex-col gap-4 md:hidden">
                    {/* ── Hero Title & Banner Card ── */}
                    <div>
                        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                            <div className="flex items-start gap-4">
                                <img
                                    src="/images/mascot.png"
                                    alt="ItLogs Mascot"
                                    className="size-20 shrink-0 drop-shadow-md"
                                />
                                <div className="min-w-0 flex-1 pt-1">
                                    <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                        In Your Custody
                                    </p>
                                    <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                        {myCustody.length} batch{myCustody.length !== 1 ? 'es' : ''} awaiting delivery
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Custody list ── */}
                    {myCustody.length === 0 ? (
                        <EmptyState
                            title="No batches in custody"
                            description="Scan a farm's QR code to take custody of their batch."
                            variant="compact"
                        />
                    ) : (
                        <>
                            {/* Search */}
                            <div className="rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                                <div className="relative">
                                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-900/40" />
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search reference, farm..."
                                        className="rounded-xl border-zinc-200 bg-zinc-50 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5">
                                {filtered.length === 0 ? (
                                    <div className="rounded-2xl border border-zinc-100 bg-white p-5 text-center shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50">
                                        <p className="text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                            No batches match "{search}"
                                        </p>
                                    </div>
                                ) : (
                                    filtered.map((batch) => (
                                        <div
                                            key={batch.id}
                                            className="flex items-center justify-between rounded-2xl border border-zinc-100 bg-white p-3.5 shadow-sm dark:border-white/[0.06] dark:bg-zinc-800/50"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                                                        <Package className="size-[18px] text-orange-500" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                                {batch.reference_code}
                                                            </p>
                                                            <BatchStatusBadge
                                                                status={batch.status}
                                                            />
                                                        </div>
                                                        <p className="mt-0.5 truncate text-[11px] text-zinc-900/50 dark:text-zinc-100/50">
                                                            From {batch.farm?.name} · {batch.egg_grade} · {batch.quantity_trays} trays
                                                        </p>
                                                        <p className="mt-0.5 text-[10px] text-zinc-900/40 dark:text-zinc-100/40">
                                                            Laid {formatDate(batch.laying_date)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <ShowBatchQr
                                                batch={batch}
                                                title="Scan to Receive"
                                                description="Show this to the retailer — they scan it with their itLogs scanner to receive the delivery. The batch only leaves your stock when they approve."
                                            />
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

LogisticsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Distributor',
            href: '/logistics',
        },
    ],
};