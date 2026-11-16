@props(['status'])

<span @class([
    'inline-block rounded-full px-2 py-0.5 text-xs font-medium',
    'bg-amber-100 text-amber-900' => $status === App\Enums\OrderStatus::Paid,
    'bg-blue-100 text-blue-900' => $status === App\Enums\OrderStatus::Shipped,
    'bg-green-100 text-green-900' => $status === App\Enums\OrderStatus::Delivered,
    'bg-stone-200 text-stone-700' => $status === App\Enums\OrderStatus::Cancelled,
])>{{ $status->label() }}</span>
