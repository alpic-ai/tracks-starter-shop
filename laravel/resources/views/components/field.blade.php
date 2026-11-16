@props(['label', 'name'])

<label class="block">
    <span class="mb-1 block text-sm font-medium text-stone-700">{{ $label }}</span>
    <input {{ $attributes->merge(['name' => $name, 'id' => $name, 'class' => 'input']) }}>
    @error($name)
        <span class="mt-1 block text-sm text-red-700">{{ $message }}</span>
    @enderror
</label>
