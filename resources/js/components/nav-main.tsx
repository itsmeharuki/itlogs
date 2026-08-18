import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 pt-4 pb-0">
            {/* Dashed divider keeps the nav visually separated from the
                mascot header - hidden when the sidebar collapses. */}
            <div
                aria-hidden="true"
                className="mb-4 border-t-2 border-dashed border-zinc-900/15 group-data-[collapsible=icon]:hidden"
            />
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            tooltip={{ children: item.title }}
                            className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase data-[active=true]:bg-yellow-100 data-[active=true]:shadow-[inset_-4px_0_0_0_#f97316] dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:shadow-[inset_-4px_0_0_0_#fde047] [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
