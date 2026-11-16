<x-layouts::admin :title="$product->name">
    <h1 class="text-2xl font-semibold">{{ $product->name }}</h1>
    @include('admin.products.form', ['action' => route('admin.products.update', $product)])
</x-layouts::admin>
