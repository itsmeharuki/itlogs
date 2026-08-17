import { Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Egg,
    LayoutGrid,
    PlusCircle,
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
import { complete as completeProfile } from '@/routes/profile';
import { edit as editProfile } from '@/routes/profile';
import type { NavItem, UserRole } from '@/types';

function settingsItem(): NavItem {
    return {
        title: 'Settings',
        href: editProfile(),
        icon: Settings,
    };
}

export function navForRole(role: UserRole | undefined): NavItem[] {
    // Role users land directly on their workspace - no extra dashboard hop.
    switch (role) {
        case 'FARM':
            return [
                {
                    title: 'Batches',
                    href: '/farm/batches',
                    icon: Egg,
                },
                {
                    title: 'Record Batch',
                    href: '/farm/batches/create',
                    icon: PlusCircle,
                },
                settingsItem(),
            ];
        case 'LOGISTICS':
            return [
                {
                    title: 'Logistics',
                    href: '/logistics',
                    icon: Truck,
                },
                settingsItem(),
            ];
        case 'RETAIL':
            return [
                {
                    title: 'Inventory',
                    href: '/retail',
                    icon: ShoppingBasket,
                },
                settingsItem(),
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
                              href: completeProfile(),
                              icon: UserRound,
                          },
                      ]),
                settingsItem(),
            ];
    }
}

export function AppSidebar() {
    const { auth } = usePage().props;
    const { openVerify } = useVerify();
    const mainNavItems = navForRole(auth.user?.role as UserRole | undefined);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                {/* Image only - the ItLogs wordmark lives in the nav group label below. */}
                                <AppLogo showName={false} />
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
                                        className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase [&>svg]:size-[18px]"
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
        </Sidebar>
    );
}
