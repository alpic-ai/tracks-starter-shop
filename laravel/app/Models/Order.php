<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Services\Outbox;
use App\Services\Totals;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\RouteKey;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use LogicException;

/**
 * @property int $id
 * @property string $number
 * @property string $email
 * @property string $name
 * @property string $address_line
 * @property string $city
 * @property string $postal_code
 * @property string $country
 * @property string|null $discount_code
 * @property int $subtotal
 * @property int $discount
 * @property int $shipping
 * @property int $total
 * @property OrderStatus $status
 * @property Carbon $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, OrderLine> $lines
 */
#[Fillable([
    'number', 'email', 'name', 'address_line', 'city', 'postal_code', 'country',
    'discount_code', 'subtotal', 'discount', 'shipping', 'total', 'status',
])]
#[RouteKey('number')]
class Order extends Model
{
    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'discount' => 'integer',
            'shipping' => 'integer',
            'total' => 'integer',
            'status' => OrderStatus::class,
        ];
    }

    /**
     * @return HasMany<OrderLine, $this>
     */
    public function lines(): HasMany
    {
        return $this->hasMany(OrderLine::class);
    }

    public static function nextNumber(): string
    {
        $highest = self::query()->max(DB::raw('CAST(SUBSTR(number, 4) AS INTEGER)'));

        return 'BL-'.((int) ($highest ?? 1000) + 1);
    }

    public function totals(): Totals
    {
        return new Totals($this->subtotal, $this->discount, $this->shipping, $this->total, $this->discount_code);
    }

    public function firstName(): string
    {
        return explode(' ', $this->name)[0];
    }

    public function transitionTo(OrderStatus $status): void
    {
        if (! in_array($status, $this->status->next(), true)) {
            throw new LogicException("Order {$this->number} cannot go from {$this->status->value} to {$status->value}.");
        }

        DB::transaction(function () use ($status) {
            if ($status === OrderStatus::Cancelled) {
                foreach ($this->lines as $line) {
                    Product::query()->whereKey($line->product_id)->increment('stock', $line->quantity);
                }
            }

            if ($status === OrderStatus::Shipped) {
                Outbox::orderShipped($this);
            }

            $this->update(['status' => $status]);
        });
    }
}
