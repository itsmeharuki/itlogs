import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Settings, UserRound } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import { logout } from '@/routes';
import { edit as editProfile } from '@/routes/profile';

export function MobileHeader() {
    const { auth } = usePage().props as { auth: { user?: { name?: string; email?: string; avatar?: string } | null } };
    const user = auth?.user;
    const getInitials = useInitials();

    const handleLogout = () => {
        router.flushAll();
    };

    return (
        <div className="flex items-center justify-between border-b-2 border-zinc-900 bg-brand-white px-4 py-3 md:hidden dark:border-white/10 dark:bg-zinc-900/80 dark:backdrop-blur-lg">
            {/* Left: Logo + Brand */}
            <div className="flex items-center gap-2.5">
                <AppLogo showName={false} className="size-9 shrink-0" />
                <div className="min-w-0">
                    <span className="font-cartoon text-lg font-extrabold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                        It<span className="text-orange-600">Logs</span>
                    </span>
                    <span className="block text-[10px] font-bold tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                        Egg History Tracker
                    </span>
                </div>
            </div>

            {/* Right: Profile Avatar */}
            {user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-zinc-900 transition-transform active:scale-95 dark:border-zinc-100/25"
                        >
                            <Avatar className="size-full overflow-hidden rounded-full border-0">
                                <AvatarImage
                                    src={userAvatarUrl(user.avatar)}
                                    alt={user.name ?? undefined}
                                />
                                <AvatarFallback className="rounded-full bg-yellow-400 text-[11px] font-bold text-zinc-900">
                                    {getInitials(user.name ?? '')}
                                </AvatarFallback>
                            </Avatar>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-52 rounded-xl border border-zinc-200 p-1 dark:border-zinc-100/25"
                    >
                        {/* User info */}
                        <div className="flex items-center gap-2.5 px-2.5 py-2">
                            <Avatar className="size-8 shrink-0 overflow-hidden rounded-full border-2 border-zinc-900 dark:border-zinc-100/25">
                                <AvatarImage
                                    src={userAvatarUrl(user.avatar)}
                                    alt={user.name ?? undefined}
                                />
                                <AvatarFallback className="rounded-full bg-yellow-400 text-zinc-900">
                                    {getInitials(user.name ?? '')}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        <DropdownMenuSeparator />

                        {/* Settings */}
                        <DropdownMenuItem asChild>
                            <Link
                                href={editProfile()}
                                prefetch
                                className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                            >
                                <Settings className="mr-2 size-4" />
                                Settings
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {/* Logout */}
                        <DropdownMenuItem asChild>
                            <Link
                                href={logout()}
                                as="button"
                                onClick={handleLogout}
                                className="cursor-pointer rounded-lg py-2.5 font-sans font-medium focus:bg-yellow-100 focus:text-zinc-900 dark:focus:bg-yellow-400/10 dark:focus:text-zinc-100"
                                data-test="mobile-logout-button"
                            >
                                <LogOut className="mr-2 size-4" />
                                Log out
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
}
