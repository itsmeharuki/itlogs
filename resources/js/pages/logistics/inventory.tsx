import {
    ArrowDownToLine,
    ArrowUpFromLine,
    Truck,
} from 'lucide-react';
import { GenerateReportModal } from '@/components/batch/generate-report-modal';
import {
    InventoryView
    
} from '@/components/batch/inventory-view';
import type {InventoryItem} from '@/components/batch/inventory-view';
import { ShowBatchQr } from '@/components/batch/show-batch-qr';
import { formatDateTime } from '@/lib/utils';
import logisticsRoutes from '@/routes/logistics';

type Props = {
    inventory: {
        in_count: number;
        on_hand: number;
        out_count: number;
    };
    inItems: InventoryItem[];
    onHandItems: InventoryItem[];
    outItems: InventoryItem[];
};

export default function LogisticsInventory({
    inventory,
    inItems,
    onHandItems,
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

    // Lets a retailer scan this batch to receive it into their stock — the
    // batch moves out of your stock only when they approve the transfer.
    const showQrAction = (item: InventoryItem) =>
        item.batch ? (
            <ShowBatchQr
                batch={item.batch}
                title="Scan to Receive"
                description="Show this to the retailer — they scan it with their itLogs scanner to receive the delivery. The batch only leaves your stock when they approve."
            />
        ) : null;

    return (
        <InventoryView
            toolbarAction={
                <GenerateReportModal
                    href={(query) => logisticsRoutes.inventory.report.url({ query })}
                    triggerClassName="md:hidden"
                />
            }
            pageTitle="Inventory"
            pageSubtitle="Every batch is tracked automatically — picked up from farms when you scan, delivered to retailers when they scan your label. No manual counting."
            heroTitle="In & Out Stock"
            heroSubtitle={`${inventory.in_count} received · ${inventory.on_hand} on hand · ${inventory.out_count} delivered`}
            searchPlaceholder="Search reference, farm..."
            stats={[
                {
                    label: 'In',
                    sub: 'Picked up from farm',
                    value: inventory.in_count,
                    icon: ArrowDownToLine,
                    color: 'bg-orange-50',
                    iconColor: 'text-orange-500',
                },
                {
                    label: 'On Hand',
                    sub: 'In your custody',
                    value: inventory.on_hand,
                    icon: Truck,
                    color: 'bg-yellow-100',
                    iconColor: 'text-yellow-600',
                },
                {
                    label: 'Out',
                    sub: 'Delivered to retailer',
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
                        "Scan a farm's QR label to take custody of a batch — it lands here automatically.",
                    subtitle,                        dateLabel: (item) =>
                            item.moved_at
                                ? `Received ${formatDateTime(item.moved_at)}`
                                : 'Received',
                    },
                {
                    key: 'on_hand',
                    label: 'On Hand',
                    count: inventory.on_hand,
                    items: onHandItems,
                    emptyTitle: 'Nothing on hand',
                    emptyDescription:
                        "Batches you picked up from farms show here until a retailer scans your label.",
                    subtitle,
                    dateLabel: (item) =>
                        item.moved_at
                            ? `In custody since ${formatDateTime(item.moved_at)}`
                            : 'In your custody',
                    itemAction: showQrAction,
                },
                {
                    key: 'out',
                    label: 'Out',
                    count: inventory.out_count,
                    items: outItems,
                    emptyTitle: 'Nothing delivered yet',
                    emptyDescription:
                        "When a retailer scans your label, the batch moves out of your stock and shows here automatically.",
                    subtitle: (item) => {
                        const batch = item.batch;

                        return [
                            item.counterparty
                                ? `To ${item.counterparty}`
                                : null,
                            batch?.egg_grade,
                            batch
                                ? `${batch.quantity_trays} trays`
                                : null,
                        ]
                            .filter(Boolean)
                            .join(' · ');
                    },
                    dateLabel: (item) =>
                        item.moved_at
                            ? `Delivered ${formatDateTime(item.moved_at)}`
                            : 'Delivered',
                },
            ]}
        />
    );
}

LogisticsInventory.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: '/logistics/inventory',
        },
    ],
};