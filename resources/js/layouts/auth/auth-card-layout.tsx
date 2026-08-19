import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home } from '@/routes';

export default function AuthCardLayout({
    children,
    title,
    description,
}: PropsWithChildren<{
    name?: string;
    title?: string;
    description?: string;
}>) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-brand-white bg-grid-paper p-6 font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 md:p-10 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            <div className="flex w-full max-w-md flex-col gap-6">
                <Link
                    href={home()}
                    className="flex flex-col items-center gap-3 self-center"
                >
                    <img
                        src="/images/Itlogs.png"
                        alt="ItLogs"
                        className="size-16 shrink-0"
                    />
                    <span className="font-cartoon text-2xl font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                        It<span className="text-orange-600">Logs</span>
                    </span>
                </Link>

                <div className="flex flex-col gap-6">
                    <Card className="rounded-2xl">
                        <CardHeader className="px-8 pt-8 pb-0 text-center">
                            <CardTitle className="font-cartoon text-xl font-bold tracking-wide text-zinc-900 uppercase">
                                {title}
                            </CardTitle>
                            {description && (
                                <CardDescription className="font-sans text-sm font-medium text-zinc-900/60">
                                    {description}
                                </CardDescription>
                            )}
                        </CardHeader>
                        <CardContent className="px-8 py-8">
                            {children}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
