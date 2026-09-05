import {
    ArrowDownToLine,
    ArrowUpFromLine,
    ShoppingBasket,
} from 'lucide-react';
import {
    InventoryView,
    type InventoryItem,
} from '@/components/batch/inventory-view';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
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
    const showQrAction = (item: InventoryItem) =>
        item.batch ? (
            <ShowBatchQr
                batch={item.batch}
                title="Scan to Verify"
                description="Show this to your customer — a quick phone scan opens the batch's full journey. Scanning is read-only and doesn't affect your stock."
            />
        ) : null;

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