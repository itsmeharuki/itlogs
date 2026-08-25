import { Link, usePage } from '@inertiajs/react';
import { CirclePlus, MessageSquare, ScanSearch } from 'lucide-react';
import { navForRole } from '@/components/app-sidebar';
import { useVerify } from '@/contexts/verify-context';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem, UserRole } from '@/types';

function shortLabel(title: string): string {
    return title === 'Complete Profile' ? 'Profile' : title;
}

export function MobileNav() {
    const { auth } = usePage().props;
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();
    const { openVerify } = useVerify();
    const role = auth.user?.role as UserRole | undefined;
    const items = navForRole(role);
    // The farm is the origin source - there is nothing to verify.
    const showVerify = role !== 'FARM';
    const isFarm = role === 'FARM';

    const isActive = (href: NavItem['href'], index: number): boolean => {
        // The first item is the role's home page - it stays highlighted on
        // any of its sub-pages. The rest match exactly.
        return index === 0 ? isCurrentOrParentUrl(href) : isCurrentUrl(href);
    };

    // Split nav items so the FAB (New Batch / Verify) sits in the CENTER
    // FARM:  [Batches] → FAB → [Settings, Assistant]  (4 slots)
    // OTHER: [Role, Available] → FAB → [Settings, Assistant]  (5 slots)
    const midIndex = isFarm ? 1 : 2;
    const leftItems = items.slice(0, midIndex);
    const rightItems = items.slice(midIndex);

    const renderNavItem = (item: NavItem, index: number) => {
        const active = isActive(item.href, index);
        return (
            <Link
                key={item.title}
                href={item.href}
                className={cn(
                    'group flex min-h-[52px] flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-1 transition-all active:scale-[0.96]',
                    active
                        ? 'text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-900/45 hover:text-zinc-900 dark:text-zinc-100/45 dark:hover:text-zinc-100',
                )}
            >
                <span
                    className={cn(
                        'flex size-8 items-center justify-center rounded-lg transition-colors',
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
                <span className="max-w-full truncate text-[11px] font-semibold">
                    {shortLabel(item.title)}
                </span>
            </Link>
        );
    };

    return (
        <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200 bg-brand-white/95 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden dark:border-white/10 dark:bg-zinc-900/95"
        >
            <div className="flex items-stretch justify-around px-2 pt-1.5">
                {/* Left side items */}
                {leftItems.map((item, i) => renderNavItem(item, i))}

                {/* CENTER FAB — New Batch (farm) or Verify (others) */}
                {isFarm ? (
                    <button
                        type="button"
                        onClick={() => window.location.href = '/farm/batches?create=1'}
                        className="group flex min-h-[52px] flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-1 text-zinc-900/45 transition-all hover:text-zinc-900 active:scale-[0.96] dark:text-zinc-100/45 dark:hover:text-zinc-100"
                    >
                        <span className="flex size-14 -mt-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/40 ring-4 ring-white dark:ring-zinc-900">
                            <CirclePlus className="size-7" />
                        </span>
                        <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400">
                            New Batch
                        </span>
                    </button>
                ) : showVerify ? (
                    <button
                        type="button"
                        onClick={openVerify}
                        className="group flex min-h-[52px] flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-1 text-zinc-900/45 transition-all hover:text-zinc-900 active:scale-[0.96] dark:text-zinc-100/45 dark:hover:text-zinc-100"
                    >
                        <span className="flex size-14 -mt-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-xl shadow-orange-500/40 ring-4 ring-white dark:ring-zinc-900">
                            <ScanSearch className="size-7" />
                        </span>
                        <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400">
                            Verify
                        </span>
                    </button>
                ) : null}

                {/* Right side items */}
                {rightItems.map((item, i) => renderNavItem(item, i + midIndex))}

                {/* ItLogs Assistant — always last slot */}
                <Link
                    href="/chat"
                    className="group flex min-h-[52px] flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl px-1 text-zinc-900/45 transition-all hover:text-zinc-900 active:scale-[0.96] dark:text-zinc-100/45 dark:hover:text-zinc-100"
                >
                    <span className="flex size-8 items-center justify-center rounded-lg">
                        <MessageSquare className="size-5 stroke-[2.5] text-zinc-900/45 group-hover:text-zinc-900 dark:text-zinc-100/45 dark:group-hover:text-zinc-100" />
                    </span>
                    <span className="text-[11px] font-semibold">
                        Assistant
                    </span>
                </Link>
            </div>
        </nav>
    );
}
