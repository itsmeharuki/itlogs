import { Form, router } from '@inertiajs/react';
import { CircleUserRound, Egg, MapPin, Store, Tractor, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { store } from '@/routes/profile/complete';

type Props = {
    roles: Record<string, string>;
    user: {
        name: string | null;
        role: string | null;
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
    FARM: Tractor,
    LOGISTICS: Truck,
    RETAIL: Store,
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
    FARM: 'I produce and mint egg batches',
    LOGISTICS: 'I handle transport and delivery',
    RETAIL: 'I sell eggs to consumers',
};

const BUSINESS_LABELS: Record<string, string> = {
    FARM: 'Farm name',
    LOGISTICS: 'Business name',
    RETAIL: 'Store name',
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
    const businessLabel = role ? BUSINESS_LABELS[role] : 'Business name';
    const currentStep = role ? 1 : 0;

    // If name looks like an email (e.g. from OAuth fallback), don't show it
    const displayName = user.name && !EMAIL_RE.test(user.name) ? user.name : '';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
            <div className="mx-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-brand-white shadow-xl dark:border-zinc-100/25 dark:bg-zinc-800">
                {/* Accent strip */}
                <span aria-hidden className="block h-1.5 shrink-0 rounded-t-2xl bg-orange-500 dark:bg-yellow-400" />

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

                            {/* Role Selection — grid-paper bg */}
                            <div className="bg-grid-paper px-6 py-5 sm:px-8">
                                <div className="grid gap-2 sm:grid-cols-3">
                                    {Object.entries(roles).map(([value, label]) => {
                                        const Icon = ROLE_ICONS[value];
                                        const selected = role === value;

                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => setRole(value)}
                                                aria-pressed={selected}
                                                data-test={`role-${value.toLowerCase()}`}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500',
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
                                                        {ROLE_DESCRIPTIONS[value]}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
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

                            {/* Form Fields — grid-paper bg */}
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
                                        defaultValue={user.business_email ?? user.email ?? ''}
                                        autoComplete="email"
                                        placeholder="business@example.com"
                                        optional
                                        error={errors.business_email}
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

                                    <Field
                                        id="modal-city"
                                        label="City / Municipality"
                                        name="city"
                                        defaultValue={user.city ?? ''}
                                        required
                                        placeholder="City"
                                        error={errors.city}
                                    />

                                    <Field
                                        id="modal-province"
                                        label="Province"
                                        name="province"
                                        defaultValue={user.province ?? ''}
                                        required
                                        placeholder="Province"
                                        error={errors.province}
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="border-t border-zinc-200 px-6 py-4 sm:px-8 dark:border-zinc-100/25">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-xs text-zinc-900/40 dark:text-zinc-100/40">
                                        <Egg className="size-3.5" />
                                        <span className="font-medium">
                                            {role ? '1 step away' : 'Pick a role first'}
                                        </span>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing || !role}
                                        data-test="complete-profile-button"
                                        className="rounded-xl font-sans font-semibold"
                                    >
                                        {processing && <Spinner />}
                                        Finish setup
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}
