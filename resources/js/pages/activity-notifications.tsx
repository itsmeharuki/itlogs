import { Head } from '@inertiajs/react';
import { formatDate } from '@/lib/utils';

type Update = {
    id: string;
    reference: string;
    action: 'ACCEPTED' | 'REJECTED' | 'RECALLED';
    quantity: number;
    incoming: boolean;
    at: string;
};

type Expiry = { id: string; reference: string; date: string };

export default function ActivityNotifications({
    updates,
    expiry,
}: {
    updates: Update[];
    expiry: Expiry[];
}) {
    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-8">
            <Head title="Notifications" />
            <h1 className="text-2xl font-bold">Notifications</h1>
            <section className="space-y-3 rounded-xl border p-4">
                <h2 className="font-semibold">Stock expiring soon</h2>
                {expiry.length === 0 && <p>No stock expiring soon.</p>}
                <ul className="divide-y">
                    {expiry.map((entry) => (
                        <li className="py-3" key={entry.id}>
                            Batch {entry.reference} expires{' '}
                            {formatDate(entry.date)}.
                        </li>
                    ))}
                </ul>
            </section>
            <section className="space-y-3 rounded-xl border p-4">
                <h2 className="font-semibold">Recent custody updates</h2>
                {updates.length === 0 && <p>No custody updates yet.</p>}
                <ul className="divide-y">
                    {updates.map((entry) => (
                        <li className="py-3" key={entry.id}>
                            <p>
                                Batch {entry.reference} ·{' '}
                                {entry.action === 'ACCEPTED'
                                    ? `${entry.quantity} trays ${entry.incoming ? 'received' : 'transferred out'}`
                                    : entry.action === 'REJECTED'
                                      ? 'Pickup rejected'
                                      : 'Batch recalled'}
                            </p>
                            <time
                                className="text-sm text-muted-foreground"
                                dateTime={entry.at}
                            >
                                {new Date(entry.at).toLocaleString()}
                            </time>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
