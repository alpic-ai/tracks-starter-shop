<table class="table mt-3">
    <thead>
        <tr>
            <th>Order</th>
            <th>Date</th>
            <th>Customer</th>
            <th>Status</th>
            <th class="text-right">Total</th>
        </tr>
    </thead>
    <tbody>
        @forelse ($orders as $order)
            <tr>
                <td><a href="{{ route('admin.orders.show', $order) }}" class="link font-medium">{{ $order->number }}</a></td>
                <td class="text-stone-500">{{ $order->created_at->format('j M Y, H:i') }}</td>
                <td>{{ $order->name }}</td>
                <td><x-status-badge :status="$order->status" /></td>
                <td class="text-right">{{ money($order->total) }}</td>
            </tr>
        @empty
            <tr>
                <td colspan="5" class="text-stone-500">No orders.</td>
            </tr>
        @endforelse
    </tbody>
</table>
