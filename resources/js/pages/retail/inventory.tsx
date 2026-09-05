import {
    ArrowDownToLine,
    ArrowUpFromLine,
    QrCode as QrCodeIcon,
    ShoppingBasket,
} from 'lucide-react';
import { useState } from 'react';
import {
    InventoryView,
    type InventoryItem,
} from '@/components/batch/inventory-view';
import { QrCode } from '@/components/verification/qr-code';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatDate, formatDateTime } from '@/lib/utils';

type Props = {
    inventory: {
        in_count: number;
        on_shelf: number;
        out_count: number;
    };
    inItems: InventoryItem[];
    onShelfItems: InventoryItem[];
    outItems: InventoryItem[];
};

export default function RetailInventory({
    inventory,
    inItems,
    onShelfItems,
    outItems,
}: Props) {
    const [qrItem, setQrItem] = useState<InventoryItem | null>(null);

    const subtitle = (item: InventoryItem): string => {
        const batch = item.batch;

        return [
            item.counterparty ? `From ${item.counterparty}` : null,
            batch?.egg_grade,
            batch ? `${batch.quantity_trays} trays` : null,
        ]
            .filter(Boolean)
            .join(' · ');
    };

    // Lets customers scan this batch with their phone — read-only, never
    // deducts stock or records anything on the custody history.
    const showQrAction = (item: InventoryItem) => {
        const batch = item.batch;

        if (!batch) {
            return null;
        }

        return (
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setQrItem(item)}
                className="shrink-0 rounded-xl border-orange-200 px-2.5 py-1.5 text-xs font-semibold text-orange-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-orange-500/30 dark:text-orange-400 dark:hover:bg-orange-500/10 dark:hover:text-orange-300"
            >
                <QrCodeIcon className="size-3.5" />
                Show QR
            </Button>
        );
    };

    return (
        <>
            <InventoryView
                pageTitle="Inventory"
                pageSubtitle="Everything is tracked automatically — scanning a distributor's QR label moves the batch to your shelf. Expired stock is pulled on its own."
                heroTitle="Shelf & Stock"
                heroSubtitle={`${inventory.in_count} received · ${inventory.on_shelf} on shelf · ${inventory.out_count} expired`}
                stats={[
                    {
                        label: 'In',
                        sub: 'Received via scan',
                        value: inventory.in_count,
                        icon: ArrowDownToLine,
                        color: 'bg-orange-50',
                        iconColor: 'text-orange-500',
                    },
                    {
                        label: 'On Shelf',
                        sub: 'Ready to sell',
                        value: inventory.on_shelf,
                        icon: ShoppingBasket,
                        color: 'bg-yellow-100',
                        iconColor: 'text-yellow-600',
                    },
                    {
                        label: 'Out',
                        sub: 'Expired & pulled',
                        value: inventory.out_count,
                        icon: ArrowUpFromLine,
                        color: 'bg-orange-50',
                        iconColor: 'text-orange-500',
                    },
                ]}
                tabs={[
                    {
                        key: 'in',
                        label: 'In',
                        count: inventory.in_count,
                        items: inItems,
                        emptyTitle: 'Nothing received yet',
                        emptyDescription:
                            "Scan a distributor's or farm's QR label — the batch lands on your shelf automatically.",
                        subtitle,
                        dateLabel: (item) =>
                            item.moved_at
                                ? `Received ${formatDateTime(item.moved_at)}`
                                : 'Received',
                        itemAction: showQrAction,
                    },
                    {
                        key: 'on_shelf',
                        label: 'On Shelf',
                        count: inventory.on_shelf,
                        items: onShelfItems,
                        emptyTitle: 'Shelf is empty',
                        emptyDescription:
                            "Batches you've received show here while they're fresh and ready to sell.",
                        subtitle,
                        dateLabel: (item) => {
                            const batch = item.batch;

                            return batch?.expiry_date
                                ? `Expires ${formatDate(batch.expiry_date)}`
                                : 'On your shelf';
                        },
                        itemAction: showQrAction,
                    },
                    {
                        key: 'out',
                        label: 'Out',
                        count: inventory.out_count,
                        items: outItems,
                        emptyTitle: 'Nothing expired',
                        emptyDescription:
                            "Batches that pass their expiry date move here automatically — they're no longer on your shelf.",
                        subtitle,
                        dateLabel: (item) => {
                            const batch = item.batch;

                            return batch?.expiry_date
                                ? `Expired ${formatDate(batch.expiry_date)}`
                                : 'Expired';
                        },
                    },
                ]}
            />

            {/* Show QR — for customers to scan & verify (read-only). */}
            <Dialog
                open={qrItem !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setQrItem(null);
                    }
                }}
            >
                <DialogContent className="!max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Scan to Verify</DialogTitle>
                        <DialogDescription>
                            Show this to your customer — a quick phone scan
                            opens the batch's full journey. Scanning is
                            read-only and doesn't affect your stock.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-4 pt-1">
                        {qrItem?.batch?.trace_url ? (
                            <QrCode value={qrItem.batch.trace_url} size={220} />
                        ) : null}
                        {qrItem?.batch && (
                            <div className="text-center">
                                <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                    {qrItem.batch.reference_code}
                                </p>
                                <p className="mt-1 text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                    {qrItem.batch.egg_grade} ·{' '}
                                    {qrItem.batch.quantity_trays} trays ·{' '}
                                    {formatDate(qrItem.batch.laying_date)}
                                </p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

RetailInventory.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: '/retail/inventory',
        },
    ],
};