<x-layouts::admin title="Discount codes">
    <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold">Discount codes</h1>
        <a href="{{ route('admin.discounts.create') }}" class="btn">New code</a>
    </div>

    <div class="panel mt-4">
        <table class="table">
            <thead>
                <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th class="text-right">Minimum subtotal</th>
                    <th>Status</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                @foreach ($discountCodes as $discountCode)
                    <tr @class(['text-stone-400' => ! $discountCode->active])>
                        <td class="font-medium">{{ $discountCode->code }}</td>
                        <td>{{ $discountCode->describe() }}</td>
                        <td class="text-right">{{ money($discountCode->minimum_subtotal) }}</td>
                        <td>{{ $discountCode->active ? 'Active' : 'Inactive' }}</td>
                        <td>
                            <div class="flex justify-end gap-3">
                                <form method="post" action="{{ route('admin.discounts.toggle', $discountCode) }}">
                                    @csrf
                                    @method('patch')
                                    <button type="submit" class="link">{{ $discountCode->active ? 'Deactivate' : 'Activate' }}</button>
                                </form>
                                <a href="{{ route('admin.discounts.edit', $discountCode) }}" class="link">Edit</a>
                            </div>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</x-layouts::admin>
