<?php

namespace App\Services;

use App\Models\DiscountCode;
use App\Models\Product;
use Illuminate\Contracts\Session\Session;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class Cart
{
    public function __construct(private Session $session) {}

    /**
     * @return array<int, int>
     */
    private function quantities(): array
    {
        return $this->session->get('cart.quantities', []);
    }

    public function quantityOf(Product $product): int
    {
        return $this->quantities()[$product->id] ?? 0;
    }

    public function count(): int
    {
        return array_sum($this->quantities());
    }

    public function isEmpty(): bool
    {
        return $this->quantities() === [];
    }

    public function add(Product $product, int $quantity): int
    {
        return $this->update($product, $this->quantityOf($product) + $quantity);
    }

    public function update(Product $product, int $quantity): int
    {
        $quantity = min($quantity, $product->stock);

        if ($quantity <= 0) {
            $this->remove($product);

            return 0;
        }

        $this->session->put("cart.quantities.{$product->id}", $quantity);

        return $quantity;
    }

    public function remove(Product $product): void
    {
        $this->session->forget("cart.quantities.{$product->id}");
    }

    /**
     * @return Collection<int, CartLine>
     */
    public function lines(): Collection
    {
        $quantities = $this->quantities();

        return Product::query()
            ->active()
            ->whereKey(array_keys($quantities))
            ->orderBy('name')
            ->get()
            ->map(fn (Product $product) => new CartLine($product, $quantities[$product->id]))
            ->values();
    }

    public function subtotal(): int
    {
        return $this->lines()->sum(fn (CartLine $line) => $line->total());
    }

    public function discountCode(): ?DiscountCode
    {
        $code = $this->session->get('cart.discount_code');

        return is_string($code) ? DiscountCode::findByCode($code) : null;
    }

    public function applyDiscountCode(string $code): void
    {
        $discountCode = DiscountCode::findByCode($code);

        if ($discountCode === null) {
            throw ValidationException::withMessages(['code' => 'This discount code does not exist.']);
        }

        $refusal = $discountCode->refusalFor($this->subtotal());

        if ($refusal !== null) {
            throw ValidationException::withMessages(['code' => $refusal]);
        }

        $this->session->put('cart.discount_code', $discountCode->code);
    }

    public function removeDiscountCode(): void
    {
        $this->session->forget('cart.discount_code');
    }

    public function totals(): Totals
    {
        $subtotal = $this->subtotal();
        $discountCode = $this->discountCode();
        $applies = $discountCode !== null && $discountCode->refusalFor($subtotal) === null;

        return Totals::for($subtotal, $applies ? $discountCode : null);
    }

    public function clear(): void
    {
        $this->session->forget('cart');
    }
}
