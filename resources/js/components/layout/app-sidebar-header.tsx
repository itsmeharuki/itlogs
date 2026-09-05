import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import AppLogo from '@/components/layout/app-logo';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/layout/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

/**
 * Premium sidebar collapse toggle - a clean hamburger in a soft pill that
 * matches the dashboard cards. Replaces the default shadcn panel icon.
 */
function SidebarToggle() {
    const { toggleSidebar } = useSidebar();

    return (
        <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="flex size-10 cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-yellow-400 text-zinc-900 shadow-sm transition-colors hover:bg-yellow-500 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none dark:bg-yellow-400 dark:text-zinc-900 dark:hover:bg-yellow-500"
        >
            <Menu className="size-5 stroke-[2.5]" />
        </button>
    );
}

export function AppSidebarHeader({
    breadcrumbs: layoutBreadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const pageProps = usePage().props;
    const breadcrumbs =
        (pageProps.breadcrumbs as BreadcrumbItemType[] | undefined) ??
        layoutBreadcrumbs;
    const getInitials = useInitials();
    const user = pageProps.auth.user;

    return (
        <header className="sticky top-0 z-40 shrink-0 border-b border-sidebar-border/50 bg-background/90 backdrop-blur-md">
            {/* ── Desktop: single row ── */}
            <div className="hidden h-16 items-center gap-2 px-6 md:flex lg:px-8">
                <div className="flex items-center gap-2.5">
                    <SidebarToggle />
                    {breadcrumbs.length > 0 && (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    )}
                </div>

                <div className="ml-auto flex items-center gap-2">
                    {user && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Open profile menu"
                                    className="flex size-11 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-80"
                                >
                                    <Avatar className="size-9 overflow-hidden rounded-full border-2 border-zinc-200 dark:border-white/10">
                                        <AvatarImage
                                            src={userAvatarUrl(user.avatar)}
                                            alt={user.name ?? undefined}
                                        />
                                        <AvatarFallback className="rounded-full bg-yellow-400 text-zinc-900">
                                            {getInitials(user.name ?? '')}
                                        </AvatarFallback>
                                    </Avatar>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>

            {/* ── Mobile: two rows — logo on top, breadcrumb below ── */}
            <div className="flex h-auto flex-col px-4 md:hidden">
                <div className="flex h-11 items-center justify-between">
                    <Link href="/" prefetch className="flex items-center gap-2">
                        <AppLogo showName={false} className="size-8" />
                        <span className="font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase">
                            It<span className="text-orange-600">Logs</span>
                        </span>
                    </Link>

                    {user && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Open profile menu"
                                    className="flex size-10 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-80"
                                >
                                    <Avatar className="size-8 overflow-hidden rounded-full border-2 border-zinc-200">
                                        <AvatarImage
                                            src={userAvatarUrl(user.avatar)}
                                            alt={user.name ?? undefined}
                                        />
                                        <AvatarFallback className="rounded-full bg-yellow-400 text-zinc-900">
                                            {getInitials(user.name ?? '')}
                                        </AvatarFallback>
                                    </Avatar>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>

                {breadcrumbs.length > 0 && (
                    <div className="-mt-2.5 pl-[42px] leading-none">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                )}
            </div>
        </header>
    );
}
