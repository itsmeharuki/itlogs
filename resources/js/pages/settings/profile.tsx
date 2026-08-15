import { Form, Head, useForm, usePage } from '@inertiajs/react';
import { Camera } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { Spinner } from '@/components/ui/spinner';
import { useInitials } from '@/hooks/use-initials';
import { userAvatarUrl } from '@/lib/utils';
import { edit, update } from '@/routes/profile';
import type { Auth, User, UserRole } from '@/types';

type PageProps = {
    auth: Auth;
    roles: Record<string, string>;
};

const INPUT_CLASS =
    'rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10';

const ROLE_LABELS: Record<UserRole, string> = {
    FARM: 'Farm',
    LOGISTICS: 'Distributor',
    RETAIL: 'Retailer',
    AUDITOR: 'Auditor',
};

function ProfileHeader({ user }: { user: User }) {
    const getInitials = useInitials();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing } = useForm<{
        avatar: File | null;
    }>({
        avatar: null,
    });
    const preview = data.avatar
        ? URL.createObjectURL(data.avatar)
        : userAvatarUrl(user.avatar);
    const role = user.role ? (ROLE_LABELS[user.role] ?? user.role) : null;

    const pickAvatar = (file?: File) => {
        if (!file) {
            return;
        }

        setData('avatar', file);
        post(update().url, { preserveScroll: true });
    };

    return (
        <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50">
            <Avatar className="size-20 shrink-0 overflow-hidden rounded-2xl border-2 border-yellow-400">
                <AvatarImage
                    src={preview}
                    alt={user.name ?? 'Profile picture'}
                />
                <AvatarFallback className="rounded-2xl bg-yellow-400 text-zinc-900">
                    {getInitials(user.name ?? '')}
                </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
                <p className="font-cartoon text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                    {user.name ?? 'Your account'}
                </p>
                <p className="mt-1 text-sm text-zinc-900/60 dark:text-zinc-100/60">
                    {user.email}
                </p>
                {role && (
                    <span className="mt-2 inline-block rounded-full bg-yellow-400 px-2.5 py-0.5 text-xs font-bold text-zinc-900">
                        {role}
                    </span>
                )}
            </div>

            <div className="flex flex-col items-start gap-1">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={processing}
                    className="rounded-xl border-zinc-200 font-sans font-semibold tracking-normal shadow-none hover:bg-yellow-100/70 dark:border-white/10 dark:hover:bg-yellow-400/10"
                >
                    {processing ? (
                        <Spinner className="size-4" />
                    ) : (
                        <Camera className="size-4" />
                    )}
                    {processing ? 'Uploading...' : 'Change photo'}
                </Button>
                <p className="text-xs leading-relaxed font-medium text-zinc-900/50 dark:text-zinc-100/50">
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
    );
}

export default function Profile() {
    const { auth, roles } = usePage<PageProps>().props;
    const user = auth.user;

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="flex flex-col gap-8">
                <div>
                    <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        Profile
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Update your account details and contact information
                    </p>
                </div>

                <ProfileHeader user={user} />

                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50">
                    <Form
                        {...ProfileController.update.form()}
                        options={{
                            preserveScroll: true,
                        }}
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>

                                        <Input
                                            id="name"
                                            className={INPUT_CLASS}
                                            defaultValue={user.name ?? ''}
                                            name="name"
                                            required
                                            autoComplete="name"
                                            placeholder="Full name"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.name}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Email address
                                        </Label>

                                        <Input
                                            id="email"
                                            type="email"
                                            className={INPUT_CLASS}
                                            defaultValue={user.email}
                                            name="email"
                                            required
                                            autoComplete="username"
                                            placeholder="Email address"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.email}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="role">Role</Label>

                                        <Select
                                            name="role"
                                            defaultValue={user.role ?? ''}
                                        >
                                            <SelectTrigger
                                                id="role"
                                                className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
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

                                        <InputError
                                            className="mt-1"
                                            message={errors.role}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="mobile">
                                            Mobile number
                                        </Label>

                                        <Input
                                            id="mobile"
                                            name="mobile"
                                            className={INPUT_CLASS}
                                            defaultValue={user.mobile ?? ''}
                                            inputMode="tel"
                                            autoComplete="tel"
                                            placeholder="09XX XXX XXXX"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.mobile}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="business_name">
                                            Business name
                                        </Label>

                                        <Input
                                            id="business_name"
                                            name="business_name"
                                            className={INPUT_CLASS}
                                            defaultValue={
                                                user.business_name ?? ''
                                            }
                                            placeholder="Farm / business / store name"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.business_name}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="business_email">
                                            Business email
                                        </Label>

                                        <Input
                                            id="business_email"
                                            name="business_email"
                                            type="email"
                                            className={INPUT_CLASS}
                                            defaultValue={
                                                user.business_email ?? ''
                                            }
                                            autoComplete="email"
                                            placeholder="business@example.com"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.business_email}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="barangay">
                                            Barangay
                                        </Label>

                                        <Input
                                            id="barangay"
                                            name="barangay"
                                            className={INPUT_CLASS}
                                            defaultValue={user.barangay ?? ''}
                                            placeholder="Barangay"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.barangay}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="city">
                                            City / Municipality
                                        </Label>

                                        <Input
                                            id="city"
                                            name="city"
                                            className={INPUT_CLASS}
                                            defaultValue={user.city ?? ''}
                                            placeholder="City"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.city}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="province">
                                            Province
                                        </Label>

                                        <Input
                                            id="province"
                                            name="province"
                                            className={INPUT_CLASS}
                                            defaultValue={user.province ?? ''}
                                            placeholder="Province"
                                        />

                                        <InputError
                                            className="mt-1"
                                            message={errors.province}
                                        />
                                    </div>
                                </div>

                                <div className="mt-10 flex items-center gap-4">
                                    <Button
                                        disabled={processing}
                                        data-test="update-profile-button"
                                        className="rounded-xl font-sans font-semibold tracking-normal"
                                    >
                                        Save
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>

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
