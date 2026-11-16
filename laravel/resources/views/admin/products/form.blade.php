<form method="post" action="{{ $action }}" class="panel mt-4 max-w-2xl space-y-4">
    @csrf
    @if ($product->exists)
        @method('put')
    @endif

    <div class="grid gap-4 sm:grid-cols-2">
        <x-field label="Name" name="name" :value="old('name', $product->name)" required />
        <x-field label="Slug" name="slug" :value="old('slug', $product->slug)" required />
    </div>

    <label class="block">
        <span class="mb-1 block text-sm font-medium text-stone-700">Category</span>
        <select name="category_id" class="input">
            @foreach ($categories as $category)
                <option value="{{ $category->id }}" @selected(old('category_id', $product->category_id) == $category->id)>{{ $category->name }}</option>
            @endforeach
        </select>
    </label>

    <label class="block">
        <span class="mb-1 block text-sm font-medium text-stone-700">Description</span>
        <textarea name="description" rows="3" class="input" required>{{ old('description', $product->description) }}</textarea>
        @error('description')
            <span class="mt-1 block text-sm text-red-700">{{ $message }}</span>
        @enderror
    </label>

    <div class="grid gap-4 sm:grid-cols-3">
        <x-field label="Emoji" name="emoji" :value="old('emoji', $product->emoji)" required />
        <x-field label="Price (€)" name="price" inputmode="decimal" :value="old('price', $product->exists ? number_format($product->price / 100, 2, '.', '') : '')" required />
        <x-field label="Stock" name="stock" type="number" min="0" :value="old('stock', $product->stock)" required />
    </div>

    <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="1" @checked(old('active', $product->active))>
        Active, shown in the storefront
    </label>

    <div class="flex gap-2">
        <button type="submit" class="btn">Save</button>
        <a href="{{ route('admin.products.index') }}" class="btn-light">Cancel</a>
    </div>
</form>
