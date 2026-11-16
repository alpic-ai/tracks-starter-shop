<x-layouts::app :title="$product->name">
    <a href="{{ route('home', ['category' => $product->category->slug]) }}" class="link text-sm">← {{ $product->category->name }}</a>

    <div class="mt-4 grid gap-8 sm:grid-cols-[14rem_1fr]">
        <div class="flex aspect-square items-center justify-center rounded-lg border border-stone-200 bg-white text-8xl">
            {{ $product->emoji }}
        </div>

        <div>
            <h1 class="text-3xl font-semibold">{{ $product->name }}</h1>
            <p class="mt-2 text-xl">{{ money($product->price) }}</p>
            <p class="mt-4 max-w-prose text-stone-700">{{ $product->description }}</p>

            @if ($product->stock > 0)
                <p class="mt-4 text-sm text-stone-500">{{ $product->stock }} left</p>
                <livewire:add-to-cart :product="$product" />
            @else
                <p class="mt-4 font-medium text-red-700">Out of stock</p>
            @endif
        </div>
    </div>
</x-layouts::app>
