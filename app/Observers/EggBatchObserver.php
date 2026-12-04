<?php

namespace App\Observers;

use App\Models\AuditLog;
use App\Models\EggBatch;
use App\Services\Audit\AuditLogger;
use Illuminate\Support\Arr;

/**
 * Audits farm record changes (create/update/delete) with old and new
 * non-sensitive values. Custody events stay in their own trail.
 */
class EggBatchObserver
{
    /**
     * Columns captured for audit purposes.
     *
     * @var array<int, string>
     */
    private const AUDITED = [
        'status',
        'quantity_trays',
        'total_egg_count',
        'egg_grade',
        'shell_quality',
        'flock_id',
        'coop_number',
        'hen_age_weeks',
        'health_cert_no',
        'laying_date',
        'expiry_date',
        'shelf_life_days',
        'current_owner_id',
        'besu_tx_hash',
    ];

    public function __construct(private readonly AuditLogger $audit) {}

    public function created(EggBatch $batch): void
    {
        $this->audit->record(
            action: AuditLog::ACTION_BATCH_CREATED,
            actor: auth()->user(),
            farmId: $batch->farm_id,
            subjectType: 'egg_batch',
            subjectId: $batch->id,
            newValues: Arr::only($batch->getAttributes(), self::AUDITED),
        );
    }

    public function updated(EggBatch $batch): void
    {
        $changed = array_keys($batch->getChanges());
        $audited = array_values(array_intersect($changed, self::AUDITED));

        if ($audited === []) {
            return;
        }

        $this->audit->record(
            action: AuditLog::ACTION_BATCH_UPDATED,
            actor: auth()->user(),
            farmId: $batch->farm_id,
            subjectType: 'egg_batch',
            subjectId: $batch->id,
            oldValues: Arr::only($batch->getOriginal(), $audited),
            newValues: Arr::only($batch->getAttributes(), $audited),
        );
    }

    public function deleted(EggBatch $batch): void
    {
        $this->audit->record(
            action: AuditLog::ACTION_BATCH_DELETED,
            actor: auth()->user(),
            farmId: $batch->farm_id,
            subjectType: 'egg_batch',
            subjectId: $batch->id,
            oldValues: Arr::only($batch->getOriginal(), self::AUDITED),
        );
    }
}
