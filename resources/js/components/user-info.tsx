import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
}: {
    user: User;
    showEmail?: boolean;
}) {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full border-2 border-zinc-900 dark:border-zinc-100/25">
                <AvatarImage
                    src={userAvatarUrl(user.avatar)}
                    alt={user.name ?? undefined}
                />
                <AvatarFallback className="rounded-full bg-yellow-400 text-zinc-900">
                    {getInitials(user.name ?? '')}
                </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 overflow-hidden text-left text-sm leading-tight">
                <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                    {user.name}
                </span>
                {showEmail && (
                    <span className="truncate text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                        {user.email}
                    </span>
                )}
            </div>
        </>
    );
}
