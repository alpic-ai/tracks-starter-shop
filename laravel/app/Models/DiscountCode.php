<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $code
 * @property int|null $percent_off
 * @property int|null $amount_off
 * @property int $minimum_subtotal
 * @property bool $active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['code', 'percent_off', 'amount_off', 'minimum_subtotal', 'active'])]
class DiscountCode extends Model
{
    protected function casts(): array
    {
        return [
            'percent_off' => 'integer',
            'amount_off' => 'integer',
            'minimum_subtotal' => 'integer',
            'active' => 'boolean',
        ];
    }

    public static function findByCode(string $code): ?self
    {
        return self::query()->where('code', strtoupper(trim($code)))->first();
    }

    /**
     * @return Attribute<string, string>
     */
    protected function code(): Attribute
    {
        return Attribute::make(set: fn (string $value) => strtoupper(trim($value)));
    }

    public function refusalFor(int $subtotal): ?string
    {
        return match (true) {
            ! $this->active => "{$this->code} is no longer active.",
            $subtotal < $this->minimum_subtotal => "{$this->code} needs a subtotal of ".money($this->minimum_subtotal).' or more.',
            default => null,
        };
    }

    public function discountOn(int $subtotal): int
    {
        if ($this->percent_off !== null) {
            return intdiv($subtotal * $this->percent_off, 100);
        }

        return min($this->amount_off ?? 0, $subtotal);
    }

    public function describe(): string
    {
        return $this->percent_off !== null
            ? "{$this->percent_off}% off"
            : money($this->amount_off ?? 0).' off';
    }
}
