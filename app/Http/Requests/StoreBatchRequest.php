<?php

namespace App\Http\Requests;

use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class StoreBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_FARM;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'mint_request_id' => ['sometimes', 'required', 'uuid'],
            'laying_date' => ['required', 'date', 'before_or_equal:today'],
            'laying_time_batch' => ['required', 'date_format:H:i'],
            'shelf_life_days' => ['sometimes', 'integer', 'min:1', 'max:60'],
            'quantity_trays' => ['required', 'integer', 'min:1', 'max:10000'],
            'egg_grade' => ['required', 'string', 'in:'.implode(',', EggBatch::GRADES)],
            'shell_quality' => ['required', 'string', 'in:'.implode(',', EggBatch::SHELL_QUALITIES)],
            'flock_id' => ['required', 'string', 'max:50'],
            'coop_number' => ['required', 'string', 'max:30'],
            'hen_age_weeks' => ['required', 'integer', 'min:1', 'max:200'],
            'health_cert_no' => ['required', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'laying_date.before_or_equal' => 'The laying date cannot be in the future.',
        ];
    }
}
