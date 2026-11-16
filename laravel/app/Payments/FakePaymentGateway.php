<?php

namespace App\Payments;

use Carbon\CarbonImmutable;

class FakePaymentGateway implements PaymentGateway
{
    private const DECLINED_NUMBER = '4000000000000002';

    public function charge(Card $card, int $amount): void
    {
        $number = str_replace(' ', '', $card->number);

        if (! $this->passesLuhn($number) || $this->hasExpired($card->expiry)) {
            throw PaymentFailed::invalidDetails();
        }

        if ($number === self::DECLINED_NUMBER) {
            throw PaymentFailed::declined();
        }
    }

    private function passesLuhn(string $number): bool
    {
        if (! preg_match('/^\d{12,19}$/', $number)) {
            return false;
        }

        $sum = 0;

        foreach (array_reverse(str_split($number)) as $position => $digit) {
            $value = (int) $digit * ($position % 2 === 1 ? 2 : 1);
            $sum += $value > 9 ? $value - 9 : $value;
        }

        return $sum % 10 === 0;
    }

    private function hasExpired(string $expiry): bool
    {
        if (! preg_match('/^(0[1-9]|1[0-2])\/(\d{2})$/', $expiry, $matches)) {
            return true;
        }

        $endOfMonth = CarbonImmutable::create(2000 + (int) $matches[2], (int) $matches[1])?->endOfMonth();

        return $endOfMonth === null || $endOfMonth->isPast();
    }
}
