import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function InputError({
    message,
    className = '',
    ...props
}: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p
            {...props}
            className={cn(
                'flex items-center gap-1.5 text-sm font-semibold text-orange-600',
                className,
            )}
        >
            {message}
        </p>
    ) : null;
}
