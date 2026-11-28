import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Bell,
    CalendarClock,
    ChevronRight,
    CircleAlert,
    Clock3,
    History,
} from 'lucide-react';
import { useState } from 'react';
import { cn, formatDate } from '@/lib/utils';
import type { UserRole } from '@/types';

type Update = {
    id: string;
    batchId: string;
    reference: string | null;
    action: 'ACCEPTED' | 'REJECTED' | 'RECALLED';
    quantity: number;
    incoming: boolean;
    at: string;
};

type Expiry = { id: string; reference: string; date: string };
type Filter = 'all' | 'received' | 'sent' | 'exceptions';

const HISTORY_PATHS: Record<UserRole, string> = {
    farm: '/farm/history',
    distributor: '/logistics/history',
    retailer: '/retail/history',
};

const FILTERS: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'received', label: 'Received' },
    { value: 'sent', label: 'Sent' },
    { value: 'exceptions', label: 'Issues' },
];

const TIME_FORMAT = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short' });

function activityKind(entry: Update) {
    if (entry.action !== 'ACCEPTED') {
        return 'exceptions';
    }

    return entry.incoming ? 'received' : 'sent';
}

function groupByDay(updates: Update[]) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const days = new Map<string, Update[]>();

    for (const entry of updates) {
        const date = new Date(entry.at);
        const label =
            date.toDateString() === today.toDateString()
                ? 'Today'
                : date.toDateString() === yesterday.toDateString()
                  ? 'Yesterday'
                  : formatDate(entry.at);
        const group = days.get(label);

        if (group) {
            group.push(entry);
        } else {
            days.set(label, [entry]);
        }
    }

    return Array.from(days);
}

function CustodyRow({ entry, href }: { entry: Update; href: string }) {
    const kind = activityKind(entry);
    const presentation = {
        received: {
            icon: ArrowDownLeft,
            color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
            title: 'Batch received',
        },
        sent: {
            icon: ArrowUpRight,
            color: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
            title: 'Transferred out',
        },
        exceptions: {
            icon: CircleAlert,
            color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
            title:
                entry.action === 'RECALLED'
                    ? 'Batch recalled'
                    : 'Pickup rejected',
        },
    }[kind];
    const Icon = presentation.icon;

    return (
        <li>
            <Link
                href={href}
                className="grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg px-2 py-2.5 hover:bg-zinc-100/80 focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:outline-none sm:gap-3 sm:px-3 dark:hover:bg-zinc-800"
            >
                <span
                    className={cn(
                        'grid size-9 place-items-center rounded-xl',
                        presentation.color,
                    )}
                >
                    <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0">
                    <span className="block text-sm leading-snug font-semibold">
                        {presentation.title}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs leading-snug text-zinc-600 dark:text-zinc-400">
                        <span className="font-mono">
                            {entry.reference ?? 'Batch'}
                        </span>
                        {entry.action === 'ACCEPTED' && (
                            <span>
                                {entry.quantity}{' '}
                                {entry.quantity === 1 ? 'tray' : 'trays'}
                            </span>
                        )}
                    </span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <time
                        dateTime={entry.at}
                        className="whitespace-nowrap tabular-nums"
                    >
                        {TIME_FORMAT.format(new Date(entry.at))}
                    </time>
                    <ChevronRight
                        aria-hidden="true"
                        className="hidden size-4 sm:block"
                    />
                </span>
            </Link>
        </li>
    );
}

