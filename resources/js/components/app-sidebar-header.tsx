import { usePage } from '@inertiajs/react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();
    const user = auth.user;

    return (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border/50 bg-background/90 px-4 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
                {/* Mobile uses the bottom tab bar instead of the sidebar */}
                <div className="hidden md:flex">
                    <SidebarTrigger className="-ml-1" />
                </div>
                {/* Only show the trail when it adds context - a single crumb
                    that duplicates the page title is just noise. */}
                {breadcrumbs.length > 1 && (
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                )}
            </div>

            <div className="ml-auto flex items-center gap-2">
                <ThemeToggle />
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
        </header>
    );
}
