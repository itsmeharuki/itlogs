import { Link } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 pt-4 pb-0">
            {/* Dashed divider keeps the nav visually separated from the
                mascot header - hidden when the sidebar collapses. */}
            <div
                aria-hidden="true"
                className="mb-4 border-t-2 border-dashed border-zinc-900/15 group-data-[collapsible=icon]:hidden"
            />
            <SidebarMenu>
                {items.map((item) =>
                    item.children ? (
                        <CollapsibleItem
                            key={item.title}
                            item={item}
                            isCurrentUrl={isCurrentUrl}
                            isCurrentOrParentUrl={isCurrentOrParentUrl}
                        />
                    ) : (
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
                    ),
                )}
            </SidebarMenu>
        </SidebarGroup>
    );
}

function CollapsibleItem({
    item,
    isCurrentUrl,
    isCurrentOrParentUrl,
}: {
    item: NavItem;
    isCurrentUrl: ReturnType<typeof useCurrentUrl>['isCurrentUrl'];
    isCurrentOrParentUrl: ReturnType<typeof useCurrentUrl>['isCurrentOrParentUrl'];
}) {
    // Auto-open if any child is active
    const hasActiveChild = item.children?.some((child) =>
        isCurrentUrl(child.href),
    );
    const [open, setOpen] = useState(hasActiveChild ?? false);

    return (
        <SidebarMenuItem>
            <Collapsible open={open} onOpenChange={setOpen}>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        isActive={isCurrentOrParentUrl(item.href)}
                        tooltip={{ children: item.title }}
                        className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase data-[active=true]:bg-yellow-100 data-[active=true]:shadow-[inset_-4px_0_0_0_#f97316] dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:shadow-[inset_-4px_0_0_0_#fde047] [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
                    >
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                        <ChevronDown
                            className={`ml-auto size-4 shrink-0 transition-transform duration-200 ${
                                open ? 'rotate-180' : ''
                            }`}
                        />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub className="ml-4 mt-1 gap-0.5 border-l-2 border-zinc-900/10 px-1.5 py-1 dark:border-zinc-100/15">
                        {item.children?.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                                <SidebarMenuSubButton
                                    asChild
                                    isActive={isCurrentUrl(child.href)}
                                    className="h-9 rounded-lg px-3 text-[13px] font-semibold tracking-wide text-zinc-900/60 transition-colors hover:bg-zinc-100 hover:text-zinc-900 data-[active=true]:bg-yellow-100 data-[active=true]:text-zinc-900 dark:text-zinc-100/60 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:text-zinc-100"
                                >
                                    <Link href={child.href} prefetch>
                                        {child.icon && <child.icon className="size-4 shrink-0" strokeWidth={2} />}
                                        <span>{child.title}</span>
                                    </Link>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                        ))}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </Collapsible>
        </SidebarMenuItem>
    );
}
