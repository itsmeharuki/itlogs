import { Form, Head, usePage } from '@inertiajs/react';
import {
    KeyRound,
    MapPin,
    Trash2,
    UserRound,
    ChevronRight,
    Settings,
} from 'lucide-react';
import { useRef, useState } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useInitials } from '@/hooks/use-initials';
import { edit } from '@/routes/profile';
import { userAvatarUrl } from '@/lib/utils';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

type Tab = 'personal' | 'business' | 'password' | 'delete';

const TABS: {
    key: Tab;
    label: string;
    icon: typeof UserRound;
    description: string;
}[] = [
    {
        key: 'personal',
        label: 'Personal Info',
        icon: UserRound,
        description: 'Your name, email and contact details',
    },
    {
        key: 'business',
        label: 'Business & Location',
        icon: MapPin,
        description: 'Your farm, business or store details',
    },
    {
        key: 'password',
        label: 'Change Password',
        icon: KeyRound,
        description: 'Use a long, random password to stay secure',
    },
    {
        key: 'delete',
        label: 'Delete Account',
        icon: Trash2,
        description: 'Permanently delete your account',
    },
];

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
                className="font-sans text-sm font-medium text-zinc-900"
            >
                {label}
            </Label>
            <Input id={id} type={type} {...props} />
            <InputError message={error} />
        </div>
    );
}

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
        <section className="rounded-2xl border-2 border-zinc-900 bg-white p-5 shadow-[5px_5px_0px_0px_#18181B] sm:p-8">
            <div className="mb-5 flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400 border-2 border-zinc-900">
                    <Icon className="size-4.5 text-zinc-900" strokeWidth={2.5} />
                </span>
                <div>
                    <h2 className="font-cartoon text-base font-bold text-zinc-900">
                        {title}
                    </h2>
                    <p className="mt-0.5 font-sans text-sm text-zinc-900/60">
                        {description}
                    </p>
                </div>
            </div>
            {children}
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  Personal Info tab                                                 */
/* ------------------------------------------------------------------ */

function PersonalInfoTab() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    return (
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
    );
}

/* ------------------------------------------------------------------ */
/*  Business & Location tab                                           */
/* ------------------------------------------------------------------ */

function BusinessLocationTab() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    return (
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
                            <Button disabled={processing}>Save changes</Button>
                        </div>
                    </div>
                )}
            </Form>
        </Section>
    );
}

/* ------------------------------------------------------------------ */
/*  Change Password tab                                               */
/* ------------------------------------------------------------------ */

