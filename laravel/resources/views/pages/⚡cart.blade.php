<?php

use App\Models\Product;
use App\Services\Cart;
use Livewire\Attributes\Title;
use Livewire\Component;

new #[Title('Cart')] class extends Component
{
    public string $code = '';

    public ?string $notice = null;

    public function updateQuantity(Cart $cart, int $productId, string $quantity): void
    {
        $product = Product::query()->findOrFail($productId);
        $inCart = $cart->update($product, (int) $quantity);

        $this->notice = $inCart < (int) $quantity ? "Only {$product->stock} left of {$product->name}." : null;
        $this->dispatch('cart-updated');
    }

    public function remove(Cart $cart, int $productId): void
    {
        $cart->remove(Product::query()->findOrFail($productId));

        $this->notice = null;
        $this->dispatch('cart-updated');
    }

    public function applyCode(Cart $cart): void
    {
        $this->validate(['code' => 'required|string']);

        $cart->applyDiscountCode($this->code);

        $this->code = '';
    }

    public function removeCode(Cart $cart): void
    {
        $cart->removeDiscountCode();
    }

    public function with(Cart $cart): array
    {
        return [
            'lines' => $cart->lines(),
            'totals' => $cart->totals(),
            'storedCode' => $cart->discountCode(),
        ];
    }
};
?>

<div>
    <h1 class="text-2xl font-semibold">Your cart</h1>

    @if ($lines->isEmpty())
        <p class="mt-6 text-stone-600">Your cart is empty. <a href="{{ route('home') }}" class="link">Browse the shop</a>.</p>
    @else
        @if ($notice)
            <p class="mt-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-900">{{ $notice }}</p>
        @endif

        <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
            <ul class="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
                @foreach ($lines as $line)
                    <li wire:key="line-{{ $line->product->id }}" class="flex flex-wrap items-center gap-4 p-4">
                        <span class="text-3xl">{{ $line->product->emoji }}</span>
                        <div class="min-w-40 flex-1">
                            <a href="{{ route('products.show', $line->product) }}" class="font-medium hover:underline">{{ $line->product->name }}</a>
                            <p class="text-sm text-stone-500">{{ money($line->product->price) }} each</p>
                        </div>
                        <input
                            type="number"
                            min="1"
                            value="{{ $line->quantity }}"
                            aria-label="Quantity of {{ $line->product->name }}"
                            wire:change="updateQuantity({{ $line->product->id }}, $event.target.value)"
                            class="input w-20"
                        >
                        <span class="w-20 text-right font-medium">{{ money($line->total()) }}</span>
                        <button type="button" wire:click="remove({{ $line->product->id }})" class="text-sm text-stone-500 hover:text-red-700">Remove</button>
                    </li>
                @endforeach
            </ul>

            <aside class="panel h-fit space-y-5">
                @if ($storedCode && $totals->discount > 0)
                    <p class="flex items-center justify-between text-sm">
                        <span><span class="font-medium">{{ $storedCode->code }}</span> applied</span>
                        <button type="button" wire:click="removeCode" class="text-stone-500 hover:text-red-700">Remove</button>
                    </p>
                @else
                    <form wire:submit="applyCode">
                        <label for="code" class="mb-1 block text-sm font-medium text-stone-700">Discount code</label>
                        <div class="flex gap-2">
                            <input id="code" type="text" wire:model="code" class="input uppercase">
                            <button type="submit" class="btn-light">Apply</button>
                        </div>
                        @error('code')
                            <p class="mt-1 text-sm text-red-700">{{ $message }}</p>
                        @enderror
                        @if ($storedCode)
                            <p class="mt-1 text-sm text-red-700">{{ $storedCode->refusalFor($totals->subtotal) }}</p>
                        @endif
                    </form>
                @endif

                <x-totals :totals="$totals" />

                <a href="{{ route('checkout') }}" class="btn w-full">Checkout</a>
            </aside>
        </div>
    @endif
</div>
