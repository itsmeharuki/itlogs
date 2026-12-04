import { Head, useForm } from '@inertiajs/react';
import { PackageMinus, SlidersHorizontal } from 'lucide-react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import InputError from '@/components/common/input-error';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateTime } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

type Holding = {
    egg_batch_id: string;
    reference_code: string | null;
    egg_grade: string | null;
    status: string | null;
    expiry_date: string | null;
    quantity_trays: number;
};

type Adjustment = {
    id: number;
    egg_batch_id: string;
    reference_code: string | null;
    egg_grade: string | null;
    actor: { id: number; name: string | null; role: string | null } | null;
    actor_role: string;
    quantity_delta: number;
    previous_quantity: number;
    new_quantity: number;
    reason: string;
    notes: string | null;
    created_at: string | null;
};

type Props = {
    adjustments: Adjustment[];
    pagination: PaginationMeta;
    holdings: Holding[];
    reasons: Record<string, string>;
};

type FormData = {
    egg_batch_id: string;
    quantity_delta: string;
    reason: string;
    notes: string;
};

export default function InventoryAdjustments({
    adjustments,
    pagination,
    holdings,
    reasons,
}: Props) {
    const form = useForm<FormData>({
        egg_batch_id: holdings[0]?.egg_batch_id ?? '',
        quantity_delta: '',
        reason: Object.keys(reasons)[0] ?? 'damaged',
        notes: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/inventory/adjustments', {
            preserveScroll: true,
            onSuccess: () => form.reset('quantity_delta', 'notes'),
        });
    };

    return (
        <>
            <Head title="Stock Adjustments" />

            <div className="flex flex-col gap-4 md:gap-6">
                <div>
                    <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                        Stock Adjustments
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Record damaged, broken, expired or missing eggs and
                        legitimate count corrections. Every correction keeps the
                        previous and new quantity and can never be edited.
                    </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
                    <form
                        onSubmit={submit}
                        className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800/70"
                    >
                        <div className="flex items-center gap-2">
                            <SlidersHorizontal className="size-4" />
                            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                                New correction
                            </h2>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="egg_batch_id">Batch</Label>
                            <select
                                id="egg_batch_id"
                                value={form.data.egg_batch_id}
                                onChange={(event) =>
                                    form.setData(
                                        'egg_batch_id',
                                        event.target.value,
                                    )
                                }
                                className="min-h-[44px] rounded-xl border-2 border-zinc-900 bg-brand-white px-3 text-sm font-semibold text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800/70 dark:text-zinc-100"
                                disabled={holdings.length === 0}
                            >
                                {holdings.length === 0 && (
                                    <option value="">No stock held</option>
                                )}
                                {holdings.map((holding) => (
                                    <option
                                        key={holding.egg_batch_id}
                                        value={holding.egg_batch_id}
                                    >
                                        {holding.reference_code} ·{' '}
                                        {holding.egg_grade} ·{' '}
                                        {holding.quantity_trays} trays
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.egg_batch_id} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="quantity_delta">
                                Quantity (trays)
                            </Label>
                            <Input
                                id="quantity_delta"
                                type="number"
                                min={-100000}
                                max={100000}
                                step={1}
                                placeholder="e.g. -3 to remove, 2 to add"
                                value={form.data.quantity_delta}
                                onChange={(event) =>
                                    form.setData(
                                        'quantity_delta',
                                        event.target.value,
                                    )
                                }
                            />
                            <p className="text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                Use a negative number to reduce stock, a
                                positive number to add. Zero is rejected.
                            </p>
                            <InputError message={form.errors.quantity_delta} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="reason">Reason</Label>
                            <select
                                id="reason"
                                value={form.data.reason}
                                onChange={(event) =>
                                    form.setData('reason', event.target.value)
                                }
                                className="min-h-[44px] rounded-xl border-2 border-zinc-900 bg-brand-white px-3 text-sm font-semibold text-zinc-900 dark:border-zinc-100/25 dark:bg-zinc-800/70 dark:text-zinc-100"
                            >
                                {Object.entries(reasons).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>
                            <InputError message={form.errors.reason} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="notes">Remarks</Label>
                            <Input
                                id="notes"
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                placeholder="Optional unless reason is Other"
                            />
                            <InputError message={form.errors.notes} />
                        </div>

                        <Button
                            type="submit"
                            disabled={form.processing || holdings.length === 0}
                        >
                            Record adjustment
                        </Button>
                    </form>

                    <section className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800/70">
                        <div className="flex items-center gap-2 border-b border-zinc-900/10 p-4 dark:border-zinc-100/10">
                            <PackageMinus className="size-4" />
                            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                                Adjustment history
                            </h2>
                        </div>

                        {adjustments.length === 0 ? (
                            <div className="p-4">
                                <EmptyState
                                    variant="compact"
                                    icon={PackageMinus}
                                    title="No adjustments recorded"
                                    description="Corrections appear here with the actor, reason and before/after quantity."
                                />
                            </div>
                        ) : (
                            <div className="divide-y divide-zinc-900/10 dark:divide-zinc-100/10">
                                {adjustments.map((adjustment) => (
                                    <article
                                        key={adjustment.id}
                                        className="flex flex-col gap-1.5 p-4"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                variant={
                                                    adjustment.quantity_delta <
                                                    0
                                                        ? 'destructive'
                                                        : 'secondary'
                                                }
                                            >
                                                {adjustment.quantity_delta > 0
                                                    ? '+'
                                                    : ''}
                                                {adjustment.quantity_delta}{' '}
                                                trays
                                            </Badge>
                                            <span className="font-pixel text-[11px] tracking-wider text-zinc-900/70 uppercase dark:text-zinc-100/70">
                                                {adjustment.reference_code}
                                            </span>
                                            <span className="text-xs font-semibold text-zinc-900/60 dark:text-zinc-100/60">
                                                {reasons[adjustment.reason] ??
                                                    adjustment.reason}
                                            </span>
                                        </div>

                                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                            {adjustment.previous_quantity} →{' '}
                                            {adjustment.new_quantity} trays
                                        </p>

                                        {adjustment.notes && (
                                            <p className="text-xs text-zinc-900/60 dark:text-zinc-100/60">
                                                {adjustment.notes}
                                            </p>
                                        )}

                                        <p className="font-pixel text-[11px] tracking-wider text-zinc-900/40 dark:text-zinc-100/40">
                                            {adjustment.actor?.name ??
                                                adjustment.actor_role}
                                            {adjustment.created_at
                                                ? ` · ${formatDateTime(adjustment.created_at)}`
                                                : ''}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        )}

                        <div className="px-3 pb-3">
                            <Pagination meta={pagination} />
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
