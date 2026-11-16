<x-layouts::admin title="Dashboard">
    <div class="grid gap-4 sm:grid-cols-3">
        <div class="panel">
            <p class="text-sm text-stone-500">Orders today</p>
            <p class="mt-1 text-2xl font-semibold">{{ $todayOrders }}</p>
        </div>
        <div class="panel">
            <p class="text-sm text-stone-500">Revenue today</p>
            <p class="mt-1 text-2xl font-semibold">{{ money($todayRevenue) }}</p>
        </div>
        <div class="panel">
            <p class="text-sm text-stone-500">Revenue, last 30 days</p>
            <p class="mt-1 text-2xl font-semibold">{{ money($monthRevenue) }}</p>
        </div>
    </div>

    <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section class="panel">
            <h2 class="font-medium">Latest orders</h2>
            @include('admin.orders.table', ['orders' => $latestOrders])
        </section>

        <section class="panel">
            <h2 class="font-medium">Low stock</h2>
            <ul class="mt-3 space-y-2 text-sm">
                @forelse ($lowStock as $product)
                    <li class="flex justify-between gap-4">
                        <a href="{{ route('admin.products.edit', $product) }}" class="link">{{ $product->emoji }} {{ $product->name }}</a>
                        <span @class(['font-medium', 'text-red-700' => $product->stock === 0])>{{ $product->stock }} left</span>
                    </li>
                @empty
                    <li class="text-stone-500">Every product has more than 5 left.</li>
                @endforelse
            </ul>
        </section>
    </div>
</x-layouts::admin>
