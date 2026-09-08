import { Form, router } from '@inertiajs/react';
import { Egg, MapPin, Store, Tractor, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { usePhilippineAddress } from '@/hooks/use-philippine-address';
import { cn } from '@/lib/utils';
import { store } from '@/routes/profile/complete';

type Props = {
    roles: Record<string, string>;
    user: {
        name: string | null;
        role: string | null;
        region: string | null;
        city: string | null;
        province: string | null;
        barangay: string | null;
        mobile: string | null;
        business_name: string | null;
        business_email: string | null;
        email?: string | null;
    };
};

const ROLE_ICONS: Record<string, LucideIcon> = {
    farm: Tractor,
    distributor: Truck,
    retailer: Store,
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
    farm: 'I produce and mint egg batches',
    distributor: 'I handle transport and delivery',
    retailer: 'I sell eggs to consumers',
};

const BUSINESS_LABELS: Record<string, string> = {
    farm: 'Farm name',
    distributor: 'Business name',
    retailer: 'Store name',
};

/* ------------------------------------------------------------------ */
/*  Reusable field (matches settings Field pattern)                    */
/* ------------------------------------------------------------------ */

const INPUT_CLASS =
    'border-zinc-200 bg-brand-white shadow-none text-sm font-medium placeholder:text-zinc-900/40 focus-visible:bg-transparent dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100';

function Field({
    id,
    label,
    type = 'text',
    error,
    optional,
    ...props
}: {
    id: string;
    label: string;
    type?: string;
    error?: string;
    optional?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
        type?: string;
    }) {
    return (
        <div className="grid gap-1.5">
            <label
                htmlFor={id}
                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
                {label}
                {optional && (
                    <span className="ml-1 text-xs text-zinc-900/40 dark:text-zinc-100/40">
                        (optional)
                    </span>
                )}
            </label>
            <Input id={id} type={type} className={INPUT_CLASS} {...props} />
            <InputError message={error} />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Custom scrollable dropdown (replaces native <select>)              */
/* ------------------------------------------------------------------ */

type DropdownItem = { code: string; name: string };

function ScrollDropdown({
    id,
    label,
    items,
    value,
    onChange,
    placeholder,
    disabled,
    loading,
    error,
    required,
}: {
    id: string;
    label: string;
    items: DropdownItem[];
    value: string;
    onChange: (code: string) => void;
    placeholder: string;
    disabled?: boolean;
    loading?: boolean;
    error?: string;
    required?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close on outside click
    useEffect(() => {
        if (!open) {
            return;
        }

        const handler = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handler);

        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    // Close on Escape
    useEffect(() => {
        if (!open) {
            return;
        }

        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', handler);

        return () => document.removeEventListener('keydown', handler);
    }, [open]);

    const selectedName = items.find((i) => i.code === value)?.name ?? '';

    return (
        <div className="grid gap-1.5" ref={containerRef}>
            <label
                htmlFor={id}
                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
                {label}
                {required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
            <div className="relative">
                <button
                    type="button"
                    id={id}
                    disabled={disabled || loading}
                    onClick={() => setOpen((o) => !o)}
                    className={cn(
                        'flex h-11 w-full items-center rounded-xl border px-3 pr-8 text-left text-sm font-medium transition-colors outline-none',
                        'border-zinc-200 bg-brand-white text-zinc-900',
                        'focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20',
                        'disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-50 disabled:text-zinc-400',
                        open && 'border-orange-400 ring-2 ring-orange-500/20',
                        'dark:border-zinc-100/25 dark:bg-zinc-700 dark:text-zinc-100 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500',
                    )}
                >
                    <span
                        className={cn(
                            'truncate',
                            !selectedName &&
                                !loading &&
                                'text-zinc-900/40 dark:text-zinc-100/40',
                        )}
                    >
                        {loading ? 'Loading...' : selectedName || placeholder}
                    </span>
                </button>

                {/* Chevron */}
                <svg
                    className={cn(
                        'pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-zinc-400 transition-transform',
                        open && 'rotate-180',
                    )}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                    />
                </svg>

                {/* Dropdown list */}
                {open && !loading && (
                    <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                        <div className="max-h-48 overflow-y-auto overscroll-contain">
                            {items.length === 0 ? (
                                <div className="px-3 py-2 text-sm text-zinc-400">
                                    No items
                                </div>
                            ) : (
                                items.map((item) => (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => {
                                            onChange(item.code);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            'flex w-full items-center truncate px-3 py-2 text-left text-sm transition-colors',
                                            item.code === value
                                                ? 'bg-orange-50 font-medium text-orange-600 dark:bg-orange-500/10 dark:text-orange-400'
                                                : 'text-zinc-900 hover:bg-zinc-50 dark:text-zinc-100 dark:hover:bg-zinc-700/50',
                                        )}
                                    >
                                        <span className="truncate">
                                            {item.name}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
            <InputError message={error} />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Step indicator                                                     */
/* ------------------------------------------------------------------ */

function StepIndicator({ step, total }: { step: number; total: number }) {
    return (
        <div className="flex items-center gap-2">
            {Array.from({ length: total }, (_, i) => (
                <span
                    key={i}
                    className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        i < step
                            ? 'w-6 bg-orange-500'
                            : i === step
                              ? 'w-4 bg-yellow-400'
                              : 'w-4 bg-zinc-200 dark:bg-zinc-600',
                    )}
                />
            ))}
        </div>
    );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CompleteProfileModal({ roles, user }: Props) {
    const [role, setRole] = useState<string>(user.role ?? '');
    const [manualRegionCode, setManualRegionCode] = useState('');
    const [manualProvinceCode, setManualProvinceCode] = useState('');
    const [selectedCity, setSelectedCity] = useState(user.city ?? '');
    const businessLabel = role ? BUSINESS_LABELS[role] : 'Business name';
    const currentStep = role ? 1 : 0;

    const { regions, provinces, cities, loading, fetchProvinces, fetchCities } =
        usePhilippineAddress();

    // If name looks like an email (e.g. from OAuth fallback), don't show it
    const displayName = user.name && !EMAIL_RE.test(user.name) ? user.name : '';

    // Derive selected codes: manual override takes priority, otherwise auto-select from user data
    const autoRegionCode =
        user.region && regions.length > 0
            ? (regions.find((r) => r.name === user.region)?.code ?? '')
            : '';
    const selectedRegionCode = manualRegionCode || autoRegionCode;

    const autoProvinceCode =
        user.province && provinces.length > 0
            ? (provinces.find((p) => p.name === user.province)?.code ?? '')
            : '';
    const selectedProvinceCode = manualProvinceCode || autoProvinceCode;

    // Find names for hidden fields
    const selectedRegionName =
        regions.find((r) => r.code === selectedRegionCode)?.name ?? '';
    const selectedProvinceName =
        provinces.find((p) => p.code === selectedProvinceCode)?.name ?? '';

    // Auto-fetch provinces when region is determined and provinces haven't loaded yet
    useEffect(() => {
        if (
            selectedRegionCode &&
            provinces.length === 0 &&
            !loading.provinces
        ) {
            fetchProvinces(selectedRegionCode);
        }
    }, [
        selectedRegionCode,
        provinces.length,
        loading.provinces,
        fetchProvinces,
    ]);

    // Auto-fetch cities when province is determined and cities haven't loaded yet
    useEffect(() => {
        if (
            selectedRegionCode &&
            selectedProvinceCode &&
            cities.length === 0 &&
            !loading.cities
        ) {
            fetchCities(selectedRegionCode, selectedProvinceCode);
        }
    }, [
        selectedRegionCode,
        selectedProvinceCode,
        cities.length,
        loading.cities,
        fetchCities,
    ]);

    const handleRegionChange = (code: string) => {
        setManualRegionCode(code);
        setManualProvinceCode('');
        setSelectedCity('');

        if (code) {
            fetchProvinces(code);
        }
    };

    const handleProvinceChange = (code: string) => {
        setManualProvinceCode(code);
        setSelectedCity('');

        if (code && selectedRegionCode) {
            fetchCities(selectedRegionCode, code);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-xs">
            <div className="mx-4 max-h-[75vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-brand-white shadow-xl sm:max-h-[85vh] dark:border-zinc-100/25 dark:bg-zinc-800">
                {/* Accent strip */}
                <span
                    aria-hidden
                    className="block h-1.5 shrink-0 rounded-t-2xl bg-orange-500 dark:bg-yellow-400"
                />

                {/* Header */}
                <div className="flex items-start gap-3 px-6 pt-5 pb-4 sm:px-8">
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400/80">
                        <img
                            src="/images/Itlogs.png"
                            alt=""
                            className="size-7"
                        />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                Complete your profile
                            </h2>
                            <StepIndicator step={currentStep} total={2} />
                        </div>
                        <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                            {role
                                ? 'Great pick! Now fill in your details.'
                                : 'Choose your role to get started.'}
                        </p>
                    </div>
                </div>

                <Form
                    {...store.form()}
                    disableWhileProcessing
                    className="flex flex-col gap-0"
                    onSuccess={() => router.reload()}
                >
                    {({ processing, errors }) => (
                        <>
                            <input type="hidden" name="role" value={role} />
                            <input
                                type="hidden"
                                name="region"
                                value={selectedRegionName}
                            />
                            <input
                                type="hidden"
                                name="province"
                                value={selectedProvinceName}
                            />
                            <input
                                type="hidden"
                                name="city"
                                value={selectedCity}
                            />

                            {/* Role Selection */}
                            <div className="bg-grid-paper px-6 py-5 sm:px-8">
                                <div className="grid gap-2 sm:grid-cols-3">
                                    {Object.entries(roles).map(
                                        ([value, label]) => {
                                            const Icon = ROLE_ICONS[value];
                                            const selected = role === value;

                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() =>
                                                        setRole(value)
                                                    }
                                                    aria-pressed={selected}
                                                    data-test={`role-${value.toLowerCase()}`}
                                                    className={cn(
                                                        'flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none',
                                                        selected
                                                            ? 'border-yellow-400 bg-yellow-400/15 shadow-sm'
                                                            : 'border-zinc-200 bg-brand-white hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-100/25 dark:bg-zinc-800 dark:hover:border-zinc-100/40',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200',
                                                            selected
                                                                ? 'bg-yellow-400'
                                                                : 'bg-zinc-100 dark:bg-zinc-700',
                                                        )}
                                                    >
                                                        <Icon className="size-4 text-zinc-900 dark:text-zinc-100" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                            {label}
                                                        </span>
                                                        <span className="block text-xs text-zinc-900/50 dark:text-zinc-100/50">
                                                            {
                                                                ROLE_DESCRIPTIONS[
                                                                    value
                                                                ]
                                                            }
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        },
                                    )}
                                </div>
                                <InputError message={errors.role} />
                            </div>

                            {/* Divider */}
                            <div className="px-6 sm:px-8">
                                <div className="flex items-center gap-2">
                                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
                                    <span className="flex items-center gap-1 text-xs font-medium text-zinc-900/40 dark:text-zinc-100/40">
                                        <MapPin className="size-3" />
                                        YOUR INFO
                                    </span>
                                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
                                </div>
                            </div>

                            {/* Form Fields */}
                            <div className="bg-grid-paper px-6 py-5 sm:px-8">
                                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                    <Field
                                        id="modal-name"
                                        label="Full name"
                                        name="name"
                                        defaultValue={displayName}
                                        required
                                        autoComplete="name"
                                        placeholder="Full name"
                                        error={errors.name}
                                    />

                                    <Field
                                        id="modal-business_name"
                                        label={businessLabel}
                                        name="business_name"
                                        defaultValue={user.business_name ?? ''}
                                        required
                                        placeholder={
                                            role
                                                ? `e.g. ${businessLabel.toLowerCase()}`
                                                : 'Select a role first'
                                        }
                                        disabled={!role}
                                        error={errors.business_name}
                                    />

                                    <Field
                                        id="modal-mobile"
                                        label="Mobile number"
                                        name="mobile"
                                        defaultValue={user.mobile ?? ''}
                                        required
                                        inputMode="tel"
                                        autoComplete="tel"
                                        placeholder="09XX XXX XXXX"
                                        error={errors.mobile}
                                    />

                                    <Field
                                        id="modal-business_email"
                                        label="Business email"
                                        name="business_email"
                                        type="email"
                                        defaultValue={
                                            user.business_email ??
                                            user.email ??
                                            ''
                                        }
                                        autoComplete="email"
                                        placeholder="business@example.com"
                                        optional
                                        error={errors.business_email}
                                    />

                                    {/* Address: Region → Province → City → Barangay — all 2-col */}
                                    <ScrollDropdown
                                        id="modal-region"
                                        label="Region"
                                        items={regions}
                                        value={selectedRegionCode}
                                        onChange={handleRegionChange}
                                        placeholder="Select region"
                                        loading={loading.regions}
                                        error={errors.region}
                                        required
                                    />

                                    <ScrollDropdown
                                        id="modal-province"
                                        label="Province"
                                        items={provinces}
                                        value={selectedProvinceCode}
                                        onChange={handleProvinceChange}
                                        placeholder={
                                            selectedRegionCode
                                                ? 'Select province'
                                                : 'Select region first'
                                        }
                                        disabled={!selectedRegionCode}
                                        loading={loading.provinces}
                                        error={errors.province}
                                        required
                                    />

                                    <ScrollDropdown
                                        id="modal-city"
                                        label="City / Municipality"
                                        items={cities}
                                        value={selectedCity}
                                        onChange={setSelectedCity}
                                        placeholder={
                                            selectedProvinceCode
                                                ? 'Select city / municipality'
                                                : 'Select province first'
                                        }
                                        disabled={!selectedProvinceCode}
                                        loading={loading.cities}
                                        error={errors.city}
                                        required
                                    />

                                    <Field
                                        id="modal-barangay"
                                        label="Barangay"
                                        name="barangay"
                                        defaultValue={user.barangay ?? ''}
                                        required
                                        placeholder="Barangay"
                                        error={errors.barangay}
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="border-t border-zinc-200 px-6 py-4 sm:px-8 dark:border-zinc-100/25">
                                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                                    <div className="hidden items-center gap-2 text-xs text-zinc-900/40 sm:flex dark:text-zinc-100/40">
                                        <Egg className="size-3.5" />
                                        <span className="font-medium">
                                            {role
                                                ? '1 step away'
                                                : 'Pick a role first'}
                                        </span>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing || !role}
                                        data-test="complete-profile-button"
                                        className="w-full rounded-xl py-3.5 text-base font-bold tracking-wide sm:w-auto sm:py-2.5"
                                    >
                                        {processing && <Spinner />}
                                        Finish setup
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </Form>

                {/* Bottom fade (mobile only) — content dissolves into the card
                    instead of ending on a hard edge while scrolling */}
                <div
                    aria-hidden
                    className="pointer-events-none sticky bottom-0 z-10 h-12 shrink-0 bg-gradient-to-b from-transparent to-brand-white sm:hidden dark:to-zinc-800"
                />
            </div>
        </div>
    );
}
