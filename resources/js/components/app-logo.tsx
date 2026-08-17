import { usePage } from '@inertiajs/react';

export default function AppLogo({ showName = true }: { showName?: boolean }) {
    const { name } = usePage().props;

    return (
        <>
            <img
                src="/images/mascot.png"
                alt={name}
                className="size-10 shrink-0"
            />
            {showName && (
                <div className="ml-2 grid flex-1 text-left text-sm">
                    <span className="mb-0.5 truncate leading-tight font-semibold text-zinc-900 dark:text-zinc-100">
                        {name}
                    </span>
                </div>
            )}
        </>
    );
}
