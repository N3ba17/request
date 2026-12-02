<?php

namespace App\Concerns;

use App\Models\MasterItem;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;
use Illuminate\Validation\Validator;

trait MasterItemValidationRules
{
    /**
     * Get the validation rules used to validate master catalog items.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function masterItemRules(?int $masterItemId = null): array
    {
        return [
            'code' => $this->masterItemCodeRules($masterItemId),
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', Rule::in(array_keys(MasterItem::CATEGORIES))],
            'description' => ['nullable', 'string', 'max:5000'],
            'base_uom' => ['required', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
            'uoms' => ['required', 'array', 'min:1'],
            'uoms.*.uom' => ['required', 'string', 'max:50'],
            'uoms.*.conversion_factor_to_base' => ['required', 'numeric', 'gt:0', 'max:9999999999'],
            'uoms.*.unit_price' => ['nullable', 'numeric', 'min:0', 'max:9999999999'],
            'uoms.*.is_default' => ['sometimes', 'boolean'],
            'default_specifications' => ['sometimes', 'array'],
            'default_specifications.*.key' => ['required', 'string', 'max:100'],
            'default_specifications.*.value' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * Get the validation rules used to validate the item code.
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function masterItemCodeRules(?int $masterItemId = null): array
    {
        return [
            'required',
            'string',
            'max:100',
            $masterItemId === null
                ? Rule::unique(MasterItem::class, 'code')
                : Rule::unique(MasterItem::class, 'code')->ignore($masterItemId),
        ];
    }

    /**
     * Cross-field validation for units of measurement and specifications.
     *
     * @return array<int, callable(Validator): void>
     */
    protected function masterItemAfter(): array
    {
        return [
            function (Validator $validator): void {
                $this->validateUniqueMasterItemUoms($validator);
                $this->validateDefaultMasterItemUom($validator);
                $this->validateUniqueMasterItemSpecKeys($validator);
            },
        ];
    }

    /**
     * Reject duplicate units of measurement on the same item.
     */
    private function validateUniqueMasterItemUoms(Validator $validator): void
    {
        $uoms = $this->input('uoms');

        if (! is_array($uoms)) {
            return;
        }

        $seen = [];

        foreach ($uoms as $index => $uom) {
            $name = strtolower(trim((string) ($uom['uom'] ?? '')));

            if ($name === '') {
                continue;
            }

            if (isset($seen[$name])) {
                $validator->errors()->add(
                    "uoms.{$index}.uom",
                    __('Duplicate units of measurement are not allowed on the same item.'),
                );

                return;
            }

            $seen[$name] = true;
        }
    }

    /**
     * Require exactly one unit of measurement to be flagged as the default.
     */
    private function validateDefaultMasterItemUom(Validator $validator): void
    {
        $uoms = $this->input('uoms');

        if (! is_array($uoms)) {
            return;
        }

        $defaults = 0;

        foreach ($uoms as $uom) {
            if (filter_var($uom['is_default'] ?? false, FILTER_VALIDATE_BOOL)) {
                $defaults++;
            }
        }

        if ($defaults !== 1) {
            $validator->errors()->add(
                'uoms',
                __('Exactly one unit of measurement must be set as the default.'),
            );
        }
    }

    /**
     * Reject duplicate specification keys on the same item.
     */
    private function validateUniqueMasterItemSpecKeys(Validator $validator): void
    {
        $specifications = $this->input('default_specifications');

        if (! is_array($specifications)) {
            return;
        }

        $seen = [];

        foreach ($specifications as $index => $specification) {
            $key = strtolower(trim((string) ($specification['key'] ?? '')));

            if ($key === '') {
                continue;
            }

            if (isset($seen[$key])) {
                $validator->errors()->add(
                    "default_specifications.{$index}.key",
                    __('Duplicate specification names are not allowed.'),
                );

                return;
            }

            $seen[$key] = true;
        }
    }
}
