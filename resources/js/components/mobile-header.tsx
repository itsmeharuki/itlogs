import AppLogo from '@/components/app-logo';

export function MobileHeader() {
    return (
        <div className="flex items-center gap-2.5 border-b-2 border-zinc-900 bg-brand-white px-4 py-3 md:hidden dark:border-white/10 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
            <AppLogo showName={false} className="size-9 shrink-0" />
            <div className="min-w-0">
                <span className="font-cartoon text-lg font-extrabold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                    It<span className="text-orange-600">Logs</span>
                </span>
                <span className="block text-[10px] font-bold tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                    Egg History Tracker
                </span>
            </div>
        </div>
    );
}
