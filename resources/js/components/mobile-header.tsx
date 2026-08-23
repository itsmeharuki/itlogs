import { Menu } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';

export function MobileHeader() {
    const { toggleSidebar } = useSidebar();

    return (
        <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-brand-white px-4 py-3 md:hidden dark:border-white/10 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
            <AppLogo showName={false} className="size-9 shrink-0" />
            <div className="min-w-0 flex-1">
                <span className="font-cartoon text-lg font-extrabold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                    It<span className="text-orange-600">Logs</span>
                </span>
                <span className="block text-[10px] font-bold tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                    Egg History Tracker
                </span>
            </div>
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-9 w-9 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Open navigation menu"
            >
                <Menu className="size-5 stroke-[2.5] text-zinc-900/70 dark:text-zinc-100/70" />
            </Button>
        </div>
    );
}
