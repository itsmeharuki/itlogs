<?php

namespace App\Http\Controllers;

use App\Models\EggBatch;
use Illuminate\Http\JsonResponse;

class BatchApiController extends Controller
{
    public function show(EggBatch $batch): JsonResponse
    {
        $batch->load('farm:id,name');

        return response()->json([
            'id' => $batch->id,
            'reference_code' => $batch->reference_code,
            'egg_grade' => $batch->egg_grade,
            'quantity_trays' => $batch->quantity_trays,
            'laying_date' => $batch->laying_date->toDateString(),
            'status' => $batch->status,
            'farm' => $batch->farm ? ['name' => $batch->farm->name] : null,
        ]);
    }
}
