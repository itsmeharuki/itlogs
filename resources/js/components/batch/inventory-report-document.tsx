import { Head } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowUpFromLine,
    Package,
    Printer,
} from 'lucide-react';
import { BatchStatusBadge } from '@/components/batch/batch-status-badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/utils';
import type { InventoryItem, InventoryReport } from '@/types';

type SectionKey = 'in' | 'on_hand' | 'out';

type Props = {
    report: InventoryReport;
    /** Section wording differs between farm and distributor. */
    variant: 'farm' | 'distributor';
};

const SECTIONS: {
    key: SectionKey;
    title: string;
    emptyText: string;
    icon: typeof Package;
}[] = [
    {
        key: 'in',
        title: 'In — Received',
        emptyText: 'No incoming movements in this period.',
        icon: ArrowDownToLine,
    },
    {
        key: 'on_hand',
        title: 'On Hand — Current stock',
        emptyText: 'Nothing on hand for this period.',
        icon: Package,
    },
    {
        key: 'out',
        title: 'Out — Shipped out',
        emptyText: 'No outgoing movements in this period.',
        icon: ArrowUpFromLine,
    },
];

function totalTrays(items: InventoryItem[]): number {
    return items.reduce((sum, item) => sum + item.quantity_trays, 0);
}

/**
 * Printable inventory report document shared by the farm and distributor
 * workspaces. The user reaches it from the Generate Report modal; from here
 * they print (or save as PDF) with one tap.
 */
