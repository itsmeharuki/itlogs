import { InventoryReportDocument } from '@/components/batch/inventory-report-document';
import farmRoutes from '@/routes/farm';
import type { InventoryReport } from '@/types';

type Props = {
    report: InventoryReport;
};

/**
 * Printable farm inventory report — rendered when the farm generates a
 * report from the inventory page (print / save-as-PDF output). Keeps the
 * normal app layout on screen; printing is scoped to the report sheet in
 * CSS.
 */
export default function FarmInventoryReport({ report }: Props) {
    return (
        <InventoryReportDocument
            report={report}
            variant="farm"
            backUrl={farmRoutes.inventory.url()}
        />
    );
}
