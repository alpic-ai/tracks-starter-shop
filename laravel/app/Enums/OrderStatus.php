<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Paid = 'paid';
    case Shipped = 'shipped';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';

    /**
     * @return list<self>
     */
    public function next(): array
    {
        return match ($this) {
            self::Paid => [self::Shipped, self::Cancelled],
            self::Shipped => [self::Delivered],
            self::Delivered, self::Cancelled => [],
        };
    }

    public function label(): string
    {
        return ucfirst($this->value);
    }

    public function action(): string
    {
        return $this === self::Cancelled ? 'Cancel order' : "Mark {$this->value}";
    }
}
