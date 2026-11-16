<?php

namespace App\Http\Requests;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $product = $this->route('product');

        return [
            'category_id' => ['required', Rule::exists('categories', 'id')],
            'slug' => ['required', 'alpha_dash', 'max:100', Rule::unique('products')->ignore($product instanceof Product ? $product : null)],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'emoji' => ['required', 'string', 'max:16'],
            'price' => ['required', 'decimal:0,2', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function productAttributes(): array
    {
        return [
            ...$this->safe()->except('price'),
            'price' => cents($this->string('price')->toString()),
            'active' => $this->boolean('active'),
        ];
    }
}
