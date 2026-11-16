@props(['totals'])

<dl {{ $attributes->merge(['class' => 'space-y-1 text-sm']) }}>
    <div class="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{{ money($totals->subtotal) }}</dd>
    </div>
    @if ($totals->discount > 0)
        <div class="flex justify-between text-green-800">
            <dt>Discount ({{ $totals->discountCode }})</dt>
            <dd>−{{ money($totals->discount) }}</dd>
        </div>
    @endif
    <div class="flex justify-between">
        <dt>Shipping</dt>
        <dd>{{ $totals->shipping === 0 ? 'Free' : money($totals->shipping) }}</dd>
    </div>
    <div class="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold">
        <dt>Total</dt>
        <dd>{{ money($totals->total) }}</dd>
    </div>
</dl>
