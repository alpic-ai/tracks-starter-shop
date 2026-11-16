<?php

namespace App\Services;

use App\Models\Email;
use App\Models\Order;
use App\Models\OrderLine;

class Outbox
{
    public static function orderConfirmed(Order $order): Email
    {
        $lines = $order->lines
            ->map(fn (OrderLine $line) => "{$line->quantity} × {$line->name}  ".money($line->total()))
            ->implode("\n");

        $totals = array_filter([
            'Subtotal '.money($order->subtotal),
            $order->discount > 0 ? "Discount ({$order->discount_code}) −".money($order->discount) : null,
            'Shipping '.money($order->shipping),
            'Total '.money($order->total),
        ]);

        return self::send($order, "Order {$order->number} confirmed", implode("\n\n", [
            "Thanks for your order {$order->number}.",
            $lines,
            implode("\n", $totals),
        ]));
    }

    public static function orderShipped(Order $order): Email
    {
        return self::send($order, "Order {$order->number} shipped", "Your order {$order->number} is on its way.");
    }

    private static function send(Order $order, string $subject, string $message): Email
    {
        return Email::create([
            'to' => $order->email,
            'subject' => $subject,
            'body' => "Hi {$order->firstName()},\n\n{$message}\n\nBean & Leaf",
        ]);
    }
}
