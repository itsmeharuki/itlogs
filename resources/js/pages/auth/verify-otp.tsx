import { useEffect, useState, useCallback } from 'react';
import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { verify, resend } from '@/routes/verification/otp';

type Props = {
    email: string;
    expiresInMinutes: number;
    otpExpiresAt: string;
};

function getRemainingSeconds(expiresAt: string): number {
    if (!expiresAt) return 0;
    const timestamp = new Date(expiresAt).getTime();
    if (Number.isNaN(timestamp)) return 0;
    const diff = Math.floor((timestamp - Date.now()) / 1000);
    return Math.max(0, diff);
}

export default function VerifyOtp({ email, expiresInMinutes, otpExpiresAt }: Props) {
    const [remainingSeconds, setRemainingSeconds] = useState(() => getRemainingSeconds(otpExpiresAt));
    const [expired, setExpired] = useState(() => getRemainingSeconds(otpExpiresAt) <= 0);

    const redirectToRegister = useCallback(() => {
        window.location.href = '/verify/otp/expired';
    }, []);

    // If timestamp is invalid/missing, redirect immediately — don't trap the user.
    useEffect(() => {
        if (!otpExpiresAt || Number.isNaN(new Date(otpExpiresAt).getTime())) {
            redirectToRegister();
        }
    }, [otpExpiresAt, redirectToRegister]);

    useEffect(() => {
        if (remainingSeconds <= 0) {
            setExpired(true);
            redirectToRegister();
            return;
        }

        const timer = setInterval(() => {
            const remaining = getRemainingSeconds(otpExpiresAt);
            setRemainingSeconds(remaining);
            if (remaining <= 0) {
                clearInterval(timer);
                setExpired(true);
                redirectToRegister();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [otpExpiresAt, redirectToRegister]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <>
            <Head title="Verify your email" />

            <div className="flex flex-col gap-6">
                {/* Email info */}
                <p className="text-center font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    We sent a 6-digit code to{' '}
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {email}
                    </span>
                </p>

                {/* Countdown timer */}
                <div className="flex flex-col items-center gap-2">
                    <div
                        className={`font-pixel text-lg tracking-wider ${
                            remainingSeconds <= 10
                                ? 'text-red-500 animate-pulse'
                                : 'text-zinc-900/60 dark:text-zinc-100/60'
                        }`}
                    >
                        {expired ? 'CODE EXPIRED' : `CODE EXPIRES IN ${formatTime(remainingSeconds)}`}
                    </div>
                </div>

                {/* OTP Input - PROMINENT CENTER */}
                <Form
                    {...verify.form()}
                    disableWhileProcessing
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="flex flex-col items-center gap-3">
                                <Label htmlFor="code" className="text-center font-cartoon text-sm font-bold tracking-wider uppercase">
                                    Enter verification code
                                </Label>
                                <Input
                                    id="code"
                                    name="code"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]*"
                                    maxLength={6}
                                    required
                                    autoFocus
                                    placeholder="000000"
                                    disabled={expired}
                                    className="w-full max-w-xs text-center font-pixel text-3xl tracking-[0.5em] border-2 border-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25"
                                    data-test="otp-code-input"
                                />
                                <InputError message={errors.code} />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing || expired}
                                data-test="verify-otp-button"
                            >
                                {processing && <Spinner />}
                                {expired ? 'Redirecting...' : 'Verify email'}
                            </Button>
                        </>
                    )}
                </Form>

                {/* Resend */}
                <div className="flex flex-col items-center gap-2 text-center">
                    <Form
                        {...resend.form()}
                        disableWhileProcessing
                        className="contents"
                    >
                        {({ processing }) => (
                            <Button
                                type="submit"
                                variant="link"
                                className="h-auto p-0 font-cartoon text-sm font-bold tracking-wider uppercase"
                                disabled={processing || expired}
                                data-test="resend-otp-button"
                            >
                                {processing ? 'Sending...' : 'Resend code'}
                            </Button>
                        )}
                    </Form>
                    <p className="font-pixel text-[11px] tracking-wider text-zinc-900/40 dark:text-zinc-100/40">
                        CODE EXPIRES IN {expiresInMinutes} MINUTES
                    </p>
                </div>

                {/* Escape hatch */}
                <div className="mt-2 border-t border-zinc-900/10 pt-4 text-center dark:border-zinc-100/10">
                    <Link
                        href="/"
                        className="font-sans text-xs font-medium text-zinc-900/40 underline-offset-2 hover:underline dark:text-zinc-100/40"
                    >
                        ← Back to home
                    </Link>
                </div>
            </div>
        </>
    );
}

VerifyOtp.layout = {
    title: "Verify your email",
    description: "Enter the code we emailed you to finish signing up",
};
