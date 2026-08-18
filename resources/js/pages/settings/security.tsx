import { Form, Head, usePage } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/security';
import type { Auth } from '@/types';

type Props = {
    passwordRules: string;
};

type PageProps = {
    auth: Auth;
};

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Security settings" />

            <h1 className="sr-only">Security settings</h1>

            <div className="mx-auto w-full max-w-2xl flex flex-col gap-8">
                <section className="rounded-2xl border-2 border-zinc-900 bg-white shadow-[5px_5px_0px_0px_#18181B] overflow-hidden dark:border-zinc-100 dark:shadow-[5px_5px_0px_0px_#E4E4E7]">
                    <div className="flex items-center gap-3 border-b-2 border-zinc-900 bg-yellow-400 px-6 py-4 font-cartoon uppercase tracking-wider dark:border-zinc-100">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white border-2 border-zinc-900 shadow-[2px_2px_0px_0px_#18181B] dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7]">
                            <KeyRound className="size-4.5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <div>
                            <h2 className="text-sm font-bold text-zinc-900">
                                Change password
                            </h2>
                            <p className="text-xs font-medium text-zinc-900/60">
                                Use a long, random password to stay secure
                            </p>
                        </div>
                    </div>

                    <div className="p-6 sm:p-8">
                        <Form
                            {...SecurityController.update.form()}
                            options={{
                                preserveScroll: true,
                            }}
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
                                            className="font-cartoon text-sm font-bold uppercase tracking-wider"
                                        >
                                            Current password
                                        </Label>
                                        <PasswordInput
                                            id="current_password"
                                            ref={currentPasswordInput}
                                            name="current_password"
                                            className="rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] focus-visible:outline-none focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                            autoComplete="current-password"
                                            placeholder="Current password"
                                        />
                                        <InputError
                                            message={errors.current_password}
                                        />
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
                                            className="rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] focus-visible:outline-none focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                            autoComplete="new-password"
                                            placeholder="New password"
                                            passwordrules={props.passwordRules}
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
                                            className="rounded-xl border-2 border-zinc-900 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 shadow-[2px_2px_0px_0px_#18181B] focus-visible:outline-none focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100 dark:shadow-[2px_2px_0px_0px_#E4E4E7] dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                            autoComplete="new-password"
                                            placeholder="Confirm password"
                                            passwordrules={props.passwordRules}
                                        />
                                        <InputError
                                            message={errors.password_confirmation}
                                        />
                                    </div>

                                    <div className="flex justify-end">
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
                    </div>
                </section>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};
