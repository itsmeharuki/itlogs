import { BadgeCheck, Factory, MapPin, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FarmProfile } from '@/types';

/**
 * Display a farm's full public credentials in one clear card.
 * Used when a distributor/retailer scans a batch so they can see
 * exactly which farm the eggs came from before taking custody.
 */
export function FarmOriginCard({
    farm,
    showContact = true,
    className,
}: {
    farm: FarmProfile | null;
    showContact?: boolean;
    className?: string;
}) {
    if (!farm) {
        return null;
    }

    const title = farm.business_name || farm.name || 'Registered Farm';
    const owner =
        farm.name && farm.name !== title ? farm.name : null;

    const address = [
        farm.barangay,
        farm.city,
        farm.province,
    ].filter(Boolean).join(', ');

    return (
        <div
            className={cn(
                'w-full overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800',
                className,
            )}
        >
            <div className="flex items-start gap-3 p-4 pb-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-cartoon-sm">
                    <Factory className="size-6 stroke-[2.5] text-zinc-900" />
                </span>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                        <p className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                            Origin Farm
                        </p>
                        <BadgeCheck className="size-3.5 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="truncate font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                        {title}
                    </h4>
                    {owner && (
                        <p className="truncate font-sans text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {owner}
                        </p>
                    )}
                </div>
            </div>

            {(address || (showContact && farm.mobile)) && (
                <div className="space-y-1.5 border-t-2 border-dashed border-zinc-900/15 px-4 py-3 dark:border-zinc-100/15">
                    {address && (
                        <p className="flex items-start gap-2 font-sans text-xs leading-relaxed font-medium text-zinc-700 dark:text-zinc-300">
                            <MapPin className="mt-0.5 size-3.5 shrink-0 text-orange-500" />
                            <span>{address}</span>
                        </p>
                    )}

                    {showContact && farm.mobile && (
                        <a
                            href={`tel:${farm.mobile}`}
                            className="flex items-center gap-2 font-sans text-xs font-semibold text-zinc-700 transition-colors hover:text-orange-600 dark:text-zinc-300 dark:hover:text-yellow-400"
                        >
                            <Phone className="size-3.5 shrink-0 text-orange-500" />
                            {farm.mobile}
                        </a>
                    )}
                </div>
            )}
        </div>
    );
}
