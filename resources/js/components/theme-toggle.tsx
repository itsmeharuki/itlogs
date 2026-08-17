import { Check, Monitor, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import type { Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const THEME_OPTIONS: { value: Appearance; label: string; icon: LucideIcon }[] =
    [
        { value: 'light', label: 'Light', icon: Sun },
        { value: 'dark', label: 'Dark', icon: Moon },
        { value: 'system', label: 'System', icon: Monitor },
    ];

export function ThemeToggle() {
    const { appearance, resolvedAppearance, updateAppearance } = useAppearance();

    const CurrentIcon = resolvedAppearance === 'dark' ? Moon : Sun;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-11 rounded-xl border-2 border-transparent bg-white p-1 shadow-cartoon-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none dark:backdrop-blur-md dark:hover:bg-yellow-400/20"
                    aria-label="Toggle theme"
                    data-test="theme-toggle"
                >
                    <CurrentIcon className="size-5 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel className="font-cartoon text-xs font-bold tracking-wider text-zinc-900/60 uppercase dark:text-zinc-100/60">
                    Theme
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-900/10 dark:bg-zinc-100/10" />
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                    <DropdownMenuItem
                        key={value}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            'min-h-[44px] cursor-pointer font-cartoon text-xs font-bold tracking-wider uppercase',
                            appearance === value && 'bg-yellow-100 dark:bg-yellow-400/15',
                        )}
                    >
                        <Icon className="size-4 stroke-[2.5]" />
                        <span className="flex-1">{label}</span>
                        {appearance === value && <Check className="size-4" />}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
