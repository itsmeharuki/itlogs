import { Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Egg,
    LayoutGrid,
    ScanSearch,
    Settings,
    ShoppingBasket,
    Truck,
    UserRound,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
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
} from '@/components/ui/sidebar';
import { useVerify } from '@/contexts/verify-context';
import { dashboard } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import type { NavItem, UserRole } from '@/types';

export function navForRole(role: UserRole | undefined): NavItem[] {
    // Role users land directly on their workspace - no extra dashboard hop.
    const common: NavItem[] = [
        {
            title: 'Settings',
            href: editProfile(),
            icon: Settings,
        },
    ];

    switch (role) {
        case 'FARM':
            return [
                {
                    title: 'Batches',
                    href: '/farm/batches',
                    icon: Egg,
                },
                ...common,
            ];
        case 'LOGISTICS':
            return [
                {
                    title: 'Logistics',
                    href: '/logistics',
                    icon: Truck,
                },
                ...common,
            ];
        case 'RETAIL':
            return [
                {
                    title: 'Inventory',
                    href: '/retail',
                    icon: ShoppingBasket,
                },
                ...common,
            ];
        default:
            return [
                {
                    title: 'Dashboard',
                    href: dashboard(),
                    icon: LayoutGrid,
                },
                ...(role === 'AUDITOR'
                    ? [
                          {
                              title: 'Recalls',
                              href: '/admin/recalls',
                              icon: AlertTriangle,
                          },
                      ]
                    : [
                          {
                              title: 'Complete Profile',
                              href: editProfile(),
                              icon: UserRound,
                          },
                      ]),
                ...common,
            ];
    }
}

export function AppSidebar() {
    const { auth } = usePage().props;
    const { openVerify } = useVerify();
    const mainNavItems = navForRole(auth.user?.role as UserRole | undefined);

    return (
        <Sidebar collapsible="icon" variant="inset">
            {/* Dot pattern layer - sits behind the content, keeping the
                sidebar from feeling like a flat white slab. */}
            <div className="flex h-full min-h-0 w-full flex-col bg-dot-grid">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                size="lg"
                                asChild
                                className="h-14 hover:bg-transparent data-[active=true]:bg-transparent cursor-default"
                            >
                                <Link href={dashboard()} prefetch>
                                    <AppLogo
                                        showName={false}
                                        className="size-14 group-data-[collapsible=icon]:size-10"
                                    />
                                    {/* Wordmark sits on the same line as the mascot logo */}
                                    <span className="grid flex-1 gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                                        <span className="truncate font-cartoon text-2xl font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                            It
                                            <span className="text-orange-600">
                                                Logs
                                            </span>
                                        </span>
                                        <span className="text-[10px] font-semibold leading-normal tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                            Egg History Tracker
                                        </span>
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <NavMain items={mainNavItems} />
                </SidebarContent>{' '}
                {/* The farm is the origin source - there is nothing to verify */}
                {auth.user?.role !== 'FARM' && (
                    <SidebarFooter>
                        <SidebarGroup className="mt-auto px-2 py-0">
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
                    </SidebarFooter>
                )}
            </div>
        </Sidebar>
    );
}
