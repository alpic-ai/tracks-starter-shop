<x-layouts::app :title="'Order '.$order->number">
    <div class="mx-auto max-w-xl">
        <h1 class="text-2xl font-semibold">Thank you, {{ $order->firstName() }}</h1>
        <p class="mt-2 text-stone-600">
            Order <span class="font-medium text-stone-900">{{ $order->number }}</span> is <x-status-badge :status="$order->status" />.
            A confirmation is on its way to {{ $order->email }}.
        </p>

        <div class="panel mt-6">
            <ul class="space-y-2 text-sm">
                @foreach ($order->lines as $line)
                    <li class="flex justify-between gap-4">
                        <span>{{ $line->quantity }} × {{ $line->name }}</span>
                        <span>{{ money($line->total()) }}</span>
                    </li>
                @endforeach
            </ul>
            <x-totals :totals="$order->totals()" class="mt-4 border-t border-stone-200 pt-4" />
        </div>

        <div class="panel mt-4 text-sm">
            <h2 class="font-medium">Shipping to</h2>
            <p class="mt-1 text-stone-600">
                {{ $order->name }}<br>
                {{ $order->address_line }}<br>
                {{ $order->postal_code }} {{ $order->city }}<br>
                {{ $order->country }}
            </p>
        </div>

        <a href="{{ route('home') }}" class="link mt-6 inline-block">Continue shopping</a>
    </div>
</x-layouts::app>
