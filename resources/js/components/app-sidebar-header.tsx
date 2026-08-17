import { usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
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
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();
    const user = auth.user;

    return (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border/50 bg-background/90 px-4 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
                {/* Mobile uses the bottom tab bar instead of the sidebar */}
                <div className="hidden md:flex">
                    <SidebarToggle />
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
