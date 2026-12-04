<?php

namespace App\Http\Requests;

use App\Models\EggBatch;
use App\Models\InventoryAdjustment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInventoryAdjustmentRequest extends FormRequest
{
    /**
     * The actor is authorization-checked in the service; the payload shape is
     * validated here.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, ValidationRule|string>>
     */
    public function rules(): array
    {
        return [
            'egg_batch_id' => ['required', 'uuid', Rule::exists(EggBatch::class, 'id')->withoutTrashed()],
            'quantity_delta' => ['required', 'integer', 'not_in:0', 'between:-100000,100000'],
            'reason' => ['required', 'string', Rule::in(InventoryAdjustment::reasons())],
            'notes' => ['nullable', 'string', 'max:1000', 'required_if:reason,other'],
            'idempotency_key' => ['nullable', 'string', 'max:64'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'quantity_delta.not_in' => 'A quantity adjustment cannot be zero.',
            'notes.required_if' => 'Explain the reason for an "Other" adjustment.',
        ];
    }
}
