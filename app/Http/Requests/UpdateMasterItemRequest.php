<?php

namespace App\Http\Requests;

use App\Concerns\MasterItemValidationRules;
use App\Models\MasterItem;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Validator;

class UpdateMasterItemRequest extends FormRequest
{
    use MasterItemValidationRules;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => Str::upper(trim((string) $this->input('code'))),
            'name' => trim((string) $this->input('name')),
            'base_uom' => trim((string) $this->input('base_uom')),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var MasterItem|null $masterItem */
        $masterItem = $this->route('master_item');

        return $this->masterItemRules($masterItem?->id);
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return $this->masterItemAfter();
    }
}
