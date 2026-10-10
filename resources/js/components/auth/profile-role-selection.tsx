import { Check, Egg, Store, Tractor, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';
import InputError from '@/components/common/input-error';
import { cn } from '@/lib/utils';

const ROLE_ICONS: Record<string, LucideIcon> = {
    farm: Tractor,
    distributor: Truck,
    retailer: Store,
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
    farm: 'I produce eggs and create batches',
    distributor: 'I handle transport and delivery',
    retailer: 'I sell eggs to consumers',
};

type Props = {
    roles: Record<string, string>;
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    error?: string;
};

export function ProfileRoleSelection({
    roles,
    value,
    onChange,
    disabled,
    error,
}: Props) {
    const id = useId();

    return (
        <fieldset
            disabled={disabled}
            aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
            className="min-w-0"
        >
            <legend className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Choose your role
            </legend>
            <p
                id={`${id}-hint`}
                className="mt-1 text-sm text-zinc-600 dark:text-zinc-300"
            >
                Tap a card to select one. You can change your choice before
                finishing setup.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {Object.entries(roles).map(([role, label]) => {
                    const Icon = ROLE_ICONS[role] ?? Egg;
                    const selected = value === role;

                    return (
                        <label key={role} className="relative flex min-w-0">
                            <input
                                type="radio"
                                name="role"
                                value={role}
                                checked={selected}
                                onChange={() => onChange(role)}
                                required
                                aria-invalid={!!error}
                                aria-describedby={`${id}-${role}-description`}
                                data-test={`role-${role.toLowerCase()}`}
                                className="peer sr-only"
                            />
                            <span
                                className={cn(
                                    'grid w-full cursor-pointer grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl border-2 p-3.5 shadow-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-orange-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-wait peer-disabled:opacity-60 sm:flex sm:flex-col sm:gap-3 dark:peer-focus-visible:ring-offset-zinc-800',
                                    selected
                                        ? 'border-orange-500 bg-orange-50 dark:border-yellow-400 dark:bg-yellow-400/10'
                                        : 'border-zinc-300 bg-white hover:border-orange-400 hover:bg-orange-50/50 dark:border-zinc-500 dark:bg-zinc-800 dark:hover:border-yellow-400 dark:hover:bg-zinc-700',
                                )}
                            >
                                <span
                                    className="row-span-2 flex flex-col items-center justify-between gap-2 sm:flex-row"
                                    aria-hidden="true"
                                >
                                    <span className="flex size-9 items-center justify-center rounded-lg bg-yellow-400 text-zinc-900">
                                        <Icon className="size-5" />
                                    </span>
                                    <span
                                        className={cn(
                                            'flex size-5 items-center justify-center rounded-full border-2',
                                            selected
                                                ? 'border-orange-500 bg-orange-500 text-white dark:border-yellow-400 dark:bg-yellow-400 dark:text-zinc-900'
                                                : 'border-zinc-400 dark:border-zinc-500',
                                        )}
                                    >
                                        {selected && (
                                            <Check
                                                className="size-3.5"
                                                strokeWidth={3}
                                            />
                                        )}
                                    </span>
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {label}
                                    </span>
                                    <span
                                        id={`${id}-${role}-description`}
                                        className="mt-1 block text-xs leading-relaxed text-zinc-600 dark:text-zinc-300"
                                    >
                                        {ROLE_DESCRIPTIONS[role]}
                                    </span>
                                </span>
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'mt-auto text-xs font-semibold',
                                        selected
                                            ? 'text-orange-700 dark:text-yellow-300'
                                            : 'text-zinc-600 dark:text-zinc-300',
                                    )}
                                >
                                    {selected ? 'Selected' : 'Tap to select'}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
            <InputError id={`${id}-error`} message={error} className="mt-2" />
        </fieldset>
    );
}
