import { Form, Head, Link, usePage } from '@inertiajs/react';
import { KeyRound, MapPin, Trash2, UserRound } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import DeleteUser from '@/components/auth/delete-user';
import PasswordInput from '@/components/auth/password-input';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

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
            <Label
                htmlFor={id}
                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
                {label}
            </Label>
            <Input id={id} type={type} {...props} />
            <InputError message={error} />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  Personal Info                                                     */
/* ------------------------------------------------------------------ */

function PersonalInfoTab() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    return (
        <section className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm sm:p-8 dark:border-white/[0.06] dark:bg-zinc-800/50">
            <div className="mb-6 flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                    <UserRound className="size-[18px] text-orange-500" />
                </span>
                <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Personal information
                    </h2>
                    <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        Your name, email and contact details
                    </p>
                </div>
            </div>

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
                                className="rounded-xl font-sans font-semibold"
                            >
                                Save changes
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Business & Location                                               */
/* ------------------------------------------------------------------ */

function BusinessLocationTab() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    return (
        <section className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm sm:p-8 dark:border-white/[0.06] dark:bg-zinc-800/50">
            <div className="mb-6 flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                    <MapPin className="size-[18px] text-orange-500" />
                </span>
                <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Business & location
                    </h2>
                    <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        Your farm, business or store details
                    </p>
                </div>
            </div>

            <Form
                {...ProfileController.update.form()}
                options={{ preserveScroll: true }}
            >
                {({ processing, errors }) => (
                    <div className="flex flex-col gap-5">
                        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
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
                                className="rounded-xl font-sans font-semibold"
                            >
                                Save changes
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Change Password                                                   */
/* ------------------------------------------------------------------ */

function ChangePasswordTab() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <section className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm sm:p-8 dark:border-white/[0.06] dark:bg-zinc-800/50">
            <div className="mb-6 flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl bg-orange-50">
                    <KeyRound className="size-[18px] text-orange-500" />
                </span>
                <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Change password
                    </h2>
                    <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        Use a long, random password to stay secure
                    </p>
                </div>
            </div>

            <Form
                {...SecurityController.update.form()}
                options={{ preserveScroll: true }}
                resetOnError={[
                    'password',
                    'password_confirmation',
                    'current_password',
                ]}
                resetOnSuccess
                onError={(errors) => {
                    if (errors.password) {
                        passwordInput.current?.focus();
                    }

                    if (errors.current_password) {
                        currentPasswordInput.current?.focus();
                    }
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
                                autoComplete="new-password"
                                placeholder="Confirm password"
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                disabled={processing}
                                data-test="update-password-button"
                                className="rounded-xl font-sans font-semibold"
                            >
                                Save changes
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Delete Account                                                    */
/* ------------------------------------------------------------------ */

function DeleteAccountTab() {
    return (
        <section className="rounded-2xl border border-red-200 bg-red-50/50 p-6 dark:border-red-500/20 dark:bg-red-500/5">
            <div className="mb-5 flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-500/20">
                    <Trash2 className="size-4 text-red-600 dark:text-red-400" />
                </span>
                <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Danger zone
                    </h2>
                    <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        Permanently delete your account and all of its
                        resources. This action cannot be undone.
                    </p>
                </div>
            </div>
            <DeleteUser />
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Profile page — tab determined by URL ?tab= param                  */
/* ------------------------------------------------------------------ */

const TAB_MAP: Record<string, React.FC> = {
    personal: PersonalInfoTab,
    business: BusinessLocationTab,
    password: ChangePasswordTab,
    delete: DeleteAccountTab,
};

const TAB_TITLES: Record<string, string> = {
    personal: 'Personal Info',
    business: 'Business',
    password: 'Password',
    delete: 'Delete Account',
};

const TAB_ITEMS: {
    key: string;
    label: string;
    icon: React.FC<{ className?: string }>;
}[] = [
    { key: 'personal', label: 'Personal', icon: UserRound },
    { key: 'business', label: 'Business', icon: MapPin },
    { key: 'password', label: 'Password', icon: KeyRound },
    { key: 'delete', label: 'Delete', icon: Trash2 },
];

export default function Profile() {
    const { url } = usePage();
    const searchParams = new URLSearchParams(url.split('?')[1] ?? '');
    const tab = searchParams.get('tab') ?? 'personal';
    const ActiveTab = TAB_MAP[tab] ?? PersonalInfoTab;
    const title = TAB_TITLES[tab] ?? 'Personal Info';

    return (
        <>
            <Head title={`Settings — ${title}`} />

            <div className="flex flex-col gap-6 pb-24 md:gap-8 lg:gap-10">
                {/* ── Page header ── */}
                <div>
                    <h1 className="hidden font-cartoon text-3xl font-bold text-zinc-900 sm:block sm:text-4xl dark:text-zinc-100">
                        Settings
                    </h1>
                    <p className="mt-1.5 hidden text-sm text-zinc-900/60 sm:block dark:text-zinc-100/60">
                        Manage your account settings.
                    </p>
                    <div className="mt-2 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 p-5 pb-6 text-white shadow-xl shadow-orange-500/25 sm:hidden">
                        <div className="flex items-start gap-4">
                            <img
                                src="/images/mascot.png"
                                alt="ItLogs Mascot"
                                className="size-20 shrink-0 drop-shadow-md"
                            />
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-cartoon text-xl font-extrabold tracking-wide">
                                    Your Profile
                                </p>
                                <p className="mt-1.5 text-[13px] leading-snug font-medium text-white/80">
                                    Keep your details up to date
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Mobile tab bar ── */}
                <div className="-mx-4 px-4 md:hidden">
                    <div className="flex scrollbar-none gap-2 overflow-x-auto mask-image-edges pb-1">
                        {TAB_ITEMS.map((item) => {
                            const isActive = tab === item.key;
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.key}
                                    href={`/settings/profile${item.key === 'personal' ? '' : `?tab=${item.key}`}`}
                                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.97] ${
                                        isActive
                                            ? 'border-orange-500 bg-orange-500 text-zinc-900 shadow-sm'
                                            : 'border-zinc-200 bg-brand-white text-zinc-900/60 hover:bg-zinc-50 dark:border-zinc-100/25 dark:text-zinc-100/60 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    <Icon className="size-4" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* ── Content ── */}
                <ActiveTab />
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Settings',
            href: edit(),
        },
    ],
};
