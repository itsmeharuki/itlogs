import { AlarmClock, CheckCircle2, Skull } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FRESHNESS_LABELS, freshnessOf } from '@/types';

export function FreshnessBadge({
    daysRemaining,
}: {
    daysRemaining: number | null;
}) {
    const freshness = freshnessOf(daysRemaining);

    if (freshness === null) {
        return null;
    }

    if (freshness === 'fresh') {
        return (
            <Badge variant="outline" className="bg-yellow-400 text-zinc-900">
                <CheckCircle2 className="size-3.5 stroke-[2.5]" />
                {FRESHNESS_LABELS.fresh} · {daysRemaining} days left
            </Badge>
        );
    }

    if (freshness === 'near_expiry') {
        return (
            <Badge variant="outline" className="bg-orange-500 text-zinc-900">
                <AlarmClock className="size-3.5 stroke-[2.5]" />
                {FRESHNESS_LABELS.near_expiry} · {daysRemaining} day
                {daysRemaining === 1 ? '' : 's'} left
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className="animate-pulse bg-orange-500 text-zinc-900"
        >
            <Skull className="size-3.5 stroke-[2.5]" />
            {FRESHNESS_LABELS.expired} · Pull from shelf
        </Badge>
    );0
}
