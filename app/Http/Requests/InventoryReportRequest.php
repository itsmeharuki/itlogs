<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class InventoryReportRequest extends FormRequest
{
    public const PERIOD_DAILY = 'daily';

    public const PERIOD_WEEKLY = 'weekly';

    public const PERIOD_CUSTOM = 'custom';

    public const FORMAT_PRINT = 'print';

    public const FORMAT_CSV = 'csv';

    /**
     * Only farms and distributors hold custody inventory worth reporting on.
     */
    public function authorize(): bool
    {
        return in_array($this->user()?->role, [User::ROLE_FARM, User::ROLE_LOGISTICS], true);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'period' => ['required', Rule::in([self::PERIOD_DAILY, self::PERIOD_WEEKLY, self::PERIOD_CUSTOM])],
            'date' => ['nullable', 'date', 'date_format:Y-m-d'],
            'date_from' => ['nullable', 'date', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'format' => ['nullable', Rule::in([self::FORMAT_PRINT, self::FORMAT_CSV])],
        ];
    }

    /**
     * Custom periods must spell out a complete range; daily and weekly fall
     * back to today inside the report service when no date is given.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $data = (array) $validator->getData();
            $period = is_string($data['period'] ?? null) ? (string) $data['period'] : '';

            if ($period !== self::PERIOD_CUSTOM) {
                return;
            }

            $from = is_string($data['date_from'] ?? null) ? (string) $data['date_from'] : '';
            $to = is_string($data['date_to'] ?? null) ? (string) $data['date_to'] : '';

            if ($from === '' || $to === '') {
                $validator->errors()->add('date_range', 'Custom reports need both a start and an end date.');
            }
        });
    }
}
