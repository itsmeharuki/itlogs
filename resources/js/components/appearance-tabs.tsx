import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div
            className={cn(
                'inline-flex gap-1 rounded-xl border-2 border-zinc-900 bg-white p-1 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800',
                className,
            )}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    className={cn(
                        'flex min-h-[44px] cursor-pointer items-center rounded-lg px-3.5 py-1.5 font-cartoon text-xs font-bold uppercase tracking-wider transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none',
                        appearance === value
                            ? 'bg-orange-500 text-zinc-900 shadow-cartoon-sm'
                            : 'text-zinc-900/60 hover:bg-yellow-100 hover:text-zinc-900 dark:text-zinc-100/60 dark:hover:bg-yellow-400/15 dark:hover:text-zinc-100',
                    )}
                >
                    <Icon className="-ml-1 h-4 w-4 stroke-[2.5]" />
                    <span className="ml-1.5 text-sm">{label}</span>
                </button>
            ))}
        </div>
    );
}
