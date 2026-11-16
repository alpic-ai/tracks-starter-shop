<x-layouts::admin title="Orders">
    <h1 class="text-2xl font-semibold">Orders</h1>

    <nav class="mt-4 flex flex-wrap gap-2 text-sm">
        <a href="{{ route('admin.orders.index') }}" @class(['rounded-full px-3 py-1', 'bg-stone-900 text-white' => ! $status, 'bg-white border border-stone-300' => $status])>All</a>
        @foreach (App\Enums\OrderStatus::cases() as $case)
            <a href="{{ route('admin.orders.index', ['status' => $case->value]) }}" @class(['rounded-full px-3 py-1', 'bg-stone-900 text-white' => $status === $case, 'bg-white border border-stone-300' => $status !== $case])>{{ $case->label() }}</a>
        @endforeach
    </nav>

    <div class="panel mt-4">
        @include('admin.orders.table')
        <div class="mt-4">{{ $orders->links() }}</div>
    </div>
</x-layouts::admin>
