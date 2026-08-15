import { Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Egg,
    LayoutGrid,
    PlusCircle,
    QrCode,
    ScanSearch,
    ShoppingBasket,
    Truck,
    UserRound,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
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
import type { NavItem, UserRole } from '@/types';

function navForRole(role: UserRole | undefined): NavItem[] {
    const items: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    switch (role) {
        case 'FARM':
            items.push(
                {
                    title: 'Batches',
                    href: '/farm/batches',
                    icon: Egg,
                },
                {
                    title: 'Mint',
                    href: '/farm/batches/create',
                    icon: PlusCircle,
                },
            );
            break;
        case 'LOGISTICS':
            items.push(
                {
                    title: 'Logistics',
                    href: '/logistics',
                    icon: Truck,
                },
                {
                    title: 'Scan',
                    href: '/logistics/scan',
                    icon: QrCode,
                },
            );
            break;
        case 'RETAIL':
            items.push({
                title: 'Inventory',
                href: '/retail',
                icon: ShoppingBasket,
            });
            break;
        case 'AUDITOR':
            items.push({
                title: 'Recalls',
                href: '/admin/recalls',
                icon: AlertTriangle,
            });
            break;
        default:
            items.push({
                title: 'Complete Profile',
                href: completeProfile(),
                icon: UserRound,
            });
            break;
    }

    return items;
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
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <SidebarGroup className="mt-auto px-2 py-0">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    className="h-11 py-0 font-cartoon text-sm font-bold uppercase tracking-wider [&>svg]:size-[18px]"
                                >
                                    <button type="button" onClick={openVerify}>
                                        <ScanSearch />
                                        <span>Verify a Batch</span>
                                    </button>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
