<?php

namespace App\Payments;

final readonly class Card
{
    public function __construct(
        public string $number,
        public string $expiry,
        public string $cvc,
    ) {}
}
