<?php

use App\Models\Product;
use App\Services\Cart;
use Livewire\Attributes\Validate;
use Livewire\Component;

new class extends Component
{
    public Product $product;

    #[Validate('required|integer|min:1')]
    public ?int $quantity = 1;

    public ?string $notice = null;

    public function add(Cart $cart): void
    {
        $this->validate();

        $wanted = $cart->quantityOf($this->product) + $this->quantity;
        $inCart = $cart->add($this->product, $this->quantity);

        $this->notice = $inCart < $wanted
            ? "Only {$this->product->stock} in stock, so your cart has {$inCart}."
            : "Added to your cart ({$inCart} in it).";

        $this->dispatch('cart-updated');
    }
};
?>

<div class="mt-6">
    <form wire:submit="add" class="flex items-end gap-3">
        <label>
            <span class="mb-1 block text-sm font-medium text-stone-700">Quantity</span>
            <input type="number" min="1" wire:model="quantity" class="input w-24">
        </label>
        <button type="submit" class="btn">Add to cart</button>
    </form>

    @error('quantity')
        <p class="mt-2 text-sm text-red-700">{{ $message }}</p>
    @enderror

    @if ($notice)
        <p class="mt-3 text-sm text-stone-700">
            {{ $notice }} <a href="{{ route('cart') }}" class="link">View cart</a>
        </p>
    @endif
</div>
