import { Link, usePage } from '@inertiajs/react';
import { CirclePlus, MessageSquare, ScanSearch } from 'lucide-react';
import { navForRole } from '@/components/app-sidebar';
import { useVerify } from '@/contexts/verify-context';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem, UserRole } from '@/types';

function shortLabel(title: string): string {
    switch (title) {
        case 'Complete Profile':
            return 'Profile';
        case 'Distributor':
            return 'Home';
        case 'Inventory':
            return 'Stock';
        default:
            return title;
    }
}

export function MobileNav() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const { openVerify } = useVerify();
    const role = auth.user?.role as UserRole | undefined;
    const profileIncomplete = auth.profileIncomplete as boolean | undefined;
    const items = navForRole(role);
    const showVerify = role !== 'FARM';
    const isFarm = role === 'FARM';

    // Exact-match each item to its page so navigating to a sibling (e.g.
    // Inventory, History) doesn't leave the first item (Home) highlighted.
    const isActive = (href: NavItem['href']): boolean => isCurrentUrl(href);

    if (profileIncomplete) return null;

    const mobileItems = items.filter((item) => {
        if (isFarm && item.title === 'Settings') return false;
        return true;
    });

    // Split the nav items evenly around the center FAB so the bar stays
    // balanced as roles gain more entries (e.g. Inventory).
    const midIndex = Math.ceil(mobileItems.length / 2);
    const leftItems = mobileItems.slice(0, midIndex);
    const rightItems = mobileItems.slice(midIndex);

    const renderNavItem = (item: NavItem) => {
        const active = isActive(item.href);
        return (
            <Link
                key={item.title}
                href={item.href}
                className={cn(
                    'group flex min-h-[52px] min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-0.5 transition-all active:scale-[0.96]',
                    active
                        ? 'text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-900/45 hover:text-zinc-900 dark:text-zinc-100/45 dark:hover:text-zinc-100',
                )}
            >
                <span
                    className={cn(
                        'flex size-7 items-center justify-center rounded-lg transition-colors',
                        active && 'bg-orange-500',
                    )}
                >
                    {item.icon && (
                        <item.icon
                            className={cn(
                                'size-5 stroke-[2.5]',
                                active
                                    ? 'text-zinc-900'
                                    : 'text-zinc-900/45 group-hover:text-zinc-900 dark:text-zinc-100/45 dark:group-hover:text-zinc-100',
                            )}
                        />
                    )}
                </span>
                <span className="max-w-full truncate px-0.5 text-[10px] leading-tight font-semibold">
                    {shortLabel(item.title)}
                </span>
            </Link>
        );
    };

    return (
        <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200 bg-brand-white/95 backdrop-blur-md md:hidden dark:border-white/10 dark:bg-zinc-900/95"
            style={{
                paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))',
            }}
        >
            <div className="relative flex items-stretch px-2 pt-1.5">
                {leftItems.map((item) => renderNavItem(item))}
                {rightItems.map((item) => renderNavItem(item))}

                <Link
                    href="/chat"
                    className="group flex min-h-[52px] min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-zinc-900/45 transition-all hover:text-zinc-900 active:scale-[0.96] dark:text-zinc-100/45 dark:hover:text-zinc-100"
                >
                    <span className="flex size-7 items-center justify-center rounded-lg transition-colors">
                        <MessageSquare className="size-5 stroke-[2.5] text-zinc-900/45 group-hover:text-zinc-900 dark:text-zinc-100/45 dark:group-hover:text-zinc-100" />
                    </span>
                    <span className="max-w-full truncate px-0.5 text-[10px] leading-tight font-semibold">
                        Assistant
                    </span>
                </Link>
            </div>

            {/* CENTER FAB */}
            {isFarm ? (
                <button
                    type="button"
                    onClick={() => (window.location.href = '/farm/batches?create=1')}
                    className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[62px] active:scale-95 transition-transform"
                >
                    <span className="flex size-[68px] items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/40 ring-4 ring-white dark:ring-zinc-900">
                        <CirclePlus className="size-9 stroke-[2.5]" />
                    </span>
                </button>
            ) : showVerify ? (
                <button
                    type="button"
                    onClick={openVerify}
                    className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[62px] active:scale-95 transition-transform"
                >
                    <span className="flex size-[68px] items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/40 ring-4 ring-white dark:ring-zinc-900">
                        <ScanSearch className="size-9 stroke-[2.5]" />
                    </span>
                </button>
            ) : null}
        </nav>
    );
}
