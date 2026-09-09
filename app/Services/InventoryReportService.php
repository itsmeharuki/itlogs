<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse as SymfonyStreamedResponse;

/**
 * Builds reportable inventory summaries for farms and distributors over a
 * chosen period. Reuses the same custody-log / holdings mapping as
 * InventoryService (single source of truth), filtered to a date range.
 */
class InventoryReportService
{
    public function __construct(private readonly InventoryService $inventory) {}

    /**
     * Resolve the period for any role into a concrete date range.
     *
     * @param  array<string, mixed>  $filters
     * @return array{from: Carbon, to: Carbon, label: string, period: string}
     */
    public function resolvePeriod(array $filters): array
    {
        $period = (string) $filters['period'];

        if ($period === 'custom') {
            $from = Carbon::parse((string) ($filters['date_from'] ?? ''))->startOfDay();
            $to = Carbon::parse((string) ($filters['date_to'] ?? ''))->endOfDay();

            $label = $from->isSameDay($to)
                ? $from->translatedFormat('F j, Y')
                : $from->translatedFormat('M j, Y').' – '.$to->translatedFormat('M j, Y');

            return ['from' => $from, 'to' => $to, 'label' => $label, 'period' => $period];
        }

        if ($period === 'weekly') {
            $reference = isset($filters['date']) && $filters['date'] !== ''
                ? Carbon::parse((string) $filters['date'])
                : Carbon::now();
            $from = $reference->copy()->startOfWeek()->startOfDay();
            $to = $reference->copy()->endOfWeek()->endOfDay();

            $label = 'Week of '.$from->translatedFormat('M j, Y').' – '.$to->translatedFormat('M j, Y');

            return ['from' => $from, 'to' => $to, 'label' => $label, 'period' => $period];
        }

        // Daily: any movement logged on the picked day (report day) counts.
        $day = isset($filters['date']) && $filters['date'] !== ''
            ? Carbon::parse((string) $filters['date'])
            : Carbon::now();

        return [
            'from' => $day->copy()->startOfDay(),
            'to' => $day->copy()->endOfDay(),
            'label' => $day->translatedFormat('l, F j, Y'),
            'period' => 'daily',
        ];
    }

    /**
     * Full report payload for the authenticated farm: minted (in), on-hand
     * stock and distributor pickups (out), each filtered to the period.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function farmReport(User $user, array $filters): array
    {
        $range = $this->resolvePeriod($filters);

        $inItems = $this->filterByPeriod(
            $this->inventory->farmIncomingItems($user),
            $range,
        );
        $onHandItems = $this->inventory->farmOnHand($user);
        $outItems = $this->filterByPeriod(
            $this->inventory->outgoingItems($user),
            $range,
        );

        return $this->payload($user, $range, $inItems, $onHandItems, $outItems);
    }

    /**
     * Full report payload for the authenticated distributor: pickups (in),
     * custody stock and retailer deliveries (out), filtered to the period.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function distributorReport(User $user, array $filters): array
    {
        $range = $this->resolvePeriod($filters);

        $inItems = $this->filterByPeriod(
            $this->inventory->incomingItems($user),
            $range,
        );
        $onHandItems = $this->inventory->distributorOnHand($user);
        $outItems = $this->filterByPeriod(
            $this->inventory->outgoingItems($user),
            $range,
        );

        return $this->payload($user, $range, $inItems, $onHandItems, $outItems);
    }

    /**
     * Render the report as a CSV download (spreadsheet-friendly).
     *
     * @param  array<string, mixed>  $report
     */
    public function toCsv(array $report): string
    {
        $rows = [
            ['itLogs Inventory Report'],
            [$report['owner_label']],
            ['Period', $report['period']['label']],
            ['Generated', Carbon::now()->translatedFormat('F j, Y, g:i A')],
            [],
        ];

        $sections = [
            ['IN — Batches received', $report['in_items']],
            ['ON HAND — Stock in custody', $report['on_hand_items']],
            ['OUT — Batches shipped out', $report['out_items']],
        ];

        foreach ($sections as [$heading, $items]) {
            $rows[] = [$heading];
            $rows[] = ['Reference', 'Grade', 'Quantity (trays)', 'Counterparty', 'Date'];

            /** @var array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int} $item */
            foreach ($items as $item) {
                $rows[] = [
                    $item['batch']['reference_code'] ?? 'Unknown batch',
                    $item['batch']['egg_grade'] ?? '',
                    $item['quantity_trays'],
                    $item['counterparty'] ?? '',
                    $item['moved_at'] !== null ? Carbon::parse($item['moved_at'])->translatedFormat('M j, Y, g:i A') : '',
                ];
            }

            $rows[] = ['Total trays', $this->totalTrays($items)];
            $rows[] = [];
        }

        $out = fopen('php://temp', 'r+');

        if ($out === false) {
            return '';
        }

        foreach ($rows as $row) {
            fputcsv($out, $row);
        }

        rewind($out);
        $csv = (string) stream_get_contents($out);
        fclose($out);

        return $csv;
    }

