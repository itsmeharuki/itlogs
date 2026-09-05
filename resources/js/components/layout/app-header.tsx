import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import AppLogo from '@/components/layout/app-logo';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

export function AppHeader({ breadcrumbs = [] }: Props) {
    return (
        <>
            <div className="border-b-2 border-zinc-900 bg-brand-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
                <div className="mx-auto flex h-16 items-center px-4 md:max-w-7xl">
                    {/* Mascot + Hamburger */}
                    <div className="flex items-center gap-2">
                        <Link
                            href={dashboard()}
                            prefetch
                            className="flex items-center space-x-2"
                        >
                            <AppLogo />
                        </Link>

                        {/* Mobile Menu - right of mascot */}
                        <div className="lg:hidden">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                        aria-label="Open navigation menu"
                                    >
                                        <ChevronRight className="size-4 stroke-[2.5] text-zinc-900/60 dark:text-zinc-100/60" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent
                                    side="left"
                                    className="flex h-full w-64 flex-col items-stretch justify-between border-r-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-900"
                                >
                                    <SheetTitle className="sr-only">
                                        Navigation menu
                                    </SheetTitle>
                                    <SheetHeader className="flex justify-start text-left">
                                        <AppLogo />
                                    </SheetHeader>
                                    <div className="flex h-full flex-1 flex-col p-4">
                                        <Link
                                            href={dashboard()}
                                            className="flex items-center gap-3 rounded-xl border-2 border-transparent bg-yellow-400 px-3 py-2.5 font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-sm"
                                        >
                                            Dashboard
                                        </Link>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </div>
            </div>
            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-zinc-900/60 md:max-w-7xl dark:text-zinc-100/60">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </>
    );
}
