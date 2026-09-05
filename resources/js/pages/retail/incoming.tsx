import { Head } from '@inertiajs/react';
import { Package, PackageCheck, QrCode, Search, Truck } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { VerifyModal } from '@/components/verification/verify-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { EggBatch, PaginationMeta } from '@/types';

type DeliveryItem = {
    batch: EggBatch | null;
    moved_at: string | null;
    counterparty: string | null;
    quantity_trays: number;
};

type Props = {
    incoming: DeliveryItem[];
    pagination: PaginationMeta;
};

export default function RetailIncoming({ incoming, pagination }: Props) {
    const [search, setSearch] = useState('');
    const [verifyOpen, setVerifyOpen] = useState(false);

    const filtered = incoming.filter((item) => {
        if (!search.trim()) {
            return true;
        }

        const q = search.toLowerCase();
        const batch = item.batch;

        return (
            batch?.reference_code.toLowerCase().includes(q) ||
            batch?.egg_grade?.toLowerCase().includes(q) ||
            item.counterparty?.toLowerCase().includes(q)
        );
    });

    return (
        <>
            <Head title="Receive" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ── Desktop header ── */}
                <div className="hidden flex-col gap-4 md:flex">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                                Receive
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                Batches you've received. A delivery only shows
                                here after you scan its QR label — scan a new one
                                to bring in another batch.
                            </p>
                        </div>
                        <Button
                            onClick={() => setVerifyOpen(true)}
                            className="rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
                        >
                            <QrCode className="size-4" />
                            Scan QR
                        </Button>
                    </div>
                </div>

                {/* ── Mobile header ── */}
                <div className="flex flex-col gap-4 md:hidden">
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
                                        Receive
                                    </p>
                                    <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                        {pagination.total} delivery
                                        {pagination.total !== 1 ? 'ies' : ''} received
                                        {pagination.total === 0 ? ' — scan a QR to receive' : ''}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Deliveries list ── */}
                <section>
                    <div className="mb-5 flex items-center gap-2">
                        <PackageCheck className="size-5 stroke-[2.5] text-orange-500" />
                        <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            Received batches
                        </h2>
                        <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                            {pagination.total}
                        </span>
                    </div>

                    {incoming.length === 0 ? (
                        <EmptyState
                            title="No deliveries received yet"
                            description="Scan a supplier's QR code and the batch lands on your shelf instantly — no manual receive needed."
                            action={
                                <Button
                                    onClick={() => setVerifyOpen(true)}
                                    className="rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
                                >
                                    <QrCode className="size-4" />
                                    Scan QR
                                </Button>
                            }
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
                                        placeholder="Search reference, supplier..."
                                        className="rounded-xl border border-zinc-200 bg-brand-white pl-10 font-sans text-sm text-zinc-900 placeholder:text-zinc-900/40 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                    />
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white dark:border-zinc-100/25">
                                <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                    {filtered.length === 0 ? (
                                        <li className="px-5 py-10 text-center">
                                            <p className="text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                                No deliveries match "{search}"
                                            </p>
                                        </li>
                                    ) : (
                                        filtered.map((item) => {
                                            const batch = item.batch;

                                            if (!batch) {
                                                return null;
                                            }

                                            return (
                                                <li
                                                    key={`${batch.id}-${item.moved_at ?? batch.id}`}
                                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                                                                <Package className="size-3.5 text-zinc-900" />
                                                            </span>
                                                            <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                                {batch.reference_code}
                                                            </p>
                                                            <BatchStatusBadge status={batch.status} />
                                                        </div>
                                                        <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                            {item.counterparty
                                                                ? `From ${item.counterparty}`
                                                                : 'From the farm'}{' '}
                                                            · {batch.egg_grade} ·{' '}
                                                            {item.quantity_trays} trays · Expires{' '}
                                                            {formatDate(batch.expiry_date)}
                                                        </p>
                                                        <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-900/40 dark:text-zinc-100/40">
                                                            <Truck className="size-3" />
                                                            Received{' '}
                                                            {item.moved_at
                                                                ? formatDate(item.moved_at)
                                                                : formatDate(batch.created_at)}
                                                        </p>
                                                    </div>
                                                    <div className="shrink-0">
                                                        <ShowBatchQr
                                                            batch={batch}
                                                            title="Show QR to customer"
                                                            description="Display this QR on your screen or download it as a PNG. When a customer scans it, they see the batch's farm-to-shelf history — scanning doesn't change your stock."
                                                        />
                                                    </div>
                                                </li>
                                            );
                                        })
                                    )}
                                </ul>
                            </div>
                            <Pagination meta={pagination} />
                        </>
                    )}
                </section>
            </div>

            {/* Verify / Scan QR Modal — same as sidebar's "Verify a Batch" */}
            <VerifyModal open={verifyOpen} onOpenChange={setVerifyOpen} />
        </>
    );
}

RetailIncoming.layout = {
    breadcrumbs: [
        {
            title: 'Receive',
            href: '/retail/incoming',
        },
    ],
};