export default function ActivityNotifications({
    updates,
    expiry,
}: {
    updates: Update[];
    expiry: Expiry[];
}) {
    const [filter, setFilter] = useState<Filter>('all');
    const { auth } = usePage().props;
    const history = auth.user.role
        ? HISTORY_PATHS[auth.user.role]
        : '/dashboard';
    const batchHistory = (id: string) =>
        history + '?search=' + encodeURIComponent(id);
    const matching =
        filter === 'all'
            ? updates
            : updates.filter((entry) => activityKind(entry) === filter);
    const groups = groupByDay(matching);

    return (
        <div className="mx-auto w-full max-w-6xl text-zinc-900 dark:text-zinc-100">
            <Head title="Notifications" />
            <header className="mb-5 flex items-center gap-3 sm:mb-7 sm:gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-yellow-400 text-zinc-900 sm:size-12">
                    <Bell aria-hidden="true" className="size-5 sm:size-6" />
                </span>
                <h1 className="font-cartoon text-2xl leading-tight font-bold text-zinc-900 sm:text-4xl">
                    Notifications
                </h1>
            </header>

            <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,19rem)] lg:gap-5">
                <section
                    aria-labelledby="expiry-heading"
                    className={cn(
                        'min-w-0 overflow-hidden rounded-2xl border',
                        expiry.length
                            ? 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-zinc-900'
                            : 'order-2 border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                        'lg:order-2',
                    )}
                >
                    <div className="flex items-center gap-2.5 px-4 pt-4 sm:px-5 sm:pt-5">
                        <CalendarClock
                            aria-hidden="true"
                            className="size-5 shrink-0 text-amber-800 dark:text-amber-300"
                        />
                        <h2
                            id="expiry-heading"
                            className="min-w-0 flex-1 text-base font-bold"
                        >
                            Stock expiring soon
                        </h2>
                        {expiry.length > 0 && (
                            <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold text-amber-950 tabular-nums">
                                {expiry.length}
                            </span>
                        )}
                    </div>
                    {expiry.length ? (
                        <ul className="mt-2 divide-y divide-amber-200/80 px-2 pb-2 sm:px-3 dark:divide-amber-900/60">
                            {expiry.map((entry) => (
                                <li key={entry.id}>
                                    <Link
                                        href={batchHistory(entry.id)}
                                        className="flex min-h-14 items-center justify-between gap-2 rounded-lg px-2 py-2.5 hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:outline-none dark:hover:bg-amber-950/50"
                                    >
                                        <span className="min-w-0">
                                            <span className="block font-mono text-xs leading-snug font-semibold">
                                                {entry.reference}
                                            </span>
                                            <time
                                                dateTime={entry.date}
                                                className="mt-0.5 block text-xs text-zinc-700 dark:text-zinc-300"
                                            >
                                                Expires{' '}
                                                {formatDate(
                                                    entry.date + 'T00:00:00',
                                                )}
                                            </time>
                                        </span>
                                        <ChevronRight
                                            aria-hidden="true"
                                            className="size-4 shrink-0 text-amber-800 dark:text-amber-300"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="px-4 pt-1.5 pb-4 text-sm text-zinc-600 sm:px-5 sm:pb-5 dark:text-zinc-400">
                            No stock expiring soon.
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="activity-heading"
                    className="min-w-0 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
                        <h2
                            id="activity-heading"
                            className="text-base font-bold sm:text-lg"
                        >
                            Custody activity
                        </h2>
                        <Link
                            href={history}
                            className="inline-flex min-h-8 items-center gap-0.5 rounded font-semibold text-orange-800 hover:underline focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:outline-none dark:text-orange-300"
                        >
                            <span className="text-xs sm:text-sm">
                                View history
                            </span>
                            <ChevronRight
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Link>
                    </div>
                    {updates.length > 0 && (
                        <div
                            aria-label="Filter custody activity"
                            role="group"
                            className="mx-4 mt-2 flex flex-wrap gap-1 border-b border-zinc-200 pb-2.5 sm:mx-5 dark:border-zinc-800"
                        >
                            {FILTERS.map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={filter === value}
                                    onClick={() => setFilter(value)}
                                    className={cn(
                                        'min-h-9 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:outline-none sm:px-3 sm:text-sm',
                                        filter === value
                                            ? 'bg-zinc-900 text-white dark:bg-yellow-400 dark:text-zinc-900'
                                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                    {groups.length > 0 ? (
                        <div className="space-y-2 px-2 py-3 sm:px-3">
                            {groups.map(([day, entries]) => (
                                <div key={day}>
                                    <h3 className="px-2 pt-1 pb-0.5 text-xs font-semibold text-zinc-600 sm:px-3 dark:text-zinc-400">
                                        {day}
                                    </h3>
                                    <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {entries.map((entry) => (
                                            <CustodyRow
                                                key={entry.id}
                                                entry={entry}
                                                href={batchHistory(
                                                    entry.batchId,
                                                )}
                                            />
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div
                            className="flex items-start gap-3 px-4 py-5 sm:px-5 sm:py-6"
                            role="status"
                        >
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                {updates.length > 0 ? (
                                    <History
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                ) : (
                                    <Clock3
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                )}
                            </span>
                            <div>
                                <p className="text-sm font-semibold">
                                    {updates.length > 0
                                        ? 'No matching updates'
                                        : 'No custody activity yet'}
                                </p>
                                <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                                    {updates.length > 0
                                        ? 'Choose another filter to see more activity.'
                                        : 'Batch pickups, deliveries, and issues will appear here.'}
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
