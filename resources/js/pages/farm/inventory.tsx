import {
    ArrowDownToLine,
    ArrowUpFromLine,
    Package,
} from 'lucide-react';
import { GenerateReportModal } from '@/components/batch/generate-report-modal';
import {
    InventoryView
    
} from '@/components/batch/inventory-view';
import type {InventoryItem} from '@/components/batch/inventory-view';
import { formatDateTime } from '@/lib/utils';
import farmRoutes from '@/routes/farm';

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

export default function FarmInventory({
    inventory,
    inItems,
    onHandItems,
    outItems,
}: Props) {
    const subtitle = (item: InventoryItem): string =>
        [
            item.batch?.egg_grade,
            `${item.quantity_trays} trays`,
        ]
            .filter(Boolean)
            .join(' · ');

    return (
        <InventoryView
            toolbarAction={
                <GenerateReportModal
                    href={(query) => farmRoutes.inventory.report.url({ query })}
                    triggerClassName="md:hidden"
                />
            }
            pageTitle="Inventory"
            pageSubtitle="Tracked automatically — In counts every batch you mint, On Hand shows trays still on the farm, and Out shows everything picked up by a distributor. No manual counting."
            heroTitle="Farm Stock"
            heroSubtitle={`${inventory.in_count} minted · ${inventory.on_hand} on hand · ${inventory.out_count} shipped out`}
            searchPlaceholder="Search reference, grade..."
            stats={[
                {
                    label: 'In',
                    sub: 'Batches minted',
                    value: inventory.in_count,
                    icon: ArrowDownToLine,
                    color: 'bg-orange-50',
                    iconColor: 'text-orange-500',
                },
                {
                    label: 'On Hand',
                    sub: 'Trays on your farm',
                    value: inventory.on_hand,
                    icon: Package,
                    color: 'bg-yellow-100',
                    iconColor: 'text-yellow-600',
                },
                {
                    label: 'Out',
                    sub: 'Picked up by distributor',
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
                    emptyTitle: 'Nothing minted yet',
                    emptyDescription:
                        'Every batch you mint lands here automatically with its mint date and tray count.',
                    subtitle,
                    dateLabel: (item) =>
                        item.moved_at
                            ? `Minted ${formatDateTime(item.moved_at)}`
                            : 'Minted',
                },
                {
                    key: 'on_hand',
                    label: 'On Hand',
                    count: inventory.on_hand,
                    items: onHandItems,
                    emptyTitle: 'Nothing on hand',
                    emptyDescription:
                        'Trays stay in your inventory when you mint a batch — they move out automatically when a distributor scans your label.',
                    subtitle,
                    dateLabel: (item) =>
                        item.moved_at
                            ? `Minted ${formatDateTime(item.moved_at)}`
                            : 'Minted',
                },
                {
                    key: 'out',
                    label: 'Out',
                    count: inventory.out_count,
                    items: outItems,
                    emptyTitle: 'Nothing shipped yet',
                    emptyDescription:
                        'When a distributor scans your label, the batch moves out of your stock and shows here automatically.',
                    subtitle: (item) =>
                        [
                            item.counterparty
                                ? `To ${item.counterparty}`
                                : null,
                            item.batch?.egg_grade,
                            `${item.quantity_trays} trays`,
                        ]
                            .filter(Boolean)
                            .join(' · '),
                    dateLabel: (item) =>
                        item.moved_at
                            ? `Picked up ${formatDateTime(item.moved_at)}`
                            : 'Picked up',
                },
            ]}
        />
    );
}

FarmInventory.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: '/farm/inventory',
        },
    ],
};
