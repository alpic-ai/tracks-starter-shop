<?php

namespace App\Payments;

use RuntimeException;

class PaymentFailed extends RuntimeException
{
    public static function declined(): self
    {
        return new self('Your card was declined.');
    }

    public static function invalidDetails(): self
    {
        return new self('Check your card details.');
    }
}
