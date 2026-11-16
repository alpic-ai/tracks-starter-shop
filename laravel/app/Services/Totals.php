<?php

namespace App\Services;

use App\Models\DiscountCode;

final readonly class Totals
{
    public const SHIPPING = 490;

    public const FREE_SHIPPING_FROM = 5000;

    public function __construct(
        public int $subtotal,
        public int $discount,
        public int $shipping,
        public int $total,
        public ?string $discountCode,
    ) {}

    public static function for(int $subtotal, ?DiscountCode $discountCode): self
    {
        $discount = $discountCode?->discountOn($subtotal) ?? 0;
        $discounted = $subtotal - $discount;
        $shipping = $discounted >= self::FREE_SHIPPING_FROM ? 0 : self::SHIPPING;

        return new self($subtotal, $discount, $shipping, $discounted + $shipping, $discountCode?->code);
    }
}
