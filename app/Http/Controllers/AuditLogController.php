<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use App\Support\PaginationMeta;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    /**
     * Read-only audit trail scoped to the principal's farm.
     *
     * Only records whose farm_id is the authenticated farm owner are visible.
     * There is no write route: audit entries are immutable through the app.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        abort_unless($user->role === User::ROLE_FARM, 403);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'action' => ['nullable', 'string', 'max:80'],
            'result' => ['nullable', Rule::in([AuditLog::RESULT_SUCCESS, AuditLog::RESULT_FAILURE])],
            'date_from' => ['nullable', 'date', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date', 'date_format:Y-m-d', 'after_or_equal:date_from'],
        ]);

        $logs = AuditLog::query()
            ->with('actor:id,name,role')
            ->where('farm_id', $user->id)
            ->when($filters['search'] ?? null, function (Builder $query, string $term): void {
                $query->where(function (Builder $q) use ($term): void {
                    $q->where('subject_id', 'like', "%{$term}%")
                        ->orWhere('action', 'like', "%{$term}%");
                });
            })
            ->when($filters['action'] ?? null, fn (Builder $q, string $action) => $q->where('action', $action))
            ->when($filters['result'] ?? null, fn (Builder $q, string $result) => $q->where('result', $result))
            ->when($filters['date_from'] ?? null, fn (Builder $q, string $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, string $date) => $q->whereDate('created_at', '<=', $date))
            ->latest('created_at')
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('audit/index', [
            'logs' => $logs->through(fn (AuditLog $log): array => [
                'id' => $log->id,
                'action' => $log->action,
                'result' => $log->result,
                'actor' => $log->actor?->only(['id', 'name', 'role']),
                'subject_type' => $log->subject_type,
                'subject_id' => $log->subject_id,
                'old_values' => $log->old_values,
                'new_values' => $log->new_values,
                'ip_address' => $log->ip_address,
                'created_at' => $log->created_at?->toIso8601String(),
            ])->items(),
            'pagination' => PaginationMeta::from($logs),
            'filters' => $filters,
            'actions' => AuditLog::query()
                ->where('farm_id', $user->id)
                ->distinct()
                ->orderBy('action')
                ->pluck('action')
                ->all(),
        ]);
    }
}
