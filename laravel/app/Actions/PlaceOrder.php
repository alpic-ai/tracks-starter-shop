<?php

namespace App\Actions;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Payments\Card;
use App\Payments\PaymentFailed;
use App\Payments\PaymentGateway;
use App\Services\Cart;
use App\Services\CartLine;
use App\Services\Outbox;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PlaceOrder
{
    public function __construct(private PaymentGateway $gateway) {}

    /**
     * @param  array{email: string, name: string, address_line: string, city: string, postal_code: string, country: string}  $customer
     *
     * @throws PaymentFailed
     * @throws ValidationException
     */
    public function handle(Cart $cart, array $customer, Card $card): Order
    {
        $order = DB::transaction(function () use ($cart, $customer, $card) {
            $lines = $cart->lines();

            if ($lines->isEmpty()) {
                throw ValidationException::withMessages(['cart' => 'Your cart is empty.']);
            }

            foreach ($lines as $line) {
                if ($line->product->stock < $line->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Only {$line->product->stock} left of {$line->product->name}, update your cart.",
                    ]);
                }
            }

            $totals = $cart->totals();

            $this->gateway->charge($card, $totals->total);

            $order = Order::create([
                ...$customer,
                'number' => Order::nextNumber(),
                'discount_code' => $totals->discountCode,
                'subtotal' => $totals->subtotal,
                'discount' => $totals->discount,
                'shipping' => $totals->shipping,
                'total' => $totals->total,
                'status' => OrderStatus::Paid,
            ]);

            $order->lines()->createMany($lines->map(fn (CartLine $line) => [
                'product_id' => $line->product->id,
                'name' => $line->product->name,
                'unit_price' => $line->product->price,
                'quantity' => $line->quantity,
            ]));

            foreach ($lines as $line) {
                $line->product->decrement('stock', $line->quantity);
            }

            Outbox::orderConfirmed($order);

            return $order;
        });

        $cart->clear();

        return $order;
    }
}
