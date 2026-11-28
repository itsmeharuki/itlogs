<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TransferCustodyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return in_array($this->user()?->role, [User::ROLE_LOGISTICS, User::ROLE_RETAIL], true);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            ...self::stockRules(),
            'decision' => ['required', Rule::in(['accept', 'reject'])],
            'temperature_celsius' => ['required', 'numeric', 'min:-10', 'max:45'],
            'humidity_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'breakage_count' => ['required', 'integer', 'min:0', 'max:1000'],
            'vehicle_plate_no' => ['nullable', 'string', 'max:20'],
            'rejection_reason' => ['required_if:decision,reject', 'nullable', 'string', 'max:1000'],
        ];
    }

    /** @return array<string, array<int, string>> */
    public static function stockRules(): array
    {
        return [
            'quantity_trays' => ['sometimes', 'required', 'integer', 'min:1', 'max:10000'],
            'source_user_id' => ['sometimes', 'required', 'integer', 'min:1'],
        ];
    }
}