    /**
     * Send the report back in the requested format: `print` renders a
     * printable document page (user prints / saves as PDF from there), `csv`
     * streams a spreadsheet download. Plain GET links (e.g. a form) also
     * default to print.
     *
     * @param  array<string, mixed>  $report
     */
    public function respond(Request $request, array $report, string $filePrefix, User $user): Response|SymfonyStreamedResponse
    {
        if ($request->input('format') === 'csv') {
            $filename = $filePrefix.'-'.$report['period']['from'].'-to-'.$report['period']['to'].'.csv';

            return response()->streamDownload(
                function () use ($report): void {
                    echo $this->toCsv($report);
                },
                $filename,
                ['Content-Type' => 'text/csv; charset=UTF-8'],
            );
        }

        $page = $user->role === User::ROLE_FARM ? 'farm/inventory-report' : 'logistics/inventory-report';

        return Inertia::render($page, ['report' => $report]);
    }

    /**
     * Sum of trays across items — used for section totals and the hero line.
     *
     * @param  array<int, array{quantity_trays: int}>  $items
     */
    public function totalTrays(array $items): int
    {
        $total = 0;

        foreach ($items as $item) {
            $total += (int) $item['quantity_trays'];
        }

        return $total;
    }

    /**
     * @param  array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>  $items
     * @param  array{from: Carbon, to: Carbon}  $range
     * @return array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>
     */
    private function filterByPeriod(array $items, array $range): array
    {
        return array_values(array_filter(
            $items,
            fn (array $item): bool => $item['moved_at'] !== null
                && Carbon::parse($item['moved_at'])->between($range['from'], $range['to']),
        ));
    }

    /**
     * On-hand rows are a snapshot of current stock (their "moved_at" is the
     * last-in date, not a movement within the report period), so they are
     * included as-is under a "as of report time" heading.
     */

    /**
     * Assemble the payload shared by both roles (identical shape).
     *
     * @param  array{from: Carbon, to: Carbon, label: string, period: string}  $range
     * @param  array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>  $inItems
     * @param  array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>  $onHandItems
     * @param  array<int, array{batch: array<string, mixed>|null, moved_at: string|null, counterparty: string|null, quantity_trays: int}>  $outItems
     * @return array<string, mixed>
     */
    private function payload(User $user, array $range, array $inItems, array $onHandItems, array $outItems): array
    {
        $roleLabel = $user->role === User::ROLE_FARM ? 'Farm' : 'Distributor';

        return [
            'generated_at' => Carbon::now()->toIso8601String(),
            'period' => [
                'key' => $range['period'],
                'label' => $range['label'],
                'from' => $range['from']->toDateString(),
                'to' => $range['to']->toDateString(),
            ],
            'owner' => ['id' => $user->id, 'name' => $user->name],
            'owner_label' => $roleLabel.' · '.$user->name.($user->business_name ? ' — '.$user->business_name : ''),
            'in_items' => $inItems,
            'on_hand_items' => $onHandItems,
            'out_items' => $outItems,
            'summary' => [
                'in_count' => count($inItems),
                'in_trays' => $this->totalTrays($inItems),
                'on_hand_count' => count($onHandItems),
                'on_hand_trays' => $this->totalTrays($onHandItems),
                'out_count' => count($outItems),
                'out_trays' => $this->totalTrays($outItems),
                'net_trays' => $this->totalTrays($inItems) - $this->totalTrays($outItems),
            ],
        ];
    }
}
