import { PackageOpen } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: React.ReactNode;
    /** Size variant — 'default' works for most cases, 'compact' for inline table rows */
    variant?: 'default' | 'compact';
    className?: string;
};

export function EmptyState({
    icon: Icon = PackageOpen,
    title,
    description,
    action,
    variant = 'default',
    className,
}: EmptyStateProps) {
    if (variant === 'compact') {
        return (
            <div
                className={cn(
                    'rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20',
                    className,
                )}
            >
                <div className="flex items-center gap-3">
                    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                        <span className="absolute inset-0 animate-[glow-pulse_2.5s_ease-in-out_infinite] rounded-2xl" />
                        <Icon className="size-5.5 text-orange-500" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {title}
                        </p>
                        {description && (
                            <p className="mt-0.5 text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                'flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-yellow-400/70 bg-yellow-100/30 px-6 py-16 text-center sm:py-20 dark:bg-yellow-400/5',
                className,
            )}
        >
            <span className="relative flex size-16 items-center justify-center rounded-2xl bg-yellow-400 shadow-lg shadow-yellow-400/25 sm:size-20">
                <span className="absolute inset-0 animate-[glow-pulse_2.5s_ease-in-out_infinite] rounded-2xl" />
                <Icon className="size-8 stroke-[2.5] text-zinc-900 sm:size-9" />
            </span>
            <div>
                <p className="text-base font-semibold text-zinc-900 sm:text-lg dark:text-zinc-100">
                    {title}
                </p>
                {description && (
                    <p className="mt-1.5 text-sm text-zinc-900/50 sm:max-w-sm dark:text-zinc-100/50">
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="mt-1">{action}</div>}
        </div>
    );
}
