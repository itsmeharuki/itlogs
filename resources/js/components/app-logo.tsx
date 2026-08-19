import { usePage } from '@inertiajs/react';

import { cn } from '@/lib/utils';

export default function AppLogo({
    showName = true,
    className,
}: {
    showName?: boolean;
    className?: string;
}) {
    const { name } = usePage().props;

    return (
        <>
            <img
                src="/images/Itlogs.png"
                alt={name}
                className={cn('size-10 shrink-0', className)}
            />
            {showName && (
                <div className="ml-2 grid flex-1 text-left text-sm">
                    <span className="mb-0.5 truncate leading-tight font-semibold text-zinc-900 dark:text-zinc-100">
                        {name}
                    </span>
                    <span className="truncate text-[10px] font-medium tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                        Egg History Tracker
                    </span>
                </div>
            )}
        </>
    );
}
