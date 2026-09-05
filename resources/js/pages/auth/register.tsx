import { Form, Head } from '@inertiajs/react';
import { Clock3 } from 'lucide-react';
import {
    formatLockoutTime,
    useLockout,
    type LockoutState,
} from '@/components/auth/auth-lockout';
import InputError from '@/components/common/input-error';
import PasswordInput from '@/components/auth/password-input';
import { SocialAuthButtons } from '@/components/auth/social-auth-buttons';
import TextLink from '@/components/common/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
    lockout?: LockoutState;
};

export default function Register({ passwordRules, lockout }: Props) {
    const { locked, remaining } = useLockout(lockout);

    return (
        <>
            <Head title="Create account" />

            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={1}
                                    autoComplete="email"
                                    name="email"
                                    placeholder="email@example.com"
                                    disabled={locked}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <PasswordInput
                                    id="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="new-password"
                                    name="password"
                                    placeholder="Password"
                                    passwordrules={passwordRules}
                                    disabled={locked}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Confirm password
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    required
                                    tabIndex={3}
                                    autoComplete="new-password"
                                    name="password_confirmation"
                                    placeholder="Confirm password"
                                    passwordrules={passwordRules}
                                    disabled={locked}
                                />
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                variant="default"
                                className={`mt-2 w-full h-[46px] min-h-0 text-base disabled:opacity-100 sm:h-auto sm:min-h-0 sm:text-sm ${
                                    locked
                                        ? 'bg-orange-700 text-orange-50 border-orange-900 shadow-cartoon-sm hover:bg-orange-700 dark:bg-orange-800 dark:text-orange-100 dark:border-orange-950 dark:shadow-none dark:hover:bg-orange-800'
                                        : ''
                                }`}
                                tabIndex={4}
                                disabled={processing || locked}
                                data-test="register-user-button"
                            >
                                {locked ? (
                                    <>
                                        <Clock3 className="size-4 shrink-0" />
                                        <span>
                                            Retry in{' '}
                                            <span className="tabular-nums">
                                                {formatLockoutTime(remaining)}
                                            </span>
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        {processing && <Spinner />}
                                        Create account
                                    </>
                                )}
                            </Button>
                        </div>

                        <SocialAuthButtons mode="signup" tabIndex={5} />

                        <div className="text-center text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Already have an account?{' '}
                            <TextLink href={login()} tabIndex={7}>
                                Log in
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Create an account',
    description: 'Enter your email and password to get started',
};
