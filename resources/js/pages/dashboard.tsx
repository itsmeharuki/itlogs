import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Boxes,
    ClipboardList,
    Egg,
    PackageCheck,
    RotateCcw,
    ShoppingBasket,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as recallsIndex } from '@/routes/admin/recalls';
import { index as batchesIndex } from '@/routes/farm/batches';
import { complete as completeProfile } from '@/routes/profile';
import type { EggBatch, UserRole } from '@/types';

type Props = {
    stats: Record<string, number>;
    recentBatches: EggBatch[];
};

type StatDef = { label: string; key: string; icon: LucideIcon };

const ROLE_STATS: Record<UserRole, StatDef[]> = {
    FARM: [
        { label: 'Total Batches', key: 'total', icon: Boxes },
        { label: 'In Transit', key: 'in_transit', icon: Truck },
        { label: 'On Shelf', key: 'on_shelf', icon: ShoppingBasket },
        { label: 'Rejected', key: 'rejected', icon: AlertTriangle },
    ],
    LOGISTICS: [
        { label: 'Available Pickups', key: 'available', icon: PackageCheck },
        { label: 'In My Custody', key: 'in_custody', icon: Truck },
        { label: 'Delivered', key: 'delivered', icon: ShoppingBasket },
    ],
    RETAIL: [
        { label: 'On Shelf', key: 'on_shelf', icon: ShoppingBasket },
        { label: 'Near Expiry', key: 'near_expiry', icon: AlertTriangle },
        { label: 'Expired', key: 'expired', icon: RotateCcw },
    ],
    AUDITOR: [
        { label: 'Total Batches', key: 'total', icon: Boxes },
        { label: 'Recalled', key: 'recalled', icon: RotateCcw },
        { label: 'In Transit', key: 'in_transit', icon: Truck },
        { label: 'On Shelf', key: 'on_shelf', icon: ShoppingBasket },
    ],
};

const ROLE_ACTIONS: Record<UserRole, { label: string; href: string }> = {
    FARM: { label: 'New Batch', href: '/farm/batches' },
    LOGISTICS: { label: 'Open Logistics', href: '/logistics' },
    RETAIL: { label: 'Open Inventory', href: '/retail' },
    AUDITOR: { label: 'Recall Dashboard', href: '/admin/recalls' },
};

export default function Dashboard({ stats, recentBatches }: Props) {
    const { auth } = usePage().props;
    const role = auth.user?.role as UserRole | undefined;

    // Account registered but profile not completed yet.
    if (!role) {
        return (
            <>
                <Head title="Dashboard" />

                <div className="flex flex-col gap-8">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Welcome,{' '}
                            {auth.user?.name?.split(' ')[0] ?? 'to itLogs'}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            One last step: tell us your role and details so we
                            can set up your workspace.
                        </p>
                    </div>

                    <div className="flex flex-col items-start gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-8 shadow-[5px_5px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
                        <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Your account is ready. Complete your profile to
                            start using the supply chain modules.
                        </p>
                        <Button
                            asChild
                            className="rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                        >
                            <Link href={completeProfile()}>
                                <ClipboardList className="size-5" />
                                Complete your profile
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </>
        );
    }

    const statDefs = ROLE_STATS[role];
    const action = ROLE_ACTIONS[role];

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-8 lg:gap-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Welcome back, {auth.user?.name?.split(' ')[0]}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            A quick overview of your role in the supply chain.
                        </p>
                    </div>
                    <Button
                        asChild
                        className="rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                    >
                        <Link href={action.href}>
                            {action.label}
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statDefs.map((stat) => (
                        <div
                            key={stat.key}
                            className="rounded-2xl border-2 border-zinc-900 bg-white p-5 shadow-[5px_5px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold font-cartoon uppercase tracking-wider text-zinc-900/60 dark:text-zinc-100/60">
                                    {stat.label}
                                </span>
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400 border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]">
                                    <stat.icon className="size-4.5 stroke-[2.5] text-zinc-900" />
                                </span>
                            </div>
                            <p className="mt-3 font-cartoon text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                                {stats[stat.key] ?? 0}
                            </p>
                        </div>
                    ))}
                </div>

                <section>
                    <h2 className="mb-5 font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        Recent Batches
                    </h2>

                    {recentBatches.length === 0 ? (
                        <div className="rounded-2xl border-2 border-dashed border-yellow-400/70 bg-yellow-100/40 px-5 py-12 text-center dark:bg-yellow-400/5">
                            <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                No batches yet.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-white shadow-[5px_5px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
                            <ul className="divide-y-2 divide-zinc-900 dark:divide-zinc-100">
                                {recentBatches.map((batch) => (
                                    <li
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]">
                                                <Egg className="size-5 stroke-[2.5]" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                    {batch.reference_code}
                                                </p>
                                                <p className="mt-0.5 truncate text-xs text-zinc-900/60 dark:text-zinc-100/60">
                                                    {batch.egg_grade} ·{' '}
                                                    {batch.quantity_trays} trays
                                                    · {batch.farm?.name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="hidden text-xs font-medium text-zinc-900/50 sm:inline dark:text-zinc-100/50">
                                                {formatDate(batch.laying_date)}
                                            </span>
                                            <BatchStatusBadge
                                                status={batch.status}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>

                {role === 'FARM' && (
                    <Button
                        asChild
                        variant="outline"
                        className="justify-start gap-3 rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] hover:bg-yellow-100/70 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                    >
                        <Link href={batchesIndex()}>
                            <Egg className="size-5" />
                            Browse Farm Batches
                        </Link>
                    </Button>
                )}
                {role === 'AUDITOR' && (
                    <Button
                        asChild
                        variant="outline"
                        className="justify-start gap-3 rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] hover:bg-yellow-100/70 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                    >
                        <Link href={recallsIndex()}>
                            <AlertTriangle className="size-5" />
                            Open Recall Dashboard
                        </Link>
                    </Button>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
