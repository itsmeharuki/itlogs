import { Link, usePage } from '@inertiajs/react';
import { CirclePlus, MessageSquare, ScanSearch } from 'lucide-react';
import { navForRole } from '@/components/layout/app-sidebar';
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
        case 'Notifications':
            return 'Alerts';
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
    const isFarm = role === 'farm';

    // Exact-match each item to its page so navigating to a sibling (e.g.
    // Inventory, History) doesn't leave the first item (Home) highlighted.
    const isActive = (href: NavItem['href']): boolean => isCurrentUrl(href);

    if (profileIncomplete) {
        return null;
    }

    const mobileItems = items.filter((item) => {
        if (isFarm && item.title === 'Settings') {
            return false;
        }

        return true;
    });

    // Base classes shared by every tab (links, actions, assistant) so the
    // bar stays visually consistent — frosted glass + Material-style tabs.
    const tabClass = cn(
        'group relative flex min-h-[56px] min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 transition-all active:scale-95',
    );

    const inactiveIconClass =
        'text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-100';
    const inactiveLabelClass =
        'text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-100';

    const renderNavItem = (item: NavItem) => {
        const active = isActive(item.href);

        return (
            <Link
                key={item.title}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={tabClass}
            >
                <span
                    className={cn(
                        'flex size-9 items-center justify-center rounded-full transition-colors',
                        active && 'bg-orange-500/12',
                    )}
                >
                    {item.icon && (
                        <item.icon
                            className={cn(
                                'size-[22px] transition-all',
                                active
                                    ? 'stroke-[2.5] text-orange-500'
                                    : inactiveIconClass,
                            )}
                        />
                    )}
                </span>
                <span
                    className={cn(
                        'max-w-full truncate px-0.5 text-[10px] leading-none font-semibold tracking-wide',
                        active ? 'text-orange-500' : inactiveLabelClass,
                    )}
                >
                    {shortLabel(item.title)}
                </span>
            </Link>
        );
    };

    // Primary action as a regular tab — same look as page tabs:
    // Farm → New Batch, everyone else → Verify (opens the scanner).
    const actionTab = isFarm ? (
        <button
            type="button"
            onClick={() => (window.location.href = '/farm/batches?create=1')}
            className={tabClass}
        >
            <span className="flex size-9 items-center justify-center rounded-full transition-colors">
                <CirclePlus
                    className={cn(
                        'size-[22px] transition-all',
                        inactiveIconClass,
                    )}
                />
            </span>
            <span
                className={cn(
                    'text-[10px] leading-none font-semibold tracking-wide',
                    inactiveLabelClass,
                )}
            >
                New
            </span>
        </button>
    ) : (
        <button type="button" onClick={openVerify} className={tabClass}>
            <span className="flex size-9 items-center justify-center rounded-full transition-colors">
                <ScanSearch
                    className={cn(
                        'size-[22px] transition-all',
                        inactiveIconClass,
                    )}
                />
            </span>
            <span
                className={cn(
                    'text-[10px] leading-none font-semibold tracking-wide',
                    inactiveLabelClass,
                )}
            >
                Verify
            </span>
        </button>
    );

    return (
        <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200/70 bg-white/85 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden dark:border-zinc-100/15 dark:bg-zinc-900/85"
        >
            <div className="flex items-stretch px-1 pt-1">
                {mobileItems.map((item) => renderNavItem(item))}
                {actionTab}

                {/* Assistant — same tab style, with active state on /chat */}
                <Link
                    href="/chat"
                    aria-current={isActive('/chat') ? 'page' : undefined}
                    className={tabClass}
                >
                    <span
                        className={cn(
                            'flex size-9 items-center justify-center rounded-full transition-colors',
                            isActive('/chat') && 'bg-orange-500/12',
                        )}
                    >
                        <MessageSquare
                            className={cn(
                                'size-[22px] transition-all',
                                isActive('/chat')
                                    ? 'stroke-[2.5] text-orange-500'
                                    : inactiveIconClass,
                            )}
                        />
                    </span>
                    <span
                        className={cn(
                            'text-[10px] leading-none font-semibold tracking-wide',
                            isActive('/chat')
                                ? 'text-orange-500'
                                : inactiveLabelClass,
                        )}
                    >
                        Assistant
                    </span>
                </Link>
            </div>
        </nav>
    );
}
