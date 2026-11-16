@php
    $kind = old('kind', $discountCode->amount_off !== null ? 'amount' : 'percent');
    $value = $discountCode->amount_off !== null
        ? number_format($discountCode->amount_off / 100, 2, '.', '')
        : $discountCode->percent_off;
@endphp

<form method="post" action="{{ $action }}" class="panel mt-4 max-w-xl space-y-4">
    @csrf
    @if ($discountCode->exists)
        @method('put')
    @endif

    <x-field label="Code" name="code" class="uppercase" :value="old('code', $discountCode->code)" required />

    <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
            <span class="mb-1 block text-sm font-medium text-stone-700">Type</span>
            <select name="kind" class="input">
                <option value="percent" @selected($kind === 'percent')>Percent off</option>
                <option value="amount" @selected($kind === 'amount')>Amount off (€)</option>
            </select>
        </label>
        <x-field label="Value" name="value" inputmode="decimal" :value="old('value', $value)" required />
    </div>

    <x-field
        label="Minimum subtotal (€)"
        name="minimum_subtotal"
        inputmode="decimal"
        :value="old('minimum_subtotal', number_format($discountCode->minimum_subtotal / 100, 2, '.', ''))"
        required
    />

    <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="1" @checked(old('active', $discountCode->active))>
        Active
    </label>

    <div class="flex gap-2">
        <button type="submit" class="btn">Save</button>
        <a href="{{ route('admin.discounts.index') }}" class="btn-light">Cancel</a>
    </div>
</form>
