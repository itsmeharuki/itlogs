import {
    AlertTriangle,
    Egg,
    RotateCcw,
    ShoppingBasket,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { BatchStatus } from '@/types';

const CONFIG: Record<
    BatchStatus,
    { label: string; icon: LucideIcon; className: string }
> = {
    CREATED: {
        label: 'Created',
        icon: Egg,
        className: 'bg-yellow-400 text-zinc-900',
    },
    IN_CUSTODY: {
        label: 'In Custody',
        icon: Truck,
        className: 'bg-orange-500 text-zinc-900',
    },
    DELIVERED: {
        label: 'Delivered',
        icon: ShoppingBasket,
        className: 'bg-yellow-400 text-zinc-900',
    },
    REJECTED: {
        label: 'Rejected',
        icon: AlertTriangle,
        className:
            'bg-brand-white text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100',
    },
    RECALLED: {
        label: 'Recalled',
        icon: RotateCcw,
        className: 'bg-orange-500 text-zinc-900 animate-pulse',
    },
};

export function BatchStatusBadge({ status }: { status: BatchStatus }) {
    const { label, icon: Icon, className } = CONFIG[status];

    return (
        <Badge variant="outline" className={className}>
            <Icon className="size-3.5 stroke-[2.5]" />
            {label}
        </Badge>
    );
}
