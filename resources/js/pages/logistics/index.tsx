import { Head, Link } from '@inertiajs/react';
import { PackageCheck, QrCode, Truck } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { scan } from '@/routes/logistics';
import { show } from '@/routes/logistics/batches';
import type { EggBatch, PaginationMeta } from '@/types';

type Props = {
    available: EggBatch[];
    pagination: PaginationMeta;
    myCustody: EggBatch[];
};

export default function LogisticsIndex({ available, pagination, myCustody }: Props) {
    return (
        <>
            <Head title="Logistics Dashboard" />

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow="LOGISTICS MODULE"
                    title="Logistics Dashboard"
                    description="Scan tray labels, log environmental metrics, and sign custody."
                    actions={
                        <Button asChild size="lg">
                            <Link href={scan()}>
                                <QrCode className="size-5 stroke-[2.5]" />
                                Scan &amp; Sign
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="size-5 stroke-[2.5]" />
                                In My Custody
                            </CardTitle>
                            <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                {myCustody.length} ACTIVE
                            </span>
                        </CardHeader>
                        <CardContent>
                            {myCustody.length === 0 && (
                                <p className="rounded-xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-4 text-center font-pixel text-lg tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                    NO BATCHES IN CUSTODY
                                </p>
                            )}

                            <div className="flex flex-col gap-3">
                                {myCustody.map((batch) => (
                                    <div
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm transition-colors hover:bg-yellow-100 dark:border-zinc-100/25 dark:bg-zinc-800 dark:hover:bg-yellow-400/15"
                                    >
                                        <div>
                                            <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                                {batch.reference_code}
                                            </p>
                                            <p className="font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                                From {batch.farm?.name} · {batch.quantity_trays} trays ·{' '}
                                                {batch.total_egg_count.toLocaleString()} eggs
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <BatchStatusBadge status={batch.status} />
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={show(batch.id)}>Deliver</Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PackageCheck className="size-5 stroke-[2.5]" />
                                Available for Pickup
                            </CardTitle>
                            <span className="font-pixel text-base tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                {pagination.total} TOTAL
                            </span>
                        </CardHeader>
                        <CardContent>
                            {available.length === 0 && (
                                <p className="rounded-xl border-2 border-dashed border-zinc-900 bg-yellow-100 p-4 text-center font-pixel text-lg tracking-wide text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
                                    NO PICKUPS AVAILABLE
                                </p>
                            )}

                            <div className="flex flex-col gap-3">
                                {available.map((batch) => (
                                    <div
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-zinc-900 bg-white p-4 shadow-cartoon-sm transition-colors hover:bg-yellow-100 dark:border-zinc-100/25 dark:bg-zinc-800 dark:hover:bg-yellow-400/15"
                                    >
                                        <div>
                                            <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                                {batch.reference_code}
                                            </p>
                                            <p className="font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                                {batch.farm?.name} · {batch.egg_grade} ·{' '}
                                                {batch.quantity_trays} trays · Laid {batch.laying_date}
                                            </p>
                                        </div>
                                        <Button asChild size="sm">
                                            <Link href={show(batch.id)}>Pick Up</Link>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Pagination meta={pagination} />
            </div>
        </>
    );
}

LogisticsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Logistics',
            href: '/logistics',
        },
    ],
};
