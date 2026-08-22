import { Link, useForm } from '@inertiajs/react';
import { Camera, ShieldCheck, UserRound } from 'lucide-react';
import { useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { cn, toUrl, userAvatarUrl } from '@/lib/utils';
import { edit, update } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem, User, UserRole } from '@/types';

const ROLE_LABELS: Record<UserRole, string> = {
    FARM: 'Farm',
    LOGISTICS: 'Distributor',
    RETAIL: 'Retailer',
    AUDITOR: 'Auditor',
};

const SETTINGS_TABS: NavItem[] = [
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
];

export function ProfileBanner({ user }: { user: User }) {
    const getInitials = useInitials();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { data, setData, post, processing } = useForm<{
        avatar: File | null;
    }>({
        avatar: null,
    });
    const preview = data.avatar
        ? URL.createObjectURL(data.avatar)
        : userAvatarUrl(user.avatar);
    const role = user.role ? (ROLE_LABELS[user.role] ?? user.role) : null;

    const pickAvatar = (file?: File) => {
        if (!file) {
            return;
        }

        setData('avatar', file);
        post(update().url, { preserveScroll: true });
    };

    return (
        <>
            {/* ── Cover photo — full width, no borders ── */}
            <div className="relative -mx-4 -mt-6 h-40 bg-yellow-400 sm:-mx-6 sm:h-48 lg:-mx-8 lg:-mt-8 lg:h-56 dark:bg-yellow-400/20">
                <div
                    aria-hidden
                    className="absolute inset-0 opacity-10 dark:opacity-20"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(24,24,27,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.3) 1px, transparent 1px)',
                        backgroundSize: '16px 16px',
                    }}
                />

                {/* Avatar — centered, overlapping bottom */}
                <div className="absolute inset-x-0 -bottom-12 flex justify-center">
                    <div className="relative">
                        <Avatar className="size-28 overflow-hidden rounded-full border-4 border-zinc-900 bg-brand-white shadow-[3px_3px_0px_0px_#18181B] sm:size-32 dark:border-zinc-100 dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.25)]">
                            <AvatarImage
                                src={preview}
                                alt={user.name ?? 'Profile picture'}
                                className="object-cover"
                            />
                            <AvatarFallback className="rounded-full bg-yellow-400 font-cartoon text-2xl font-bold text-zinc-900">
                                {getInitials(user.name ?? '')}
                            </AvatarFallback>
                        </Avatar>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={processing}
                            className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-zinc-900 bg-brand-white shadow-[2px_2px_0px_0px_#18181B] transition-all hover:bg-yellow-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.25)]"
                        >
                            {processing ? (
                                <Spinner className="size-3.5" />
                            ) : (
                                <Camera className="size-3.5 text-zinc-900" />
                            )}
                        </button>
                    </div>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => pickAvatar(event.target.files?.[0])}
                />
            </div>

            {/* ── User info card + nav tabs ── */}
            <div className="-mx-4 overflow-hidden rounded-none border-x-2 border-zinc-900 bg-brand-white shadow-[5px_5px_0px_0px_#18181B] sm:-mx-6 lg:-mx-8 dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
                {/* User info — centered */}
                <div className="flex flex-col items-center gap-1.5 pt-14 pb-4 text-center">
                    <h2 className="font-cartoon text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                        {user.name ?? 'Your account'}
                    </h2>
                    <p className="text-base font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        {user.email}
                    </p>
                    {role && (
                        <span className="mt-1 inline-block rounded-full bg-yellow-400 px-3 py-1 font-pixel text-base tracking-widest text-zinc-900">
                            {role.toUpperCase()}
                        </span>
                    )}
                </div>

                {/* Navigation tabs */}
                <div className="border-t-2 border-zinc-900 dark:border-zinc-100">
                    <nav className="flex" aria-label="Settings">
                        {SETTINGS_TABS.map((item) => {
                            const active = isCurrentOrParentUrl(item.href!);

                            return (
                                <Link
                                    key={toUrl(item.href)}
                                    href={item.href!}
                                    className={cn(
                                        'flex min-h-[44px] flex-1 items-center justify-center gap-2 border-b-[3px] px-4 py-3 font-cartoon text-sm font-bold tracking-wider uppercase transition-all',
                                        active
                                            ? 'border-orange-500 bg-orange-500/10 text-zinc-900'
                                            : 'border-transparent text-zinc-900/60 hover:bg-yellow-100 hover:text-zinc-900 dark:text-zinc-100/60 dark:hover:bg-zinc-800',
                                    )}
                                >
                                    {item.icon && (
                                        <item.icon className="size-4 shrink-0 stroke-[2.5]" />
                                    )}
                                    {item.title}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </>
    );
}
