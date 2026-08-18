import { Form, Head, usePage } from '@inertiajs/react';
import { Shield } from 'lucide-react';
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
                <section className="group rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 transition-colors hover:border-zinc-300 dark:border-zinc-100/25 dark:hover:border-zinc-100/40">
                    <div className="mb-5 flex items-start gap-3">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                            <Shield className="size-4 text-zinc-900" />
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
                                        className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                                    >
                                        Current password
                                    </Label>
                                    <PasswordInput
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        name="current_password"
                                        className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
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
                                        className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
                                    >
                                        New password
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        ref={passwordInput}
                                        name="password"
                                        className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
                                        autoComplete="new-password"
                                        placeholder="New password"
                                        passwordrules={props.passwordRules}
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
                                        className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-base sm:text-sm font-sans font-semibold text-zinc-900 placeholder:text-zinc-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-100/25 dark:text-zinc-100 dark:placeholder:text-zinc-100/40"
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
