import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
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

export default function Profile() {
    const { auth, roles } = usePage<PageProps>().props;
    const user = auth.user;

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your account details and contact information"
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Name</Label>

                                    <Input
                                        id="name"
                                        className="mt-1 block w-full"
                                        defaultValue={user.name ?? ''}
                                        name="name"
                                        required
                                        autoComplete="name"
                                        placeholder="Full name"
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.name}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email address</Label>

                                    <Input
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full"
                                        defaultValue={user.email}
                                        name="email"
                                        required
                                        autoComplete="username"
                                        placeholder="Email address"
                                    />

                                    <InputError
                                        className="mt-2"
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
                                            className="mt-1"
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
                                        className="mt-2"
                                        message={errors.role}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="mobile">Mobile number</Label>

                                    <Input
                                        id="mobile"
                                        name="mobile"
                                        className="mt-1 block w-full"
                                        defaultValue={user.mobile ?? ''}
                                        inputMode="tel"
                                        autoComplete="tel"
                                        placeholder="09XX XXX XXXX"
                                    />

                                    <InputError
                                        className="mt-2"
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
                                        className="mt-1 block w-full"
                                        defaultValue={user.business_name ?? ''}
                                        placeholder="Farm / business / store name"
                                    />

                                    <InputError
                                        className="mt-2"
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
                                        className="mt-1 block w-full"
                                        defaultValue={user.business_email ?? ''}
                                        autoComplete="email"
                                        placeholder="business@example.com"
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.business_email}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="barangay">Barangay</Label>

                                    <Input
                                        id="barangay"
                                        name="barangay"
                                        className="mt-1 block w-full"
                                        defaultValue={user.barangay ?? ''}
                                        placeholder="Barangay"
                                    />

                                    <InputError
                                        className="mt-2"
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
                                        className="mt-1 block w-full"
                                        defaultValue={user.city ?? ''}
                                        placeholder="City"
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.city}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="province">Province</Label>

                                    <Input
                                        id="province"
                                        name="province"
                                        className="mt-1 block w-full"
                                        defaultValue={user.province ?? ''}
                                        placeholder="Province"
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.province}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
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
