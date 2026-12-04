import { Form, Head, router } from '@inertiajs/react';
import { LogOut, Shield } from 'lucide-react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import PasswordInput from '@/components/auth/password-input';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/security';

type Props = {
    passwordRules: string;
};

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Security settings" />

            <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
                {/* ── Page header ── */}
                <div>
                    <h1 className="hidden font-cartoon text-3xl font-bold text-zinc-900 sm:block sm:text-4xl dark:text-zinc-100">
                        Security
                    </h1>
                    <p className="mt-1.5 hidden text-sm text-zinc-900/60 sm:block dark:text-zinc-100/60">
                        Manage your password and account security.
                    </p>
                </div>

                {/* ── Change password card ── */}
                <section className="rounded-2xl border border-zinc-200 bg-brand-white p-6 transition-colors hover:border-zinc-300 sm:p-8 dark:border-zinc-100/25 dark:hover:border-zinc-100/40">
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
                                        className="rounded-xl font-sans font-semibold"
                                    >
                                        Save changes
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {/* ── Session policy card ── */}
                <section className="rounded-2xl border border-zinc-200 bg-brand-white p-6 transition-colors hover:border-zinc-300 sm:p-8 dark:border-zinc-100/25 dark:hover:border-zinc-100/40">
                    <div className="mb-4 flex items-start gap-3">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400/70">
                            <LogOut className="size-4 text-zinc-900" />
                        </span>
                        <div>
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                Sessions
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                                Each device signs in separately. Use this if you
                                signed in somewhere you no longer trust.
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl font-sans font-semibold"
                        onClick={() => router.post('/logout-all')}
                    >
                        Sign out of all devices
                    </Button>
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
