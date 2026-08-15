import { Link } from '@inertiajs/react';
import { Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="flex flex-col items-center gap-10">
            <div className="flex flex-col items-center gap-2 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-yellow-400">
                    <UserRound className="size-6 stroke-[2.5] text-zinc-900" />
                </span>
                <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                    Settings
                </h1>
                <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    Manage your profile and account settings
                </p>
            </div>
            <nav
                className="flex gap-1.5 overflow-x-auto pb-1"
                aria-label="Settings"
            >
                {sidebarNavItems.map((item) => {
                    const active = isCurrentOrParentUrl(item.href);

                    return (
                        <Link
                            key={toUrl(item.href)}
                            href={item.href}
                            className={cn(
                                'flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-6 text-sm font-semibold whitespace-nowrap transition-colors',
                                active
                                    ? 'bg-orange-500 text-zinc-900'
                                    : 'text-zinc-900/60 hover:bg-yellow-100/70 hover:text-zinc-900 dark:hover:bg-yellow-400/10',
                            )}
                        >
                            {item.icon && (
                                <item.icon className="size-4.5 stroke-[2.5]" />
                            )}
                            {item.title}
                        </Link>
                    );
                })}
            </nav>{' '}
            <div className="w-full max-w-3xl">
                <section className="flex flex-col gap-8">{children}</section>
            </div>
        </div>
    );
}
