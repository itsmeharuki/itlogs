import { Head, Link, usePage } from '@inertiajs/react';
import {
    Boxes,
    Egg,
    RotateCcw,
    ShoppingBasket,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { CompleteProfileModal } from '@/components/auth/complete-profile-modal';
import { EmptyState } from '@/components/common/empty-state';
import { formatDate } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { EggBatch } from '@/types';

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

const OVERVIEW_STATS: StatDef[] = [
    { label: 'Total Batches', key: 'total', icon: Boxes },
    { label: 'Recalled', key: 'recalled', icon: RotateCcw },
    { label: 'In Custody', key: 'in_custody', icon: Truck },
    { label: 'Delivered', key: 'delivered', icon: ShoppingBasket },
];

export default function Dashboard({
    stats,
    recentBatches,
    profileIncomplete,
    roles,
    profileUser,
}: Props) {
    const { auth } = usePage().props;

    // Show modal if profile is incomplete
    if (profileIncomplete) {
        return (
            <>
                <Head title="Dashboard" />
                <CompleteProfileModal roles={roles} user={profileUser} />
            </>
        );
    }

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-8 lg:gap-10">
                {/* ── Mobile Hero Banner ── */}
                <div className="md:hidden">
                    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25">
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt="ItLogs Mascot"
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                    Supply Chain Overview
                                </p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    A live overview of every batch moving across
                                    farms, distributors and retailers.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Desktop Header ── */}
                <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Welcome back, {auth.user?.name?.split(' ')[0]}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            A quick overview of the supply chain.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {OVERVIEW_STATS.map((stat) => (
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