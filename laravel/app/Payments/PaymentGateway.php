<?php

namespace App\Payments;

interface PaymentGateway
{
    /**
     * @throws PaymentFailed
     */
    public function charge(Card $card, int $amount): void;
}