function ChangePasswordTab() {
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
                resetOnError={[
                    'password',
                    'password_confirmation',
                    'current_password',
                ]}
                resetOnSuccess
                onError={(errors) => {
                    if (errors.password) passwordInput.current?.focus();
                    if (errors.current_password)
                        currentPasswordInput.current?.focus();
                }}
                className="flex flex-col gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="current_password"
                                className="font-sans text-sm font-medium text-zinc-900"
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
                                className="font-sans text-sm font-medium text-zinc-900"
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
                                className="font-sans text-sm font-medium text-zinc-900"
                            >
                                Confirm password
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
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
/*  Delete Account tab                                                */
/* ------------------------------------------------------------------ */

function DeleteAccountTab() {
    return (
        <section className="rounded-2xl border-2 border-zinc-900 bg-orange-500/10 p-5 shadow-[5px_5px_0px_0px_#18181B] sm:p-8">
            <div className="mb-5 flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 border-2 border-zinc-900">
                    <Trash2
                        className="size-4 text-zinc-900"
                        strokeWidth={2.5}
                    />
                </span>
                <div>
                    <h2 className="font-cartoon text-base font-bold text-zinc-900">
                        Danger zone
                    </h2>
                    <p className="mt-0.5 font-sans text-sm text-zinc-900/60">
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
/*  Profile page                                                      */
/* ------------------------------------------------------------------ */

export default function Profile() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState<Tab>('personal');
    const getInitials = useInitials();

    return (
        <>
            <Head title="Settings" />

            <h1 className="sr-only">Settings</h1>

            <div className="mx-auto w-full max-w-3xl">
                {/* ── Mobile: user card + native tab selector ── */}
                <div className="mb-5 md:hidden">
                    {/* User card */}
                    <div className="mb-4 flex items-center gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-4 shadow-[3px_3px_0px_0px_#18181B]">
                        <Avatar className="size-14 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900">
                            <AvatarImage
                                src={userAvatarUrl(user.avatar)}
                                alt={user.name ?? undefined}
                            />
                            <AvatarFallback className="rounded-xl bg-yellow-400 font-cartoon text-lg font-bold text-zinc-900">
                                {getInitials(user.name ?? '')}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <p className="font-cartoon text-base font-bold text-zinc-900 truncate">
                                {user.name}
                            </p>
                            <p className="mt-0.5 font-sans text-sm text-zinc-900/60 truncate">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    {/* Tab selector */}
                    <div className="flex flex-col gap-1.5">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-3 rounded-xl border-2 border-zinc-900 px-4 py-3 text-left transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                                        isActive
                                            ? 'bg-orange-500 shadow-none'
                                            : 'bg-white shadow-[3px_3px_0px_0px_#18181B] hover:bg-yellow-100'
                                    }`}
                                >
                                    <span
                                        className={`flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900 ${
                                            isActive
                                                ? 'bg-yellow-400'
                                                : 'bg-yellow-400/70'
                                        }`}
                                    >
                                        <Icon
                                            className="size-4.5 text-zinc-900"
                                            strokeWidth={2.5}
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-cartoon text-sm font-bold text-zinc-900">
                                            {tab.label}
                                        </p>
                                    </div>
                                    <ChevronRight
                                        className={`size-4 shrink-0 transition-transform ${
                                            isActive
                                                ? 'rotate-90 text-zinc-900'
                                                : 'text-zinc-400'
                                        }`}
                                    />
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Desktop: header with avatar + tab bar ── */}
                <div className="mb-8 hidden md:block">
                    {/* User header card */}
                    <div className="mb-6 flex items-center gap-5 rounded-2xl border-2 border-zinc-900 bg-white p-6 shadow-[5px_5px_0px_0px_#18181B]">
                        <Avatar className="size-20 shrink-0 overflow-hidden rounded-2xl border-2 border-zinc-900">
                            <AvatarImage
                                src={userAvatarUrl(user.avatar)}
                                alt={user.name ?? undefined}
                            />
                            <AvatarFallback className="rounded-2xl bg-yellow-400 font-cartoon text-2xl font-bold text-zinc-900">
                                {getInitials(user.name ?? '')}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <p className="font-cartoon text-xl font-bold text-zinc-900">
                                {user.name}
                            </p>
                            <p className="mt-1 font-sans text-sm text-zinc-900/60">
                                {user.email}
                            </p>
                            {user.role && (
                                <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-yellow-400 px-2.5 py-0.5 font-pixel text-xs tracking-wide text-zinc-900">
                                    {user.role}
                                </span>
                            )}
                        </div>
                        <Settings className="size-8 text-zinc-900/20" />
                    </div>

                    {/* Tab bar */}
                    <div className="grid grid-cols-4 gap-1 rounded-xl border-2 border-zinc-900 bg-yellow-400/30 p-1 shadow-[3px_3px_0px_0px_#18181B]">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 font-cartoon text-sm font-bold transition-all active:translate-x-[2px] active:translate-y-[2px] ${
                                        isActive
                                            ? 'bg-orange-500 text-zinc-900 shadow-none'
                                            : 'bg-white text-zinc-900 shadow-[2px_2px_0px_0px_#18181B] hover:bg-yellow-100'
                                    }`}
                                >
                                    <Icon className="size-4 shrink-0" strokeWidth={2.5} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Tab content ── */}
                <div className="pb-24 md:pb-0">
                    {activeTab === 'personal' && <PersonalInfoTab />}
                    {activeTab === 'business' && <BusinessLocationTab />}
                    {activeTab === 'password' && <ChangePasswordTab />}
                    {activeTab === 'delete' && <DeleteAccountTab />}
                </div>
            </div>

            {/* ── Mobile: sticky save button bar ── */}
            <div className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-zinc-900 bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0px_-4px_0px_0px_#18181B] md:hidden">
                <Button
                    type="submit"
                    form={
                        activeTab === 'personal'
                            ? undefined
                            : activeTab === 'business'
                              ? undefined
                              : activeTab === 'password'
                                ? undefined
                                : undefined
                    }
                    className="w-full rounded-xl font-cartoon text-sm font-bold"
                >
                    Save changes
                </Button>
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
