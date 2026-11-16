<?php

use App\Models\Category;
use App\Services\Cart;
use Livewire\Attributes\On;
use Livewire\Component;

new class extends Component
{
    #[On('cart-updated')]
    public function refresh(): void {}

    public function with(Cart $cart): array
    {
        return [
            'categories' => Category::query()->orderBy('id')->get(),
            'count' => $cart->count(),
        ];
    }
};
?>

<header class="border-b border-stone-200 bg-white">
    <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <a href="{{ route('home') }}" class="text-lg font-semibold tracking-tight">☕ Bean &amp; Leaf</a>
        <nav class="flex flex-wrap gap-4 text-sm text-stone-600">
            @foreach ($categories as $category)
                <a href="{{ route('home', ['category' => $category->slug]) }}" class="hover:text-stone-900">{{ $category->name }}</a>
            @endforeach
        </nav>
        <a href="{{ route('cart') }}" class="ml-auto rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-100">
            Cart ({{ $count }})
        </a>
    </div>
</header>
