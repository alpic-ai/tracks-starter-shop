<x-layouts::admin :title="'Order '.$order->number">
    <div class="flex flex-wrap items-center gap-4">
        <h1 class="text-2xl font-semibold">Order {{ $order->number }}</h1>
        <x-status-badge :status="$order->status" />
        <span class="text-sm text-stone-500">{{ $order->created_at->format('j M Y, H:i') }} UTC</span>

        <div class="ml-auto flex gap-2">
            @foreach ($order->status->next() as $next)
                <form method="post" action="{{ route('admin.orders.status', $order) }}">
                    @csrf
                    @method('patch')
                    <input type="hidden" name="status" value="{{ $next->value }}">
                    <button type="submit" class="{{ $next === App\Enums\OrderStatus::Cancelled ? 'btn-light' : 'btn' }}">{{ $next->action() }}</button>
                </form>
            @endforeach
        </div>
    </div>

    @error('status')
        <p class="mt-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-800">{{ $message }}</p>
    @enderror

    <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section class="panel">
            <table class="table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th class="text-right">Unit price</th>
                        <th class="text-right">Quantity</th>
                        <th class="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($order->lines as $line)
                        <tr>
                            <td>{{ $line->name }}</td>
                            <td class="text-right">{{ money($line->unit_price) }}</td>
                            <td class="text-right">{{ $line->quantity }}</td>
                            <td class="text-right">{{ money($line->total()) }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
            <x-totals :totals="$order->totals()" class="mt-4 ml-auto max-w-xs" />
        </section>

        <section class="panel h-fit text-sm">
            <h2 class="font-medium">Customer</h2>
            <p class="mt-2">{{ $order->name }}<br><a href="mailto:{{ $order->email }}" class="link">{{ $order->email }}</a></p>
            <h2 class="mt-4 font-medium">Shipping address</h2>
            <p class="mt-2 text-stone-600">
                {{ $order->address_line }}<br>
                {{ $order->postal_code }} {{ $order->city }}<br>
                {{ $order->country }}
            </p>
        </section>
    </div>
</x-layouts::admin>
