import { Head, router } from '@inertiajs/react';
import { lazy, useState } from 'react';
import { ArrowLeft, ShoppingBasket, Egg, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';

const CameraQrScanner = lazy(() =>
    import('@/components/camera-qr-scanner').then((module) => ({
        default: module.CameraQrScanner,
    })),
);

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

type BatchInfo = {
    id: string;
    reference_code: string;
    egg_grade: string;
    quantity_trays: number;
    laying_date: string;
    status: string;
    farm?: { name: string } | null;
};

export default function RetailScan() {
    const [batch, setBatch] = useState<BatchInfo | null>(null);
    const [scanning, setScanning] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleScan = (raw: string): boolean => {
        const match = raw.match(UUID_PATTERN);
        const id = match ? match[0] : raw.trim();

        if (id && !loading) {
            setLoading(true);
            setScanning(false);

            fetch(`/api/batches/${id}`)
                .then((res) => {
                    if (!res.ok) throw new Error('Batch not found');
                    return res.json();
                })
                .then((data) => {
                    setBatch(data);
                    setLoading(false);
                })
                .catch(() => {
                    setLoading(false);
                    setScanning(true);
                    alert('Batch not found. Please try again.');
                });

            return true;
        }

        return false;
    };

    const handleConfirm = () => {
        if (!batch) return;

        router.post(
            `/retail/batches/${batch.id}/receive`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setBatch(null);
                    setScanning(true);
                },
            },
        );
    };

    return (
        <>
            <Head title="Scan QR Code" />

            <div className="mx-auto flex max-w-lg flex-col items-center gap-6 py-6 text-center">
                <Button
                    variant="ghost"
                    className="absolute top-4 left-4 md:hidden"
                    onClick={() => router.visit('/retail/incoming')}
                >
                    <ArrowLeft className="size-4" />
                    Back
                </Button>

                <span className="flex size-20 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                    <ShoppingBasket className="size-10 stroke-[2.5] text-zinc-900" />
                </span>

                <div>
                    <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        SCAN QR CODE
                    </span>
                    <h1 className="mt-4 font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                        Receive Batch
                    </h1>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Scan the distributor's or farm's QR code to receive
                        the batch to your shelf.
                    </p>
                </div>

                {scanning && (
                    <div className="w-full">
                        <CameraQrScanner onScan={handleScan} />
                    </div>
                )}

                {loading && (
                    <div className="flex items-center gap-2 text-sm text-zinc-900/50 dark:text-zinc-100/50">
                        <span className="size-4 animate-spin rounded-full border-2 border-zinc-300 border-t-orange-500" />
                        Fetching batch info...
                    </div>
                )}
            </div>

            {/* Confirmation Modal */}
            <Dialog
                open={!!batch && !loading}
                onOpenChange={(open) => {
                    if (!open) {
                        setBatch(null);
                        setScanning(true);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-yellow-400">
                                <Egg className="size-4 stroke-[2.5] text-zinc-900" />
                            </span>
                            Receive Batch
                        </DialogTitle>
                    </DialogHeader>

                    {batch && (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-100/25 dark:bg-zinc-800">
                                <p className="font-mono text-lg font-bold text-zinc-900 dark:text-zinc-100">
                                    {batch.reference_code}
                                </p>
                                <div className="mt-2 space-y-1 text-sm text-zinc-900/60 dark:text-zinc-100/60">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="size-3.5" />
                                        {batch.farm?.name ?? 'Unknown Farm'}
                                    </div>
                                    <p>
                                        {batch.egg_grade} · {batch.quantity_trays} trays · Laid{' '}
                                        {formatDate(batch.laying_date)}
                                    </p>
                                    <p className="text-xs">
                                        Status: <span className="font-semibold">{batch.status}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => {
                                        setBatch(null);
                                        setScanning(true);
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    className="flex-1 bg-orange-500 text-white hover:bg-orange-600"
                                    onClick={handleConfirm}
                                >
                                    <ShoppingBasket className="size-4" />
                                    Confirm Receive
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
