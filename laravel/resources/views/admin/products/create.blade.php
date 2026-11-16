<x-layouts::admin title="New product">
    <h1 class="text-2xl font-semibold">New product</h1>
    @include('admin.products.form', ['action' => route('admin.products.store')])
</x-layouts::admin>
