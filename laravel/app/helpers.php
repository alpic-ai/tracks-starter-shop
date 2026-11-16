<?php

if (! function_exists('money')) {
    function money(int $cents): string
    {
        return '€'.number_format($cents / 100, 2);
    }
}

if (! function_exists('cents')) {
    function cents(float|int|string $euros): int
    {
        return (int) round((float) $euros * 100);
    }
}
