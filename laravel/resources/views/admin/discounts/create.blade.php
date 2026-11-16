<x-layouts::admin title="New discount code">
    <h1 class="text-2xl font-semibold">New discount code</h1>
    @include('admin.discounts.form', ['action' => route('admin.discounts.store')])
</x-layouts::admin>
