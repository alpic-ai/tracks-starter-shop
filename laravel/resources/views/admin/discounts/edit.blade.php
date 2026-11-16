<x-layouts::admin :title="$discountCode->code">
    <h1 class="text-2xl font-semibold">{{ $discountCode->code }}</h1>
    @include('admin.discounts.form', ['action' => route('admin.discounts.update', $discountCode)])
</x-layouts::admin>
