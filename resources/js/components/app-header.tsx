import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

export function AppHeader({ breadcrumbs = [] }: Props) {
    const page = usePage();
    const { auth } = page.props;
    const getInitials = useInitials();

    return (
        <>
            <div className="border-b-2 border-zinc-900 bg-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
                <div className="mx-auto flex h-16 items-center px-4 md:max-w-7xl">
                    {/* Mobile Menu */}
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="mr-2 h-[44px] w-[44px]"
                                    aria-label="Open navigation menu"
                                >
                                    <Menu className="size-5 stroke-[2.5]" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="flex h-full w-64 flex-col items-stretch justify-between border-r-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-900"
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

                    <Link
                        href={dashboard()}
                        prefetch
                        className="flex items-center space-x-2"
                    >
                        <AppLogo />
                    </Link>

                    <div className="ml-auto flex items-center space-x-2">
                        <ThemeToggle />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="size-11 rounded-xl border-2 border-transparent p-1 shadow-cartoon-sm"
                                >
                                    <Avatar className="size-8 overflow-hidden rounded-lg">
                                        <AvatarImage
                                            src={userAvatarUrl(
                                                auth.user?.avatar,
                                            )}
                                            alt={auth.user?.name ?? undefined}
                                        />
                                        <AvatarFallback className="rounded-lg bg-yellow-400 text-zinc-900">
                                            {getInitials(auth.user?.name ?? '')}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                {auth.user && (
                                    <UserMenuContent user={auth.user} />
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
            {breadcrumbs.length > 1 && (
                <div className="flex w-full border-b-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
                    <div className="mx-auto flex h-12 w-full items-center justify-start px-4 text-zinc-900/60 md:max-w-7xl dark:text-zinc-100/60">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </>
    );
}
