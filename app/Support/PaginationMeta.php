<?php

namespace App\Support;

use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Normalized pagination payload shared with the frontend (matches the
 * END-TO-END PAGINATION STANDARD in the backend rules).
 */
final class PaginationMeta
{
    /**
     * @param  LengthAwarePaginator<int, mixed>  $paginator
     * @return array{
     *     current_page: int,
     *     last_page: int,
     *     per_page: int,
     *     total: int,
     *     from: int|null,
     *     to: int|null,
     *     links: array<int, array{url: string|null, label: string, active: bool}>
     * }
     */
    public static function from(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
            'links' => $paginator->linkCollection()->toArray(),
        ];
    }
}
