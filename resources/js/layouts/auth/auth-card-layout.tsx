import { Link } from '@inertiajs/react';
import { Egg } from 'lucide-react';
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
        <div className="bg-grid-paper flex min-h-svh flex-col items-center justify-center gap-6 bg-white p-6 font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 md:p-10 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            <div className="flex w-full max-w-md flex-col gap-6">
                <Link
                    href={home()}
                    className="flex flex-col items-center gap-3 self-center"
                >
                    <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                        <Egg className="size-7 stroke-[2.5] text-zinc-900" />
                    </span>
                    <span className="font-cartoon text-2xl font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                        it<span className="text-orange-600">Logs</span>
                    </span>
                </Link>

                <div className="flex flex-col gap-6">
                    <Card className="rounded-2xl">
                        <CardHeader className="px-8 pt-8 pb-0 text-center">
                            <CardTitle className="font-cartoon text-xl font-bold uppercase tracking-wide text-zinc-900">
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
