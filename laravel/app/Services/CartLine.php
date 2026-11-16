<?php

namespace App\Services;

use App\Models\Product;

final readonly class CartLine
{
    public function __construct(
        public Product $product,
        public int $quantity,
    ) {}

    public function total(): int
    {
        return $this->product->price * $this->quantity;
    }
}
