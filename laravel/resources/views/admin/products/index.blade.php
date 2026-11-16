<x-layouts::admin title="Products">
    <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold">Products</h1>
        <a href="{{ route('admin.products.create') }}" class="btn">New product</a>
    </div>

    <div class="panel mt-4">
        <table class="table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th class="text-right">Price</th>
                    <th class="text-right">Stock</th>
                    <th>Status</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                @foreach ($products as $product)
                    <tr @class(['text-stone-400' => ! $product->active])>
                        <td>{{ $product->emoji }} {{ $product->name }}</td>
                        <td>{{ $product->category->name }}</td>
                        <td class="text-right">{{ money($product->price) }}</td>
                        <td class="text-right">{{ $product->stock }}</td>
                        <td>{{ $product->active ? 'Active' : 'Inactive' }}</td>
                        <td class="text-right"><a href="{{ route('admin.products.edit', $product) }}" class="link">Edit</a></td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</x-layouts::admin>
