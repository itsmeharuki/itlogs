import { Link, usePage } from '@inertiajs/react';
import { Egg } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="bg-grid-paper relative grid min-h-svh flex-col items-center justify-center bg-white px-8 py-10 font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            <div className="relative hidden h-full flex-col justify-center border-r-2 border-zinc-900 p-10 lg:flex dark:border-zinc-100/25">
                <div className="bg-grid-paper absolute inset-0 bg-white dark:bg-zinc-900/80" />
                <div className="relative z-10 mx-auto flex max-w-md flex-col gap-6">
                    <Link
                        href={home()}
                        className="flex items-center gap-3"
                    >
                        <span className="flex size-12 items-center justify-center rounded-xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-md dark:border-zinc-100/25">
                            <Egg className="size-6 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="font-cartoon text-xl font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                            {name}
                        </span>
                    </Link>
                    <h2 className="font-cartoon text-3xl font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
                        Every handoff verified on the ledger.
                    </h2>
                    <p className="font-sans text-sm font-medium text-zinc-900/70 dark:text-zinc-100/70">
                        Farm trays to store shelves - every handoff scanned, signed,
                        and verified along the way.
                    </p>
                </div>
            </div>
            <div className="w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    <Link
                        href={home()}
                        className="flex flex-col items-center gap-2 lg:hidden"
                    >
                        <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                            <Egg className="size-7 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="font-cartoon text-xl font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                            {name}
                        </span>
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="font-cartoon text-xl font-bold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
                            {title}
                        </h1>
                        {description && (
                            <p className="font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
