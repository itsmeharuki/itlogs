import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    Boxes,
    ChevronLeft,
    Egg,
    KeyRound,
    LayoutGrid,
    MapPin,
    ScanSearch,
    ScrollText,
    Settings,
    ShieldCheck,
    SlidersHorizontal,
    Trash2,
    Truck,
    UserRound,
    MessageSquare,
} from 'lucide-react';
import AppLogo from '@/components/layout/app-logo';
import { NavMain } from '@/components/layout/nav-main';
import { UserMenuContent } from '@/components/layout/user-menu-content';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useChat } from '@/contexts/chat-context';
import { useVerify } from '@/contexts/verify-context';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import type { NavItem, UserRole } from '@/types';

const SETTINGS_CHILDREN: NavItem[] = [
    { title: 'Personal Info', href: '/settings/profile', icon: UserRound },
    { title: 'Business', href: '/settings/profile?tab=business', icon: MapPin },
    {
        title: 'Password',
        href: '/settings/profile?tab=password',
        icon: KeyRound,
    },
    { title: 'Delete', href: '/settings/profile?tab=delete', icon: Trash2 },
];

export function navForRole(role: UserRole | undefined): NavItem[] {
    const common: NavItem[] = [
        {
            title: 'Settings',
            href: editProfile(),
            icon: Settings,
            children: SETTINGS_CHILDREN,
        },
    ];
    const workspaceItems: NavItem[] = [
        { title: 'Notifications', href: '/notifications', icon: Bell },
        {
            title: 'Stock Adjustments',
            href: '/inventory/adjustments',
            icon: SlidersHorizontal,
        },
        { title: 'Policies', href: '/system-policies', icon: ShieldCheck },
        ...common,
    ];

    switch (role) {
        case 'farm':
            return [
                {
                    title: 'Batches',
                    href: '/farm/batches',
                    icon: Egg,
                },
                {
                    title: 'Inventory',
                    href: '/farm/inventory',
                    icon: Boxes,
                },
                {
                    title: 'History',
                    href: '/farm/history',
                    icon: Truck,
                },
                {
                    title: 'Audit Trail',
                    href: '/farm/audit',
                    icon: ScrollText,
                },
                ...workspaceItems,
            ];
        case 'distributor':
            return [
                {
                    title: 'Distributor',
                    href: '/logistics',
                    icon: Truck,
                },
                {
                    title: 'Inventory',
                    href: '/logistics/inventory',
                    icon: Boxes,
                },
                {
                    title: 'History',
                    href: '/logistics/history',
                    icon: Truck,
                },
                ...workspaceItems,
            ];
        case 'retailer':
            return [
                {
                    title: 'History',
                    href: '/retail/history',
                    icon: Truck,
                },
                ...workspaceItems,
            ];
        default:
            return [
                {
                    title: 'Dashboard',
                    href: dashboard(),
                    icon: LayoutGrid,
                },
                {
                    title: 'Complete Profile',
                    href: editProfile(),
                    icon: UserRound,
                },
                ...common,
            ];
    }
}

export function AppSidebar() {
    const { auth } = usePage().props;
    const { openVerify } = useVerify();
    const { openChat } = useChat();
    const { state, toggleSidebar } = useSidebar();
    const getInitials = useInitials();
    const mainNavItems = navForRole(auth.user?.role as UserRole | undefined);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <div className="flex h-full min-h-0 w-full flex-col bg-dot-grid">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            {state === 'expanded' ? (
                                <div className="flex items-center gap-1">
                                    <Link
                                        href={dashboard()}
                                        prefetch
                                        className="flex flex-1 items-center gap-2.5 overflow-hidden rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    >
                                        <AppLogo
                                            showName={false}
                                            className="size-14 shrink-0 self-center"
                                        />
                                        <span className="grid flex-1 gap-1 self-center leading-none">
                                            <span className="truncate font-cartoon text-2xl leading-tight font-extrabold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                                It
                                                <span className="text-orange-600">
                                                    Logs
                                                </span>
                                            </span>
                                            <span className="text-sm font-bold tracking-wide text-zinc-900/70 dark:text-zinc-100/70">
                                                Egg History Tracker
                                            </span>
                                            <span className="mt-1 inline-flex w-fit items-center rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-orange-700 uppercase dark:bg-orange-500/20 dark:text-orange-400">
                                                {auth.user?.role ?? 'No Role'}
                                            </span>
                                        </span>
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={toggleSidebar}
                                        aria-label="Collapse sidebar"
                                        className="shrink-0 rounded-lg p-2 text-zinc-900/50 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-100/50 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                    >
                                        <ChevronLeft className="size-5 stroke-[2.5]" />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={toggleSidebar}
                                    aria-label="Expand sidebar"
                                    className="flex w-full items-center justify-center rounded-xl py-2.5 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    <AppLogo
                                        showName={false}
                                        className="size-10"
                                    />
                                </button>
                            )}
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>

                <SidebarContent>
                    <NavMain items={mainNavItems} />
                </SidebarContent>

                <SidebarFooter>
                    {/* ItLogs Chatbot */}
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
                                        onClick={() => {
                                            if (window.innerWidth >= 768) {
                                                openChat();
                                            } else {
                                                router.visit('/chat');
                                                toggleSidebar();
                                            }
                                        }}
                                    >
                                        <MessageSquare />
                                        <span>ItLogs Assistant</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>

                    {/* Verify a batch - non-farm only */}
                    {auth.user?.role !== 'farm' && (
                        <SidebarGroup className="px-2 py-0">
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            asChild
                                            className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
                                        >
                                            <button
                                                type="button"
                                                onClick={openVerify}
                                            >
                                                <ScanSearch />
                                                <span>Verify a Batch</span>
                                            </button>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    )}

                    {/* User profile - always visible */}
                    <SidebarGroup className="px-2 py-2">
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    {auth.user && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <SidebarMenuButton
                                                    size="lg"
                                                    className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                                >
                                                    <Avatar className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-zinc-200 dark:border-white/10">
                                                        <AvatarImage
                                                            src={userAvatarUrl(
                                                                auth.user
                                                                    .avatar,
                                                            )}
                                                            alt={
                                                                auth.user
                                                                    .name ??
                                                                undefined
                                                            }
                                                        />
                                                        <AvatarFallback className="rounded-full bg-yellow-400 text-zinc-900">
                                                            {getInitials(
                                                                auth.user
                                                                    .name ?? '',
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0 flex-1 overflow-hidden text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                                        <span className="block max-w-[120px] truncate font-semibold text-zinc-900 dark:text-zinc-100">
                                                            {auth.user.name}
                                                        </span>
                                                        <span className="block max-w-[120px] truncate text-xs text-zinc-500 dark:text-zinc-400">
                                                            {auth.user.email}
                                                        </span>
                                                    </div>
                                                </SidebarMenuButton>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                className="w-72 rounded-lg"
                                                side="top"
                                                align="center"
                                                sideOffset={4}
                                            >
                                                <UserMenuContent
                                                    user={auth.user}
                                                />
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarFooter>
            </div>
        </Sidebar>
    );
}
