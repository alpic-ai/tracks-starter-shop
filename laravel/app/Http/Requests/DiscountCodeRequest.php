<?php

namespace App\Http\Requests;

use App\Models\DiscountCode;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DiscountCodeRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(['code' => strtoupper(trim($this->string('code')->toString()))]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $discountCode = $this->route('discountCode');

        return [
            'code' => ['required', 'alpha_dash', 'max:32', Rule::unique('discount_codes')->ignore($discountCode instanceof DiscountCode ? $discountCode : null)],
            'kind' => ['required', Rule::in(['percent', 'amount'])],
            'value' => ['required', 'decimal:0,2', 'gt:0', Rule::when($this->input('kind') === 'percent', ['integer', 'max:100'])],
            'minimum_subtotal' => ['required', 'decimal:0,2', 'min:0'],
        ];
    }

    /**
     * @return array{code: string, percent_off: int|null, amount_off: int|null, minimum_subtotal: int, active: bool}
     */
    public function discountCodeAttributes(): array
    {
        $percent = $this->input('kind') === 'percent';

        return [
            'code' => $this->string('code')->toString(),
            'percent_off' => $percent ? $this->integer('value') : null,
            'amount_off' => $percent ? null : cents($this->string('value')->toString()),
            'minimum_subtotal' => cents($this->string('minimum_subtotal')->toString()),
            'active' => $this->boolean('active'),
        ];
    }
}
