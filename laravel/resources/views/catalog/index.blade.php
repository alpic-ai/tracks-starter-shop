<x-layouts::app :title="$category?->name">
    <div class="flex flex-wrap items-end justify-between gap-4">
        <h1 class="text-2xl font-semibold">{{ $category?->name ?? 'All products' }}</h1>

        <form method="get" action="{{ route('home') }}" class="flex gap-2">
            @if ($category)
                <input type="hidden" name="category" value="{{ $category->slug }}">
            @endif
            <input type="search" name="q" value="{{ $search }}" placeholder="Search by name" aria-label="Search by name" class="input w-56">
            <button type="submit" class="btn-light">Search</button>
        </form>
    </div>

    @if ($products->isEmpty())
        <p class="mt-8 text-stone-600">No products match. <a href="{{ route('home') }}" class="link">See all products</a>.</p>
    @else
        <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            @foreach ($products as $product)
                <a href="{{ route('products.show', $product) }}" class="panel block transition hover:border-amber-600">
                    <div class="text-5xl">{{ $product->emoji }}</div>
                    <h2 class="mt-4 font-medium">{{ $product->name }}</h2>
                    <p class="mt-1 text-stone-600">{{ money($product->price) }}</p>
                    @if ($product->stock === 0)
                        <p class="mt-1 text-sm font-medium text-red-700">Out of stock</p>
                    @endif
                </a>
            @endforeach
        </div>
    @endif
</x-layouts::app>
