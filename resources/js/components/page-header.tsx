import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
};

export function PageHeader({
    eyebrow,
    title,
    description,
    actions,
    className,
}: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-wrap items-end justify-between gap-4',
                className,
            )}
        >
            <div className="min-w-0">
                {eyebrow && (
                    <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        {eyebrow}
                    </span>
                )}
                <h1 className="mt-3 hidden font-cartoon text-3xl font-bold tracking-wide text-zinc-900 uppercase sm:block sm:text-4xl dark:text-zinc-100">
                    {title}
                </h1>
                {description && (
                    <p className="mt-2 hidden max-w-2xl font-sans text-sm font-medium text-zinc-900/60 sm:block dark:text-zinc-100/60">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                    {actions}
                </div>
            )}
        </div>
    );
}
