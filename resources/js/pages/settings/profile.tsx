import { Form, Head, usePage } from '@inertiajs/react';
import { KeyRound, MapPin, UserRound } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
    roles: Record<string, string>;
};

const INPUT_CLASS =
    'rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

const PASSWORD_INPUT_CLASS =
    'rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

/* ------------------------------------------------------------------ */
/*  Section card wrapper                                              */
/* ------------------------------------------------------------------ */

function Section({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof UserRound;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="group rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 transition-colors hover:border-zinc-300 dark:border-zinc-100/25 dark:hover:border-zinc-100/40">
            <div className="mb-5 flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                    <Icon className="size-4 text-zinc-900" />
                </span>
                <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {title}
                    </h2>
                    <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        {description}
                    </p>
                </div>
            </div>
            {children}
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Reusable field                                                    */
/* ------------------------------------------------------------------ */

function Field({
    id,
    label,
    type = 'text',
    error,
    ...props
}: {
    id: string;
    label: string;
    type?: string;
    error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
        type?: string;
    }) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id} className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {label}
            </Label>
            <Input
                id={id}
                type={type}
                className={INPUT_CLASS}
                {...props}
            />
            <InputError message={error} />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Change password card                                              */
/* ------------------------------------------------------------------ */

function ChangePasswordCard() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <Section
            icon={KeyRound}
            title="Change password"
            description="Use a long, random password to stay secure"
        >
            <Form
                {...SecurityController.update.form()}
                options={{ preserveScroll: true }}
                resetOnError={['password', 'password_confirmation', 'current_password']}
                resetOnSuccess
                onError={(errors) => {
                    if (errors.password) passwordInput.current?.focus();
                    if (errors.current_password) currentPasswordInput.current?.focus();
                }}
                className="flex flex-col gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="current_password"
                                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                            >
                                Current password
                            </Label>
                            <PasswordInput
                                id="current_password"
                                ref={currentPasswordInput}
                                name="current_password"
                                className={PASSWORD_INPUT_CLASS}
                                autoComplete="current-password"
                                placeholder="Current password"
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="password"
                                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                            >
                                New password
                            </Label>
                            <PasswordInput
                                id="password"
                                ref={passwordInput}
                                name="password"
                                className={PASSWORD_INPUT_CLASS}
                                autoComplete="new-password"
                                placeholder="New password"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                            >
                                Confirm password
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                className={PASSWORD_INPUT_CLASS}
                                autoComplete="new-password"
                                placeholder="Confirm password"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                disabled={processing}
                                data-test="update-password-button"
                            >
                                Save changes
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </Section>
    );
}

/* ------------------------------------------------------------------ */
/*  Profile page                                                      */
/* ------------------------------------------------------------------ */

export default function Profile() {
    const { auth, roles } = usePage<PageProps>().props;
    const user = auth.user;

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="mx-auto w-full max-w-2xl flex flex-col gap-8">
                {/* Personal info card */}
                <Section
                    icon={UserRound}
                    title="Personal information"
                    description="Your name, email and contact details"
                >
                    <Form
                        {...ProfileController.update.form()}
                        options={{ preserveScroll: true }}
                    >
                        {({ processing, errors }) => (
                            <div className="flex flex-col gap-5">
                                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                                    <Field
                                        id="name"
                                        label="Name"
                                        name="name"
                                        defaultValue={user.name ?? ''}
                                        required
                                        autoComplete="name"
                                        placeholder="Full name"
                                        error={errors.name}
                                    />
                                    <Field
                                        id="email"
                                        label="Email address"
                                        name="email"
                                        type="email"
                                        defaultValue={user.email}
                                        required
                                        autoComplete="username"
                                        placeholder="Email address"
                                        error={errors.email}
                                    />
                                    <div className="grid gap-1.5">
                                        <Label
                                            htmlFor="role"
                                            className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                                        >
                                            Role
                                        </Label>
                                        <Select
                                            name="role"
                                            defaultValue={user.role ?? ''}
                                        >
                                            <SelectTrigger
                                                id="role"
                                                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-sans font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100"
                                            >
                                                <SelectValue placeholder="Select a role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(roles).map(
                                                    ([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.role} />
                                    </div>
                                    <Field
                                        id="mobile"
                                        label="Mobile number"
                                        name="mobile"
                                        defaultValue={user.mobile ?? ''}
                                        inputMode="tel"
                                        autoComplete="tel"
                                        placeholder="09XX XXX XXXX"
                                        error={errors.mobile}
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <Button
                                        disabled={processing}
                                        data-test="update-profile-button"
                                    >
                                        Save changes
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Form>
                </Section>

                {/* Business & location card */}
                <Section
                    icon={MapPin}
                    title="Business & location"
                    description="Your farm, business or store details"
                >
                    <Form
                        {...ProfileController.update.form()}
                        options={{ preserveScroll: true }}
                    >
                        {({ processing, errors }) => (
                            <div className="flex flex-col gap-5">
                                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                                    <Field
                                        id="business_name"
                                        label="Business name"
                                        name="business_name"
                                        defaultValue={user.business_name ?? ''}
                                        placeholder="Farm / business / store name"
                                        error={errors.business_name}
                                    />
                                    <Field
                                        id="business_email"
                                        label="Business email"
                                        name="business_email"
                                        type="email"
                                        defaultValue={user.business_email ?? ''}
                                        autoComplete="email"
                                        placeholder="business@example.com"
                                        error={errors.business_email}
                                    />
                                    <Field
                                        id="barangay"
                                        label="Barangay"
                                        name="barangay"
                                        defaultValue={user.barangay ?? ''}
                                        placeholder="Barangay"
                                        error={errors.barangay}
                                    />
                                    <Field
                                        id="city"
                                        label="City / Municipality"
                                        name="city"
                                        defaultValue={user.city ?? ''}
                                        placeholder="City"
                                        error={errors.city}
                                    />
                                    <Field
                                        id="province"
                                        label="Province"
                                        name="province"
                                        defaultValue={user.province ?? ''}
                                        placeholder="Province"
                                        error={errors.province}
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <Button
                                        disabled={processing}
                                    >
                                        Save changes
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Form>
                </Section>

                <ChangePasswordCard />

                <DeleteUser />
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
