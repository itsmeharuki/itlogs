import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Boxes,
    Egg,
    PackageCheck,
    RotateCcw,
    ShoppingBasket,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import { CompleteProfileModal } from '@/components/complete-profile-modal';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as recallsIndex } from '@/routes/admin/recalls';
import { index as batchesIndex } from '@/routes/farm/batches';
import type { EggBatch, UserRole } from '@/types';

type Props = {
    stats: Record<string, number>;
    recentBatches: EggBatch[];
    profileIncomplete: boolean;
    roles: Record<string, string>;
    profileUser: {
        name: string | null;
        role: string | null;
        region: string | null;
        city: string | null;
        province: string | null;
        barangay: string | null;
        mobile: string | null;
        business_name: string | null;
        business_email: string | null;
        email?: string | null;
    };
};

type StatDef = { label: string; key: string; icon: LucideIcon };

const ROLE_STATS: Record<UserRole, StatDef[]> = {
    FARM: [
        { label: 'Total Batches', key: 'total', icon: Boxes },
        { label: 'In Custody', key: 'in_custody', icon: Truck },
        { label: 'Delivered', key: 'delivered', icon: ShoppingBasket },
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
        { label: 'In Custody', key: 'in_custody', icon: Truck },
        { label: 'Delivered', key: 'delivered', icon: ShoppingBasket },
    ],
};

const ROLE_ACTIONS: Record<UserRole, { label: string; href: string }> = {
    FARM: { label: 'New Batch', href: '/farm/batches' },
    LOGISTICS: { label: 'Open Distributor', href: '/logistics' },
    RETAIL: { label: 'Incoming Deliveries', href: '/retail/incoming' },
    AUDITOR: { label: 'Recall Dashboard', href: '/admin/recalls' },
};

export default function Dashboard({
    stats,
    recentBatches,
    profileIncomplete,
    roles,
    profileUser,
}: Props) {
    const { auth } = usePage().props;
    const role = auth.user?.role as UserRole | undefined;

    // Show modal if profile is incomplete
    if (profileIncomplete) {
        return (
            <>
                <Head title="Dashboard" />
                <CompleteProfileModal roles={roles} user={profileUser} />
            </>
        );
    }

    const statDefs = ROLE_STATS[role];
    const action = ROLE_ACTIONS[role];

    const ROLE_BANNERS: Record<UserRole, { title: string; subtitle: string }> = {
        FARM: { title: 'Record & Track', subtitle: 'Mint batches and track them from farm to shelf.' },
        LOGISTICS: { title: 'Scan & Deliver', subtitle: 'Pick up batches and deliver to retailers.' },
        RETAIL: { title: 'Receive & Sell', subtitle: 'Scan deliveries and manage your shelf.' },
        AUDITOR: { title: 'Monitor & Recall', subtitle: 'Track the supply chain and issue recalls.' },
    };
    const banner = ROLE_BANNERS[role];

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ── Mobile Hero Banner ── */}
                <div className="md:hidden">
                    <h1 className="font-cartoon text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                        Welcome back, {auth.user?.name?.split(' ')[0]} 👋
                    </h1>
                    <div className="mt-3 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt="ItLogs Mascot"
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                    {banner.title}
                                </p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    {banner.subtitle}
                                </p>
                            </div>
                        </div>
                        <Button
                            asChild
                            className="mt-4 h-12 w-full rounded-2xl bg-white font-sans text-sm font-bold text-orange-600 shadow-lg shadow-orange-900/15 hover:bg-white/90"
                        >
                            <Link href={action.href}>
                                {action.label}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* ── Desktop Header ── */}
                <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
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
                        className="rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal dark:border-zinc-100/25"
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
                            className="rounded-2xl border border-zinc-200 bg-brand-white p-5 dark:border-zinc-100/25"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-cartoon text-sm font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                                    {stat.label}
                                </span>
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400 dark:bg-yellow-400/20">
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
                        <EmptyState
                            title="No batches yet"
                            description="Record your first batch to get started."
                            variant="compact"
                        />
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white dark:border-zinc-100/25">
                            <ul className="divide-y divide-zinc-100 dark:divide-zinc-100/25">
                                {recentBatches.map((batch) => (
                                    <li
                                        key={batch.id}
                                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 dark:bg-yellow-400/20">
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
                        className="justify-start gap-3 rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal hover:bg-yellow-100/70 dark:border-zinc-100/25"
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
                        className="justify-start gap-3 rounded-xl border border-zinc-200 font-sans font-semibold tracking-normal hover:bg-yellow-100/70 dark:border-zinc-100/25"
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
