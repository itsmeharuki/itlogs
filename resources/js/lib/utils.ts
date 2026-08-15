import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

/**
 * Resolve a user's avatar to a displayable URL. Uploaded avatars are stored
 * on the public disk (paths like `avatars/...`) while social-provider
 * avatars are absolute remote URLs - both need the right prefix to load.
 */
export function userAvatarUrl(avatar?: string | null): string | undefined {
    if (!avatar) {
        return undefined;
    }

    return avatar.startsWith('http') ? avatar : `/storage/${avatar}`;
}
