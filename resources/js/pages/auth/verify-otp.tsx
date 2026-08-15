import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { verify, resend } from '@/routes/verification/otp';

type Props = {
    email: string;
    expiresInMinutes: number;
};

export default function VerifyOtp({ email, expiresInMinutes }: Props) {
    return (
        <>
            <Head title="Verify your email" />

            <div className="flex flex-col gap-6">
                <p className="-mt-2 text-center font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    We sent a 6-digit code to{' '}
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {email}
                    </span>
                </p>

                <Form
                    {...verify.form()}
                    disableWhileProcessing
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="code" className="text-center">
                                    Verification code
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
                                    className="text-center font-pixel text-2xl tracking-[0.5em]"
                                    data-test="otp-code-input"
                                />
                                <InputError message={errors.code} />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                                data-test="verify-otp-button"
                            >
                                {processing && <Spinner />}
                                Verify email
                            </Button>
                        </>
                    )}
                </Form>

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
                                className="h-auto p-0 font-cartoon text-sm font-bold uppercase tracking-wider"
                                disabled={processing}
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
            </div>
        </>
    );
}

VerifyOtp.layout = {
    title: 'Verify your email',
    description: 'Enter the code we emailed you to finish signing up',
};
