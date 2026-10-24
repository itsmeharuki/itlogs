import {
    BadgeCheck,
    ChevronDown,
    Factory,
    Mail,
    MapPin,
    Phone,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { FarmProfile } from '@/types';

/**
 * Origin-farm credentials card.
 *
 * Collapsed it shows a clean summary row. Tapping it expands into a full
 * profile listing every field the farm filled up during profile completion
 * (business name, owner, complete address, contact details).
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

    const business = farm.business_name?.trim();
    const owner = farm.name?.trim();
    const title = business || owner || 'Registered Farm';

    const rows: { label: string; value?: string | null; href?: string }[] = [];

    // Business name (the label the user chose in profile completion)
    if (business && business !== owner) {
        rows.push({ label: 'Farm / Business Name', value: business });
    }

    if (owner) {
        rows.push({ label: 'Owner', value: owner });
    }

    if (farm.barangay) {
        rows.push({ label: 'Barangay', value: farm.barangay });
    }

    if (farm.city) {
        rows.push({ label: 'City / Municipality', value: farm.city });
    }

    if (farm.province) {
        rows.push({ label: 'Province', value: farm.province });
    }

    if (farm.region) {
        rows.push({ label: 'Region', value: farm.region });
    }

    if (showContact && farm.mobile) {
        rows.push({
            label: 'Mobile',
            value: farm.mobile,
            href: `tel:${farm.mobile}`,
        });
    }

    if (showContact && farm.business_email) {
        rows.push({
            label: 'Business Email',
            value: farm.business_email,
            href: `mailto:${farm.business_email}`,
        });
    }

    const hasDetails = rows.length > 0;

    return (
        <div
            className={cn(
                'w-full overflow-hidden rounded-2xl border-2 border-zinc-900 bg-brand-white dark:border-zinc-100/25 dark:bg-zinc-800',
                className,
            )}
        >
            {/* Header row — always visible */}
            <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className={cn(
                    'flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-yellow-50 dark:hover:bg-yellow-400/10',
                    expanded &&
                        'border-b-2 border-dashed border-zinc-900/15 dark:border-zinc-100/15',
                )}
            >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-cartoon-sm">
                    <Factory className="size-5 stroke-[2.5] text-zinc-900" />
                </span>

                <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-cartoon text-[10px] font-bold tracking-widest text-zinc-900/50 uppercase dark:text-zinc-100/50">
                            Origin Farm
                        </span>
                        <BadgeCheck className="size-3.5 text-orange-500" />
                    </span>
                    <span className="block font-cartoon text-base leading-snug font-bold tracking-wide break-words text-zinc-900 uppercase dark:text-zinc-100">
                        {title}
                    </span>
                </span>

                {hasDetails && (
                    <span className="flex shrink-0 flex-col items-center gap-0.5 rounded-lg border-2 border-zinc-900 bg-brand-white px-2 py-1 font-pixel text-[10px] tracking-wide text-zinc-900/70 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100/70">
                        {expanded ? 'LESS' : 'MORE'}
                        <ChevronDown
                            className={cn(
                                'size-3.5 stroke-[2.5] transition-transform duration-200',
                                expanded && 'rotate-180',
                            )}
                        />
                    </span>
                )}
            </button>

            {/* Expandable profile details */}
            {expanded && hasDetails && (
                <dl className="divide-y divide-dashed divide-zinc-900/15 px-4 dark:divide-zinc-100/15">
                    {rows.map(({ label, value, href }, index) => {
                        const Icon =
                            label === 'Mobile'
                                ? Phone
                                : label === 'Business Email'
                                  ? Mail
                                  : label === 'Owner'
                                    ? Factory
                                    : MapPin;

                        const content = (
                            <span className="min-w-0 flex-1 font-sans text-sm leading-snug font-semibold break-words text-zinc-900 dark:text-zinc-100">
                                {value}
                            </span>
                        );

                        return (
                            <div
                                key={`${label}-${index}`}
                                className="flex items-start gap-3 py-2.5"
                            >
                                <span className="flex w-36 shrink-0 items-center gap-1.5 pt-0.5">
                                    <Icon className="size-3.5 shrink-0 text-orange-500" />
                                    <dt className="font-cartoon text-[10px] leading-tight font-bold tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                                        {label}
                                    </dt>
                                </span>
                                {href ? (
                                    <a
                                        href={href}
                                        className="min-w-0 flex-1 font-sans text-sm leading-snug font-semibold break-words text-zinc-900 transition-colors hover:text-orange-600 dark:text-zinc-100 dark:hover:text-yellow-400"
                                    >
                                        {value}
                                    </a>
                                ) : (
                                    content
                                )}
                            </div>
                        );
                    })}
                </dl>
            )}
        </div>
    );
}
