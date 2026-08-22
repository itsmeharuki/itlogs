import { Head, router } from '@inertiajs/react';
import { ArrowRight, Egg, Package, Search, Truck } from 'lucide-react';
import { useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Button } from '@/components/ui/button';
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
                {/* ── Page header ── */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Distributor
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Batches currently in your custody.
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
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/30 px-5 py-16 text-center dark:bg-yellow-400/5">
                            <span className="flex size-14 items-center justify-center rounded-xl bg-yellow-400">
                                <Truck className="size-7 stroke-[2.5] text-zinc-900" />
                            </span>
                            <div>
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    No batches in custody
                                </p>
                                <p className="mt-1 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                    Go to Available to pick up batches from
                                    farms.
                                </p>
                            </div>
                            <Button
                                onClick={() =>
                                    router.get('/logistics/available')
                                }
                                className="mt-1 rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
                            >
                                <Egg className="size-4" />
                                Browse Available
                                <ArrowRight className="size-4" />
                            </Button>
                        </div>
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
