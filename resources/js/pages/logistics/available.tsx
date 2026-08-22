import { Head, router } from '@inertiajs/react';
import { ClipboardCheck, Egg, PackageCheck } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { pickup } from '@/routes/logistics/batches';
import type { EggBatch, PaginationMeta } from '@/types';

type Props = {
    available: EggBatch[];
    pagination: PaginationMeta;
};

export default function LogisticsAvailable({ available, pagination }: Props) {
    return (
        <>
            <Head title="Available Batches" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ── Page header ── */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Available at Farms
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Batches waiting for pickup. Scan or tap to take
                            custody.
                        </p>
                    </div>
                </div>

                {/* ── Available list ── */}
                <section>
                    <div className="mb-5 flex items-center gap-2">
                        <PackageCheck className="size-5 stroke-[2.5] text-orange-500" />
                        <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            Available batches
                        </h2>
                        <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                            {pagination.total}
                        </span>
                    </div>

                    {available.length === 0 ? (
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-16 text-center dark:bg-yellow-400/5">
                            <span className="flex size-14 items-center justify-center rounded-xl bg-yellow-400">
                                <Egg className="size-7 stroke-[2.5] text-zinc-900" />
                            </span>
                            <div>
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    No batches available
                                </p>
                                <p className="mt-1 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                    New labels appear here as farms record them.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                                <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                    {available.map((batch) => (
                                        <li
                                            key={batch.id}
                                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {batch.reference_code}
                                                    </p>
                                                    <BatchStatusBadge
                                                        status={batch.status}
                                                    />
                                                </div>
                                                <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                    {batch.farm?.name} ·{' '}
                                                    {batch.egg_grade} ·{' '}
                                                    {batch.quantity_trays} trays
                                                    · Laid{' '}
                                                    {formatDate(
                                                        batch.laying_date,
                                                    )}
                                                </p>
                                            </div>
                                            <Button
                                                size="sm"
                                                className="min-h-[44px] rounded-xl font-sans font-semibold tracking-normal sm:min-h-[36px]"
                                                onClick={() =>
                                                    router.post(
                                                        pickup(batch.id).url,
                                                        {},
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                            >
                                                <ClipboardCheck className="size-4" />
                                                Take
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Pagination meta={pagination} />
                        </>
                    )}
                </section>
            </div>
        </>
    );
}

LogisticsAvailable.layout = {
    breadcrumbs: [
        {
            title: 'Available',
            href: '/logistics/available',
        },
    ],
};
