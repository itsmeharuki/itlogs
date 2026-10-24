import { Form, Head } from '@inertiajs/react';
import { Clock3 } from 'lucide-react';
import { formatLockoutTime, useLockout } from '@/components/auth/auth-lockout';
import type { LockoutState } from '@/components/auth/auth-lockout';
import PasswordInput from '@/components/auth/password-input';
import { SocialAuthButtons } from '@/components/auth/social-auth-buttons';
import InputError from '@/components/common/input-error';
import TextLink from '@/components/common/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    lockout?: LockoutState;
};

export default function Login({ status, canResetPassword, lockout }: Props) {
    const { locked, remaining } = useLockout(lockout);

    return (
        <>
            <Head title="Log in" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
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
                                    name="email"
                                    required
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                    disabled={locked}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    disabled={locked}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    disabled={locked}
                                />
                                <Label htmlFor="remember">Remember me</Label>
                            </div>

                            <Button
                                type="submit"
                                variant="default"
                                className={`mt-4 h-[46px] min-h-0 w-full text-base disabled:opacity-100 sm:h-auto sm:min-h-0 sm:text-sm ${
                                    locked
                                        ? 'border-orange-900 bg-orange-700 text-orange-50 shadow-cartoon-sm hover:bg-orange-700 dark:border-orange-950 dark:bg-orange-800 dark:text-orange-100 dark:shadow-none dark:hover:bg-orange-800'
                                        : ''
                                }`}
                                tabIndex={4}
                                disabled={processing || locked}
                                data-test="login-button"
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
                                        Log in
                                    </>
                                )}
                            </Button>
                        </div>

                        <SocialAuthButtons mode="signin" tabIndex={6} />

                        <div className="text-center text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Don't have an account?{' '}
                            <TextLink href={register()} tabIndex={8}>
                                Sign up
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="rounded-2xl border-2 border-orange-500 bg-yellow-50 px-4 py-3 text-center font-cartoon text-sm font-bold tracking-wide text-orange-700 shadow-cartoon-sm dark:border-orange-500/30 dark:bg-yellow-400/10 dark:text-yellow-400">
                    <span className="mr-2">✅</span>
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Log in to your account',
    description: 'Enter your email and password below to log in',
};
