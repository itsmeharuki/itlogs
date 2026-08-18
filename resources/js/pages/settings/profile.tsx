import { Form, Head, useForm, usePage } from '@inertiajs/react';
import { Camera, KeyRound, MapPin, UserRound } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { edit, update } from '@/routes/profile';
import type { Auth, User, UserRole } from '@/types';

type PageProps = {
    auth: Auth;
    roles: Record<string, string>;
};

const INPUT_CLASS =
    'rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] transition-all focus-visible:outline-none focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

const PASSWORD_INPUT_CLASS =
    'rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] focus-visible:outline-none focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40';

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
        <section className="rounded-2xl border-2 border-zinc-900 bg-white shadow-[5px_5px_0px_0px_#18181B] overflow-hidden dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
            <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-yellow-400 px-6 py-4 font-cartoon uppercase tracking-wider dark:border-zinc-100">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]">
                    <Icon className="size-4.5 stroke-[2.5] text-zinc-900" />
                </span>
                <div>
                    <h2 className="text-sm font-bold text-zinc-900">
                        {title}
                    </h2>
                    <p className="text-xs font-medium text-zinc-900/60">
                        {description}
                    </p>
                </div>
            </div>
            <div className="p-6 sm:p-8">
                {children}
            </div>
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
            <Label htmlFor={id} className="font-cartoon text-sm font-bold uppercase tracking-wider">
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
/*  Profile picture card                                              */
/* ------------------------------------------------------------------ */

function ProfilePictureCard({ user }: { user: User }) {
    const getInitials = useInitials();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing } = useForm<{ avatar: File | null }>({
        avatar: null,
    });
    const preview = data.avatar
        ? URL.createObjectURL(data.avatar)
        : user.avatar
            ? `/storage/${user.avatar}`
            : undefined;

    const pickAvatar = (file?: File) => {
        if (!file) return;
        setData('avatar', file);
        post(update().url, { preserveScroll: true });
    };

    return (
        <Section
            icon={Camera}
            title="Profile picture"
            description="Upload a profile photo"
        >
            <div className="flex flex-col items-center gap-5">
                <Avatar className="size-28 overflow-hidden rounded-full border-4 border-zinc-900 bg-white shadow-[3px_3px_0px_0px_#18181B] sm:size-32 dark:border-zinc-100 dark:shadow-[3px_3px_0px_0px_#E4E4E7]">
                    <AvatarImage
                        src={preview}
                        alt={user.name ?? 'Profile picture'}
                        className="object-cover"
                    />
                    <AvatarFallback className="rounded-full bg-yellow-400 text-2xl font-bold font-cartoon text-zinc-900">
                        {getInitials(user.name ?? '')}
                    </AvatarFallback>
                </Avatar>

                <div className="flex flex-col items-center gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={processing}
                        className="rounded-xl border-2 border-zinc-900 font-sans font-semibold tracking-normal shadow-[2px_2px_0px_0px_#18181B] hover:bg-yellow-100/70 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]"
                    >
                        {processing ? (
                            <Spinner className="size-4" />
                        ) : (
                            <Camera className="size-4" />
                        )}
                        {processing ? 'Uploading...' : 'Change photo'}
                    </Button>
                    <p className="text-xs leading-relaxed font-medium text-zinc-900/50">
                        JPG, PNG or WebP · up to 2 MB
                    </p>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => pickAvatar(event.target.files?.[0])}
                />
            </div>
        </Section>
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
                                className="font-cartoon text-sm font-bold uppercase tracking-wider"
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
                                className="font-cartoon text-sm font-bold uppercase tracking-wider"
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
                                className="font-cartoon text-sm font-bold uppercase tracking-wider"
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
                <ProfilePictureCard user={user} />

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
                                            className="font-cartoon text-sm font-bold uppercase tracking-wider"
                                        >
                                            Role
                                        </Label>
                                        <Select
                                            name="role"
                                            defaultValue={user.role ?? ''}
                                        >
                                            <SelectTrigger
                                                id="role"
                                                className="rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-sm font-sans font-semibold shadow-[2px_2px_0px_0px_#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100"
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
