import { Head, router } from '@inertiajs/react';
import { PackageCheck, ScanLine, ShoppingBasket, Truck } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { BatchStatusBadge } from '@/components/batch-status-badge';
import type { CameraQrScannerHandle } from '@/components/camera-qr-scanner';
import { FreshnessBadge } from '@/components/freshness-badge';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import { receive } from '@/routes/retail/batches';
import type { BatchFilters, EggBatch, PaginationMeta } from '@/types';

// html5-qrcode ships a large decoder - load it only when this page needs it.
const CameraQrScanner = lazy(() =>
    import('@/components/camera-qr-scanner').then((module) => ({
        default: module.CameraQrScanner,
    })),
);

type Props = {
    incoming: EggBatch[];
    incomingPagination: PaginationMeta;
    inventory: EggBatch[];
    inventoryPagination: PaginationMeta;
    filters: BatchFilters;
};

const UUID_PATTERN =
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const SHELF_TABS = [
    { value: 'ALL', label: 'All' },
    { value: 'FRESH', label: 'Fresh' },
    { value: 'NEAR_EXPIRY', label: 'Near Expiry' },
    { value: 'EXPIRED', label: 'Expired' },
] as const;

export default function RetailIndex({
    incoming,
    incomingPagination,
    inventory,
    inventoryPagination,
    filters,
}: Props) {
    const [manualCode, setManualCode] = useState('');
    const [manualError, setManualError] = useState<string | null>(null);
    const autoStartedRef = useRef(false);

    const receiveBatch = (raw: string): boolean => {
        const match = raw.match(UUID_PATTERN);
        const id = match ? match[0] : raw.trim();

        if (!id) {
            return false;
        }

        router.post(receive(id).url, {}, { preserveScroll: true });

        return true;
    };

    const submitManual = (event: React.FormEvent) => {
        event.preventDefault();

        if (!receiveBatch(manualCode)) {
            setManualError('That does not look like a delivery label link.');
        }
    };

    const setShelfTab = (tab: string) => {
        router.get(
            window.location.pathname,
            { shelf_status: tab === 'ALL' ? undefined : tab },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['inventory', 'inventoryPagination', 'filters'],
            },
        );
    };

    return (
        <>
            <Head title="Retail" />

            <div className="flex flex-col gap-8 lg:gap-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-cartoon text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-100">
                            Retail
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                            Scan a delivery to receive it and put it on the
                            shelf.
                        </p>
                    </div>
                </div>

                {/* ===== Scanner ===== */}
                <section className="rounded-2xl border border-zinc-200 bg-brand-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50">
                    <div className="mb-6 flex items-center gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-zinc-900">
                            <ScanLine className="size-5 stroke-[2.5]" />
                        </span>
                        <div>
                            <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                Scan a delivery
                            </h2>
                            <p className="text-sm leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                The batch goes straight to your shelf the moment
                                you scan it.
                            </p>
                        </div>
                    </div>

                    <Suspense
                        fallback={
                            <div className="mx-auto flex h-64 w-full max-w-sm items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/40">
                                <p className="animate-pulse text-sm font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                    Loading scanner...
                                </p>
                            </div>
                        }
                    >
                        <CameraQrScanner
                            flat
                            onScan={receiveBatch}
                            ref={(instance: CameraQrScannerHandle | null) => {
                                // Start the camera as soon as the scanner mounts so
                                // the clerk can receive deliveries immediately on login.
                                if (instance && !autoStartedRef.current) {
                                    autoStartedRef.current = true;
                                    void instance.start();
                                }
                            }}
                        />
                    </Suspense>

                    <form
                        onSubmit={submitManual}
                        className="mx-auto mt-5 flex w-full max-w-sm flex-col gap-2"
                    >
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input
                                value={manualCode}
                                onChange={(event) => {
                                    setManualCode(event.target.value);
                                    setManualError(null);
                                }}
                                placeholder="Or paste the label link here"
                                className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
                            />
                            <Button
                                type="submit"
                                className="shrink-0 rounded-xl font-sans font-semibold tracking-normal sm:w-auto"
                            >
                                Receive
                            </Button>
                        </div>
                        {manualError && (
                            <p className="text-sm font-medium text-orange-600">
                                {manualError}
                            </p>
                        )}
                    </form>
                </section>

                {/* ===== Incoming deliveries ===== */}
                <section>
                    <div className="mb-5 flex items-center gap-2">
                        <Truck className="size-4 stroke-[2.5] text-orange-500" />
                        <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                            Ready to receive
                        </h2>
                        <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-900">
                            {incomingPagination.total}
                        </span>
                    </div>

                    {incoming.length === 0 ? (
                        <EmptyState message="No deliveries on the way. Scan a delivery label to receive it instantly." />
                    ) : (
                        <>
                            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                                <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                    {incoming.map((batch) => (
                                        <li
                                            key={batch.id}
                                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                    {batch.reference_code}
                                                </p>
                                                <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                    From{' '}
                                                    {batch.current_owner?.name}{' '}
                                                    · {batch.egg_grade} ·{' '}
                                                    {batch.quantity_trays} trays
                                                    · Expires{' '}
                                                    {formatDate(
                                                        batch.expiry_date,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <BatchStatusBadge
                                                    status={batch.status}
                                                />
                                                <Button
                                                    size="sm"
                                                    className="min-h-[44px] rounded-xl font-sans font-semibold tracking-normal sm:min-h-[36px]"
                                                    onClick={() =>
                                                        router.post(
                                                            receive(batch.id)
                                                                .url,
                                                            {},
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    <PackageCheck className="size-4" />
                                                    Receive
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Pagination meta={incomingPagination} />
                        </>
                    )}
                </section>

                {/* ===== Shelf inventory ===== */}
                <section>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <ShoppingBasket className="size-4 stroke-[2.5] text-orange-500" />
                            <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                On your shelf
                            </h2>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {SHELF_TABS.map((tab) => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => setShelfTab(tab.value)}
                                    className={`min-h-[44px] cursor-pointer rounded-xl px-3 text-sm font-semibold transition-colors ${
                                        (filters.shelf_status ?? 'ALL') ===
                                        tab.value
                                            ? 'bg-orange-500 text-zinc-900'
                                            : 'border border-zinc-200 bg-brand-white text-zinc-900/60 hover:bg-yellow-100/70 dark:border-white/10 dark:bg-zinc-800/50 dark:text-zinc-100/60 dark:hover:bg-yellow-400/10'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {inventory.length === 0 ? (
                        <EmptyState message="Your shelf is empty. Scan a delivery to add batches here." />
                    ) : (
                        <>
                            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-brand-white shadow-sm dark:border-white/10 dark:bg-zinc-800/50">
                                <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                                    {inventory.map((batch) => (
                                        <li
                                            key={batch.id}
                                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-yellow-100/60 dark:hover:bg-yellow-400/10"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                        {batch.reference_code}
                                                    </p>
                                                    <BatchStatusBadge
                                                        status={batch.status}
                                                    />
                                                </div>
                                                <p className="mt-1.5 truncate text-xs leading-relaxed text-zinc-900/60 dark:text-zinc-100/60">
                                                    {batch.farm?.name} ·{' '}
                                                    {batch.egg_grade} ·{' '}
                                                    {batch.quantity_trays} trays
                                                    · Expires{' '}
                                                    {formatDate(
                                                        batch.expiry_date,
                                                    )}
                                                </p>
                                            </div>
                                            <FreshnessBadge
                                                daysRemaining={
                                                    batch.days_remaining
                                                }
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Pagination meta={inventoryPagination} />
                        </>
                    )}
                </section>
            </div>
        </>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="rounded-2xl border border-dashed border-yellow-400/70 bg-yellow-100/40 px-5 py-12 text-center dark:bg-yellow-400/5">
            <p className="text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                {message}
            </p>
        </div>
    );
}

RetailIndex.layout = {
    breadcrumbs: [
        {
            title: 'Retail',
            href: '/retail',
        },
    ],
};
