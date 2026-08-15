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
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index as recallsIndex } from '@/routes/admin/recalls';
import { index as batchesIndex } from '@/routes/farm/batches';
import { complete as completeProfile } from '@/routes/profile';
import type { EggBatch, UserRole } from '@/types';

type Props = {
    stats: Record<string, number>;
    recentBatches: EggBatch[];
};

type StatDef = { label: string; key: string; icon: LucideIcon; hint?: string };

const ROLE_STATS: Record<UserRole, StatDef[]> = {
    FARM: [
        { label: 'Total Minted', key: 'total', icon: Boxes },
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
    FARM: { label: 'Mint New Batch', href: '/farm/batches/create' },
    LOGISTICS: { label: 'Scan & Sign', href: '/logistics/scan' },
    RETAIL: { label: 'Receive Deliveries', href: '/retail' },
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

                <div className="flex flex-col gap-6">
                    <PageHeader
                        eyebrow="WELCOME"
                        title={`Welcome, ${auth.user?.name?.split(' ')[0] ?? 'to itLogs'}`}
                        description="One last step: tell us your role and details so we can set up your workspace."
                    />

                    <div className="flex flex-col items-start gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-8 shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                        <p className="font-sans text-sm font-medium text-zinc-900/70 dark:text-zinc-100/70">
                            Your account is ready. Complete your profile to start
                            using the supply chain modules.
                        </p>
                        <Button asChild size="lg">
                            <Link href={completeProfile()}>
                                <ClipboardList className="size-5 stroke-[2.5]" />
                                Complete your profile
                                <ArrowRight className="size-4 stroke-[2.5]" />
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

            <div className="flex flex-col gap-6">
                <PageHeader
                    eyebrow={`${role} WORKSPACE`}
                    title={`Welcome back, ${auth.user?.name?.split(' ')[0]}`}
                    description={`Live overview of the egg supply chain for your ${role.toLowerCase()} role.`}
                    actions={
                        <Button asChild size="lg">
                            <Link href={action.href}>
                                <ClipboardList className="size-5 stroke-[2.5]" />
                                {action.label}
                                <ArrowRight className="size-4 stroke-[2.5]" />
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statDefs.map((stat) => (
                        <StatCard
                            key={stat.key}
                            label={stat.label}
                            value={stats[stat.key] ?? 0}
                            icon={stat.icon}
                            hint={stat.hint}
                        />
                    ))}
                </div>

                <div className="rounded-2xl border-2 border-zinc-900 bg-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="flex items-center justify-between border-b-2 border-zinc-900 bg-yellow-400 px-4 py-3 dark:border-zinc-100/25">
                        <span className="font-cartoon text-sm font-bold uppercase tracking-wider text-zinc-900">
                            Recent Batches
                        </span>
                        <span className="font-pixel text-sm tracking-wide text-zinc-900/60">
                            {recentBatches.length} SHOWN
                        </span>
                    </div>

                    {recentBatches.length === 0 && (
                        <p className="p-8 text-center font-pixel text-lg tracking-wide text-zinc-900/40 dark:text-zinc-100/40">
                            NO BATCHES YET - START YOUR FIRST HANDOFF
                        </p>
                    )}

                    <ul className="divide-y divide-dashed divide-zinc-900/20 dark:divide-zinc-100/10">
                        {recentBatches.map((batch) => (
                            <li key={batch.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-yellow-100 dark:hover:bg-yellow-400/15">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-11 items-center justify-center rounded-xl border-2 border-zinc-900 bg-yellow-400 shadow-cartoon-sm dark:border-zinc-100/25">
                                        <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <div>
                                        <p className="font-pixel text-lg tracking-wide text-zinc-900 dark:text-zinc-100">
                                            {batch.reference_code}
                                        </p>
                                        <p className="font-sans text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                            {batch.egg_grade} · {batch.quantity_trays} trays ·{' '}
                                            {batch.total_egg_count.toLocaleString()} eggs · {batch.farm?.name}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="hidden font-pixel text-sm tracking-wide text-zinc-900/50 sm:inline dark:text-zinc-100/50">
                                        {batch.laying_date}
                                    </span>
                                    <BatchStatusBadge status={batch.status} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {role === 'FARM' && (
                        <Button asChild variant="outline" className="justify-start gap-3">
                            <Link href={batchesIndex()}>
                                <Egg className="size-5 stroke-[2.5]" />
                                Browse Farm Batches
                            </Link>
                        </Button>
                    )}
                    {role === 'LOGISTICS' && (
                        <Button asChild variant="outline" className="justify-start gap-3">
                            <Link href="/logistics">
                                <Truck className="size-5 stroke-[2.5]" />
                                Open Logistics Dashboard
                            </Link>
                        </Button>
                    )}
                    {role === 'RETAIL' && (
                        <Button asChild variant="outline" className="justify-start gap-3">
                            <Link href="/retail">
                                <ShoppingBasket className="size-5 stroke-[2.5]" />
                                Open Retail Inventory
                            </Link>
                        </Button>
                    )}
                    {role === 'AUDITOR' && (
                        <Button asChild variant="outline" className="justify-start gap-3">
                            <Link href={recallsIndex()}>
                                <AlertTriangle className="size-5 stroke-[2.5]" />
                                Open Recall Dashboard
                            </Link>
                        </Button>
                    )}
                </div>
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
