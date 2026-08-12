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
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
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
            break;
    }

    return items;
}

const footerNavItems: NavItem[] = [
    {
        title: 'Verify',
        href: '/trace/lookup',
        icon: ScanSearch,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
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
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
