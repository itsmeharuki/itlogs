import { InventoryReportDocument } from '@/components/batch/inventory-report-document';
import logisticsRoutes from '@/routes/logistics';
import type { InventoryReport } from '@/types';

type Props = {
    report: InventoryReport;
};

/**
 * Printable distributor inventory report — rendered when the distributor
 * generates a report from the inventory page (print / save-as-PDF output).
 * Keeps the normal app layout on screen; printing is scoped to the report
 * sheet in CSS.
 */
export default function LogisticsInventoryReport({ report }: Props) {
    return (
        <InventoryReportDocument
            report={report}
            variant="distributor"
            backUrl={logisticsRoutes.inventory.url()}
        />
    );
}
