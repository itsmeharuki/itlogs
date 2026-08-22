import type { LucideIcon } from 'lucide-react';

export function StatCard({
    label,
    value,
    icon: Icon,
    hint,
}: {
    label: string;
    value: number | string;
    icon: LucideIcon;
    hint?: string;
}) {
    return (
        <div className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
            <div className="flex items-center justify-between gap-2 border-b-2 border-zinc-900 bg-yellow-400 px-4 py-2.5 dark:border-zinc-100/25">
                <span className="font-cartoon text-xs font-bold tracking-wider text-zinc-900 uppercase">
                    {label}
                </span>
                <Icon className="size-4 shrink-0 stroke-[2.5] text-zinc-900" />
            </div>
            <div className="p-4">
                <p className="font-cartoon text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                    {value}
                </p>
                {hint && (
                    <p className="mt-1 font-pixel text-sm tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                        {hint}
                    </p>
                )}
            </div>
        </div>
    );
}