export function InventoryReportDocument({ report, variant }: Props) {
    const { summary, period } = report;

    return (
        <>
            <Head title="Inventory Report" />

            <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
                {/* ── Toolbar (screen only) ── */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        Tip: use your browser&apos;s &ldquo;Save as PDF&rdquo;
                        destination to keep a digital copy.
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => window.print()}
                        className="rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-zinc-900 shadow-cartoon-sm hover:bg-orange-600"
                    >
                        <Printer className="size-4" />
                        Print / Save PDF
                    </Button>
                </div>

                {/* ── Report sheet ── (itlogs-report marks the print scope) ── */}
                <div className="itlogs-report rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8 dark:border-zinc-700 dark:bg-zinc-900 print:rounded-none print:border-0 print:p-0 print:shadow-none">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-zinc-900 pb-4 dark:border-zinc-100 print:pb-3">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/Itlogs.png"
                                alt="itLogs"
                                className="size-10 print:size-8"
                            />
                            <div>
                                <p className="font-cartoon text-lg font-extrabold tracking-wide text-zinc-900 dark:text-zinc-100 print:text-base">
                                    itLogs Inventory Report
                                </p>
                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 print:text-[10px]">
                                    {report.owner_label}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 print:text-xs">
                                {period.label}
                            </p>
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 print:text-[10px]">
                                Generated {formatDateTime(report.generated_at)}
                            </p>
                        </div>
                    </div>

                    {/* Summary stat grid */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 print:mt-4">
                        <div className="rounded-xl bg-orange-50 p-3 print:bg-zinc-100">
                            <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400 print:text-[9px]">
                                In
                            </p>
                            <p className="font-cartoon text-xl font-extrabold text-zinc-900 dark:text-zinc-100 print:text-lg">
                                {summary.in_trays}
                                <span className="ml-1 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                                    trays
                                </span>
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 print:text-[9px]">
                                {summary.in_count} entries
                            </p>
                        </div>
                        <div className="rounded-xl bg-yellow-100 p-3 print:bg-zinc-100">
                            <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400 print:text-[9px]">
                                On Hand
                            </p>
                            <p className="font-cartoon text-xl font-extrabold text-zinc-900 dark:text-zinc-100 print:text-lg">
                                {summary.on_hand_trays}
                                <span className="ml-1 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                                    trays
                                </span>
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 print:text-[9px]">
                                {summary.on_hand_count} entries
                            </p>
                        </div>
                        <div className="rounded-xl bg-orange-50 p-3 print:bg-zinc-100">
                            <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400 print:text-[9px]">
                                Out
                            </p>
                            <p className="font-cartoon text-xl font-extrabold text-zinc-900 dark:text-zinc-100 print:text-lg">
                                {summary.out_trays}
                                <span className="ml-1 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                                    trays
                                </span>
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 print:text-[9px]">
                                {summary.out_count} entries
                            </p>
                        </div>
                        <div className="rounded-xl bg-zinc-100 p-3 dark:bg-zinc-800 print:bg-zinc-100">
                            <p className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400 print:text-[9px]">
                                Net
                            </p>
                            <p className="font-cartoon text-xl font-extrabold text-zinc-900 dark:text-zinc-100 print:text-lg">
                                {summary.net_trays >= 0 ? '+' : ''}
                                {summary.net_trays}
                                <span className="ml-1 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                                    trays
                                </span>
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 print:text-[9px]">
                                in − out this period
                            </p>
                        </div>
                    </div>

                    {/* Detail tables */}
                    {SECTIONS.map((section) => {
                        const items =
                            report[
                                section.key === 'in'
                                    ? 'in_items'
                                    : section.key === 'on_hand'
                                      ? 'on_hand_items'
                                      : 'out_items'
                            ];

                        return (
                            <div
                                key={section.key}
                                className="mt-6 break-inside-avoid print:mt-4"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-cartoon text-sm font-extrabold tracking-wide text-zinc-900 uppercase dark:text-zinc-100 print:text-xs">
                                        {section.title}
                                    </p>
                                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 print:text-[10px]">
                                        {totalTrays(items)} trays ·{' '}
                                        {items.length}{' '}
                                        {items.length === 1
                                            ? 'entry'
                                            : 'entries'}
                                    </p>
                                </div>

                                {items.length === 0 ? (
                                    <p className="mt-2 rounded-xl bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-500 dark:bg-zinc-800/60 dark:text-zinc-400 print:bg-zinc-100">
                                        {section.emptyText}
                                    </p>
                                ) : (
                                    <table className="mt-2 w-full border-collapse text-left text-xs print:text-[10px]">
                                        <thead>
                                            <tr className="border-b-2 border-zinc-900 text-[10px] tracking-wider text-zinc-500 uppercase dark:border-zinc-100 dark:text-zinc-400 print:border-zinc-400 print:text-[8px]">
                                                <th className="py-1.5 pr-2 font-bold">
                                                    Reference
                                                </th>
                                                <th className="py-1.5 pr-2 font-bold">
                                                    Grade
                                                </th>
                                                <th className="py-1.5 pr-2 font-bold">
                                                    Trays
                                                </th>
                                                <th className="py-1.5 pr-2 font-bold">
                                                    {variant === 'farm'
                                                        ? section.key === 'out'
                                                            ? 'Picked up by'
                                                            : 'Status'
                                                        : section.key === 'in'
                                                          ? 'From'
                                                          : 'To'}
                                                </th>
                                                <th className="py-1.5 font-bold">
                                                    Date
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map((item, index) => (
                                                <tr
                                                    key={`${section.key}-${item.batch?.id ?? 'unknown'}-${index}`}
                                                    className="border-b border-zinc-100 dark:border-zinc-800 print:border-zinc-200"
                                                >
                                                    <td className="py-1.5 pr-2 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                                                        {item.batch
                                                            ?.reference_code ??
                                                            'Unknown batch'}
                                                    </td>
                                                    <td className="py-1.5 pr-2 text-zinc-600 dark:text-zinc-300">
                                                        {item.batch
                                                            ?.egg_grade ?? '—'}
                                                    </td>
                                                    <td className="py-1.5 pr-2 font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                                                        {item.quantity_trays}
                                                    </td>
                                                    <td className="py-1.5 pr-2 text-zinc-600 dark:text-zinc-300">
                                                        {section.key ===
                                                        'on_hand' ? (
                                                            item.batch ? (
                                                                <BatchStatusBadge
                                                                    status={
                                                                        item
                                                                            .batch
                                                                            .status
                                                                    }
                                                                />
                                                            ) : (
                                                                '—'
                                                            )
                                                        ) : variant ===
                                                          'farm' ? (
                                                            (item.counterparty ??
                                                            '—')
                                                        ) : (
                                                            (item.counterparty ??
                                                            '—')
                                                        )}
                                                    </td>
                                                    <td className="py-1.5 text-zinc-600 dark:text-zinc-300">
                                                        {item.moved_at
                                                            ? formatDateTime(
                                                                  item.moved_at,
                                                              )
                                                            : '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        );
                    })}

                    {/* Footer */}
                    <div className="mt-8 flex items-center justify-between border-t border-dashed border-zinc-300 pt-3 dark:border-zinc-700 print:mt-6">
                        <p className="text-[10px] font-medium text-zinc-400">
                            Auto-generated from custody scans — no manual
                            counting.
                        </p>
                        <p className="font-mono text-[10px] text-zinc-400">
                            {period.from} → {period.to}
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
