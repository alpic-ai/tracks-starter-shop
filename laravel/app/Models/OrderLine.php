<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\WithoutTimestamps;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $order_id
 * @property int $product_id
 * @property string $name
 * @property int $unit_price
 * @property int $quantity
 */
#[Fillable(['product_id', 'name', 'unit_price', 'quantity'])]
#[WithoutTimestamps]
class OrderLine extends Model
{
    protected function casts(): array
    {
        return [
            'unit_price' => 'integer',
            'quantity' => 'integer',
        ];
    }

    public function total(): int
    {
        return $this->unit_price * $this->quantity;
    }
}
