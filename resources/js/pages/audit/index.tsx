import { Head, router } from '@inertiajs/react';
import { ScrollText, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateTime } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

type AuditEntry = {
    id: number;
    action: string;
    result: 'success' | 'failure';
    actor: { id: number; name: string | null; role: string | null } | null;
    subject_type: string | null;
    subject_id: string | null;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string | null;
};

type Props = {
    logs: AuditEntry[];
    pagination: PaginationMeta;
    filters: {
        search?: string | null;
        action?: string | null;
        result?: string | null;
        date_from?: string | null;
        date_to?: string | null;
    };
    actions: string[];
};

const formatValues = (
    values: Record<string, unknown> | null,
): string | null => {
    if (!values || Object.keys(values).length === 0) {
        return null;
    }

    return Object.entries(values)
        .map(([key, value]) => `${key}: ${String(value ?? '—')}`)
        .join(' · ');
};

export default function AuditIndex({
    logs,
    pagination,
    filters,
    actions,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const query = Object.fromEntries(
            Array.from(form.entries()).filter(
                ([, value]) => String(value).trim() !== '',
            ),
        );

        router.get('/farm/audit', query, { preserveState: true });
    };

    return (
        <>
            <Head title="Audit Trail" />

            <div className="flex flex-col gap-4 md:gap-6">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Audit Trail
                        </h1>
                        <Badge variant="outline">
                            <ScrollText className="size-3" /> Read-only
                        </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Who changed what on your farm, when, and with which
                        values. Records cannot be edited or deleted here.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-2xl border-2 border-zinc-900 bg-brand-white p-4 shadow-cartoon-sm sm:grid-cols-2 lg:grid-cols-5 dark:border-zinc-100/25 dark:bg-zinc-800/70"
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="search">Search</Label>
                        <Input
                            id="search"
                            name="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Batch code or action"
                        />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="action">Action</Label>
                        <select
                            id="action"
                            name="action"
                            defaultValue={filters.action ?? ''}
                            className="min-h-[44px] rounded-xl border-2 border-zinc-900 bg-brand-white px-3 text-sm font-semibold text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800/70 dark:text-zinc-100"
                        >
                            <option value="">All actions</option>
                            {actions.map((action) => (
                                <option key={action} value={action}>
                                    {action}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="result">Result</Label>
                        <select
                            id="result"
                            name="result"
                            defaultValue={filters.result ?? ''}
                            className="min-h-[44px] rounded-xl border-2 border-zinc-900 bg-brand-white px-3 text-sm font-semibold text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800/70 dark:text-zinc-100"
                        >
                            <option value="">All results</option>
                            <option value="success">Success</option>
                            <option value="failure">Failure</option>
                        </select>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="date_from">From</Label>
                        <Input
                            id="date_from"
                            name="date_from"
                            type="date"
                            defaultValue={filters.date_from ?? ''}
                        />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="date_to">To</Label>
                        <div className="flex gap-2">
                            <Input
                                id="date_to"
                                name="date_to"
                                type="date"
                                defaultValue={filters.date_to ?? ''}
                            />
                            <Button type="submit">Filter</Button>
                        </div>
                    </div>
                </form>

                {logs.length === 0 ? (
                    <EmptyState
                        icon={ScrollText}
                        title="No audit records yet"
                        description="Registration, batch creation, updates and stock corrections are recorded here automatically."
                    />
                ) : (
                    <div className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800/70">
                        <div className="divide-y divide-zinc-900/10 dark:divide-zinc-100/10">
                            {logs.map((log) => {
                                const oldValues = formatValues(log.old_values);
                                const newValues = formatValues(log.new_values);

                                return (
                                    <article
                                        key={log.id}
                                        className="flex flex-col gap-2 p-4 sm:p-5"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                variant={
                                                    log.result === 'success'
                                                        ? 'secondary'
                                                        : 'destructive'
                                                }
                                            >
                                                {log.result === 'success' ? (
                                                    <ShieldCheck className="size-3" />
                                                ) : (
                                                    <ShieldAlert className="size-3" />
                                                )}
                                                {log.result}
                                            </Badge>
                                            <span className="font-pixel text-[11px] tracking-wider text-zinc-900/70 uppercase dark:text-zinc-100/70">
                                                {log.action}
                                            </span>
                                            {log.subject_id && (
                                                <span className="font-pixel text-[11px] tracking-wider text-zinc-900/40 dark:text-zinc-100/40">
                                                    {log.subject_id.slice(-8)}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                            {log.actor?.name ??
                                                'System / unknown actor'}
                                            {log.actor?.role
                                                ? ` · ${log.actor.role}`
                                                : ''}
                                        </p>

                                        {oldValues && (
                                            <p className="text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                <span className="font-bold">
                                                    Before:
                                                </span>{' '}
                                                {oldValues}
                                            </p>
                                        )}
                                        {newValues && (
                                            <p className="text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                <span className="font-bold">
                                                    After:
                                                </span>{' '}
                                                {newValues}
                                            </p>
                                        )}

                                        <p className="font-pixel text-[11px] tracking-wider text-zinc-900/40 dark:text-zinc-100/40">
                                            {log.created_at
                                                ? formatDateTime(log.created_at)
                                                : ''}
                                            {log.ip_address
                                                ? ` · ${log.ip_address}`
                                                : ''}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="px-3 pb-3 sm:px-4">
                            <Pagination meta={pagination} />
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
