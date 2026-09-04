import { BadgeCheck, ChevronDown, Factory, Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { FarmProfile } from '@/types';

/**
 * Expandable origin-farm card. Collapsed by default so the scan result
 * stays clean; expanding reveals the farm's full credentials.
 *
 * Used when a distributor/retailer scans a batch so they can see exactly
 * which farm the eggs came from before taking custody.
 */
export function FarmOriginCard({
    farm,
    showContact = true,
    defaultExpanded = false,
    className,
}: {
    farm: FarmProfile | null;
    showContact?: boolean;
    defaultExpanded?: boolean;
    className?: string;
}) {
    const [expanded, setExpanded] = useState(defaultExpanded);

    if (!farm) {
        return null;
    }

    const title = farm.business_name || farm.name || 'Registered Farm';
    const owner = farm.name && farm.name !== title ? farm.name : null;

    const address = [
        farm.barangay,
        farm.city,
        farm.province,
        farm.region,
    ].filter(Boolean).join(', ');

    return (
        <div
            className={cn(
                'w-full overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800',
                className,
            )}
        >
            {/* Header row — always visible */}
            <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-400/10"
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-cartoon-sm">
                    <Factory className="size-5 stroke-[2.5] text-zinc-900" />
                </span>

                <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                        <span className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                            Origin Farm
                        </span>
                        <BadgeCheck className="size-3.5 text-orange-500" />
                    </span>
                    <span className="block truncate font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                        {title}
                    </span>
                    {!expanded && owner && (
                        <span className="block truncate font-sans text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {owner}
                        </span>
                    )}
                </span>

                <span className="flex shrink-0 items-center gap-1 font-pixel text-xs tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                    {expanded ? 'LESS' : 'MORE'}
                    <ChevronDown
                        className={cn(
                            'size-4 stroke-[2.5] transition-transform duration-200',
                            expanded && 'rotate-180',
                        )}
                    />
                </span>
            </button>

            {/* Expandable details */}
            {expanded && (
                <div className="space-y-2.5 border-t-2 border-dashed border-zinc-900/15 px-4 py-3 dark:border-zinc-100/15">
                    {owner && (
                        <p className="flex items-start gap-2 font-sans text-xs leading-relaxed font-medium text-zinc-700 dark:text-zinc-300">
                            <Factory className="mt-0.5 size-3.5 shrink-0 text-orange-500" />
                            <span>
                                <span className="font-semibold">Owner: </span>
                                {owner}
                            </span>
                        </p>
                    )}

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

                    {showContact && farm.business_email && (
                        <a
                            href={`mailto:${farm.business_email}`}
                            className="flex items-center gap-2 font-sans text-xs font-semibold text-zinc-700 transition-colors hover:text-orange-600 dark:text-zinc-300 dark:hover:text-yellow-400"
                        >
                            <Mail className="size-3.5 shrink-0 text-orange-500" />
                            <span className="truncate">
                                {farm.business_email}
                            </span>
                        </a>
                    )}
                </div>
            )}
        </div>
    );
}