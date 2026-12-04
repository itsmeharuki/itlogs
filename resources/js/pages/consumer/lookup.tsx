import { Head, router, useForm } from '@inertiajs/react';
import { QrCode, Search, ShieldCheck } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/common/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { show } from '@/routes/trace';

// html5-qrcode ships a large decoder - load it only when this page needs it.
const CameraQrScanner = lazy(() =>
    import('@/components/verification/camera-qr-scanner').then((module) => ({
        default: module.CameraQrScanner,
    })),
);

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export default function ConsumerLookup() {
    const manual = useForm<{ code: string }>({ code: '' });

    const submitManual = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        manual.post('/lookup');
    };

    const handleScan = (raw: string): boolean => {
        const match = raw.match(UUID_PATTERN);
        const id = match ? match[0] : raw.trim();

        if (id) {
            router.visit(show(id));

            return true;
        }

        return false;
    };

    return (
        <>
            <Head title="Check Your Eggs" />

            <div className="mx-auto flex max-w-lg flex-col items-center gap-6 py-6 text-center">
                <span className="flex size-20 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                    <QrCode className="size-10 stroke-[2.5] text-zinc-900" />
                </span>

                <div>
                    <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        QUICK EGG CHECK
                    </span>
                    <h1 className="mt-4 font-cartoon text-3xl font-bold tracking-wide text-zinc-900 uppercase sm:text-4xl dark:text-zinc-100">
                        Check Your Eggs
                    </h1>
                    <p className="mx-auto mt-3 max-w-md font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Point your camera at the QR code on your tray label to
                        see where your eggs came from and confirm they're safe.
                    </p>
                </div>

                <form
                    onSubmit={submitManual}
                    className="w-full rounded-2xl border-2 border-zinc-900 bg-brand-white p-4 text-left shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800/70"
                >
                    <label
                        htmlFor="lookup-code"
                        className="font-pixel text-xs tracking-wider text-zinc-900/70 uppercase dark:text-zinc-100/70"
                    >
                        Camera not working? Enter the label code
                    </label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <Input
                            id="lookup-code"
                            value={manual.data.code}
                            onChange={(event) =>
                                manual.setData('code', event.target.value)
                            }
                            placeholder="ITL-3F2A9C81"
                            autoComplete="off"
                            aria-invalid={!!manual.errors.code}
                        />
                        <Button
                            type="submit"
                            disabled={manual.processing}
                            className="shrink-0"
                        >
                            <Search className="size-4" />
                            Check
                        </Button>
                    </div>
                    <InputError message={manual.errors.code} />
                </form>

                <Suspense
                    fallback={
                        <div className="flex h-64 w-full items-center justify-center rounded-2xl border-2 border-zinc-900 bg-brand-white shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                            <p className="animate-pulse font-pixel text-lg tracking-wide text-zinc-900/60 dark:text-zinc-100/60">
                                LOADING SCANNER...
                            </p>
                        </div>
                    }
                >
                    <CameraQrScanner onScan={handleScan} autoStart />
                </Suspense>

                <p className="flex items-center gap-2 font-pixel text-base tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                    <ShieldCheck className="size-4 stroke-[2.5] text-orange-500 dark:text-yellow-400" />
                    EVERY LABEL IS CHECKED AGAINST ITS SEALED RECORD
                </p>
            </div>
        </>
    );
}
