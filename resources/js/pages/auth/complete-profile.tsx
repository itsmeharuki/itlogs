import { Form, Head } from '@inertiajs/react';
import { Store, Tractor, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

export default function CompleteProfile({ roles, user }: Props) {
    const [role, setRole] = useState<string>(user.role ?? '');

    const businessLabel = role ? BUSINESS_LABELS[role] : 'Business name';

    return (
        <>
            <Head title="Complete your profile" />

            <Form
                {...store.form()}
                disableWhileProcessing
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <input type="hidden" name="role" value={role} />

                        <div className="grid gap-3 sm:grid-cols-3">
                            {Object.entries(roles).map(([value, label]) => {
                                const Icon = ROLE_ICONS[value];

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setRole(value)}
                                        aria-pressed={role === value}
                                        data-test={`role-${value.toLowerCase()}`}
                                        className={cn(
                                            'flex flex-col items-center gap-2 rounded-xl border-2 border-zinc-900 bg-brand-white p-4 text-center shadow-cartoon-sm transition-all hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none dark:border-zinc-100/25 dark:bg-zinc-800',
                                            role === value &&
                                                'bg-yellow-400 shadow-cartoon-md dark:bg-yellow-400/90',
                                        )}
                                    >
                                        <Icon className="size-7 stroke-[2.5] text-zinc-900" />
                                        <span className="font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase">
                                            {label}
                                        </span>
                                        <span className="font-sans text-[11px] leading-tight font-medium text-zinc-900/60">
                                            {ROLE_DESCRIPTIONS[value]}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <InputError message={errors.role} />

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Full name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={user.name ?? ''}
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="business_name">
                                    {businessLabel}
                                </Label>
                                <Input
                                    id="business_name"
                                    name="business_name"
                                    defaultValue={user.business_name ?? ''}
                                    required
                                    placeholder={
                                        role
                                            ? `e.g. ${businessLabel.toLowerCase()}`
                                            : 'Select a role first'
                                    }
                                    disabled={!role}
                                />
                                <InputError message={errors.business_name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="mobile">Mobile number</Label>
                                <Input
                                    id="mobile"
                                    name="mobile"
                                    defaultValue={user.mobile ?? ''}
                                    required
                                    inputMode="tel"
                                    autoComplete="tel"
                                    placeholder="09XX XXX XXXX"
                                />
                                <InputError message={errors.mobile} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="business_email">
                                    Business email{' '}
                                    <span className="font-pixel text-[10px] tracking-wider text-zinc-900/40 dark:text-zinc-100/40">
                                        (OPTIONAL)
                                    </span>
                                </Label>
                                <Input
                                    id="business_email"
                                    name="business_email"
                                    type="email"
                                    defaultValue={user.business_email ?? ''}
                                    autoComplete="email"
                                    placeholder="business@example.com"
                                />
                                <InputError message={errors.business_email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="barangay">Barangay</Label>
                                <Input
                                    id="barangay"
                                    name="barangay"
                                    defaultValue={user.barangay ?? ''}
                                    required
                                    placeholder="Barangay"
                                />
                                <InputError message={errors.barangay} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="city">
                                    City / Municipality
                                </Label>
                                <Input
                                    id="city"
                                    name="city"
                                    defaultValue={user.city ?? ''}
                                    required
                                    placeholder="City"
                                />
                                <InputError message={errors.city} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="province">Province</Label>
                                <Input
                                    id="province"
                                    name="province"
                                    defaultValue={user.province ?? ''}
                                    required
                                    placeholder="Province"
                                />
                                <InputError message={errors.province} />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing || !role}
                            data-test="complete-profile-button"
                        >
                            {processing && <Spinner />}
                            Finish setup
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

CompleteProfile.layout = {
    title: 'Complete your profile',
    description: 'Select your role and tell us a bit about yourself',
    wide: true,
};
