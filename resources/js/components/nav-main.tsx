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

    // Full URL including query params — needed for tab-based nav (e.g. /settings/profile?tab=business)
    const fullUrl =
        typeof window !== 'undefined'
            ? window.location.pathname + window.location.search
            : currentUrl;

    return (
        <SidebarGroup className="px-2 pt-4 pb-0 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            {/* Dashed divider keeps the nav visually separated from the
                mascot header - hidden when the sidebar collapses. */}
            <div
                aria-hidden="true"
                className="mb-4 border-t-2 border-dashed border-zinc-900/15 group-data-[collapsible=icon]:hidden"
            />
            <SidebarMenu className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center">
                {items.map((item) =>
                    item.children ? (
                        <CollapsibleItem
                            key={item.title}
                            item={item}
                            fullUrl={fullUrl}
                            isCurrentUrl={isCurrentUrl}
                            isCurrentOrParentUrl={isCurrentOrParentUrl}
                        />
                    ) : (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(item.href)}
                                tooltip={{ children: item.title }}
                                className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase hover:bg-yellow-50 hover:shadow-[inset_-4px_0_0_0_#facc15] data-[active=true]:bg-yellow-100 data-[active=true]:shadow-[inset_-4px_0_0_0_#f97316] dark:hover:bg-yellow-400/10 dark:hover:shadow-[inset_-4px_0_0_0_#fde047] dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:shadow-[inset_-4px_0_0_0_#fde047] [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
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
    fullUrl,
    isCurrentUrl,
    isCurrentOrParentUrl,
}: {
    item: NavItem;
    fullUrl: string;
    isCurrentUrl: ReturnType<typeof useCurrentUrl>['isCurrentUrl'];
    isCurrentOrParentUrl: ReturnType<
        typeof useCurrentUrl
    >['isCurrentOrParentUrl'];
}) {
    // Compare full URL including query params — e.g. /settings/profile?tab=business
    // so only the active tab shows as active, not all of them.
    const isChildActive = (childHref: string): boolean => {
        const href =
            typeof childHref === 'string' ? childHref : String(childHref);

        try {
            const childFull = href.startsWith('http')
                ? new URL(href).pathname + new URL(href).search
                : href;
            // Normalize: remove leading/trailing slashes and decode for comparison
            const current =
                fullUrl.split('?')[0].replace(/\/$/, '') +
                (fullUrl.includes('?') ? '?' + fullUrl.split('?')[1] : '');

            const child =
                childFull.split('?')[0].replace(/\/$/, '') +
                (childFull.includes('?') ? '?' + childFull.split('?')[1] : '');

            return current === child;
        } catch {
            return isCurrentUrl(childHref);
        }
    };

    // Auto-open if any child is active
    const hasActiveChild = item.children?.some((child) =>
        isChildActive(child.href),
    );
    const [open, setOpen] = useState(hasActiveChild ?? false);

    return (
        <SidebarMenuItem>
            <Collapsible open={open} onOpenChange={setOpen}>
                {' '}
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        isActive={isCurrentOrParentUrl(item.href)}
                        tooltip={{ children: item.title }}
                        className="h-11 py-0 font-cartoon text-sm font-bold tracking-wider uppercase hover:bg-yellow-50 hover:shadow-[inset_-4px_0_0_0_#facc15] data-[active=true]:bg-yellow-100 data-[active=true]:shadow-[inset_-4px_0_0_0_#f97316] dark:hover:bg-yellow-400/10 dark:hover:shadow-[inset_-4px_0_0_0_#fde047] dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:shadow-[inset_-4px_0_0_0_#fde047] [&>svg]:size-[18px] group-data-[collapsible=icon]:[&>svg]:size-6"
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
                    <SidebarMenuSub className="mt-1 ml-2 gap-0.5 border-l-2 border-zinc-900/10 px-2 py-1 dark:border-zinc-100/15">
                        {item.children?.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                                <SidebarMenuSubButton
                                    asChild
                                    isActive={isChildActive(child.href)}
                                    className="h-9 rounded-lg px-3 text-[13px] font-semibold tracking-wide text-zinc-900/60 transition-colors hover:bg-yellow-50 hover:text-zinc-900 hover:shadow-[inset_-3px_0_0_0_#facc15] data-[active=true]:bg-yellow-100 data-[active=true]:text-zinc-900 data-[active=true]:shadow-[inset_-3px_0_0_0_#f97316] dark:text-zinc-100/60 dark:hover:bg-yellow-400/10 dark:hover:text-zinc-100 dark:hover:shadow-[inset_-3px_0_0_0_#fde047] dark:data-[active=true]:bg-yellow-400/15 dark:data-[active=true]:text-zinc-100 dark:data-[active=true]:shadow-[inset_-3px_0_0_0_#fde047]"
                                >
                                    <Link href={child.href} prefetch>
                                        {child.icon && (
                                            <child.icon
                                                className="size-4 shrink-0"
                                                strokeWidth={2}
                                            />
                                        )}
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
