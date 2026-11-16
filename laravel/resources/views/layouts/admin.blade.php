@props(['title' => null])

<!DOCTYPE html>
<html lang="en">
    <head>
        @include('partials.head', ['title' => $title ? "{$title} · Admin" : 'Admin'])
    </head>
    <body class="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <header class="bg-stone-900 text-stone-100">
            <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-sm">
                <a href="{{ route('admin.dashboard') }}" class="font-semibold">Bean &amp; Leaf admin</a>
                <nav class="flex gap-4">
                    <a href="{{ route('admin.products.index') }}" class="hover:text-white">Products</a>
                    <a href="{{ route('admin.orders.index') }}" class="hover:text-white">Orders</a>
                    <a href="{{ route('admin.discounts.index') }}" class="hover:text-white">Discounts</a>
                    <a href="{{ route('admin.outbox.index') }}" class="hover:text-white">Outbox</a>
                </nav>
                <a href="{{ route('home') }}" class="ml-auto text-stone-400 hover:text-white">Storefront</a>
            </div>
        </header>

        <main class="mx-auto max-w-6xl px-4 py-8">
            @if (session('status'))
                <p class="mb-6 rounded-md bg-green-50 px-4 py-2 text-sm text-green-800">{{ session('status') }}</p>
            @endif

            {{ $slot }}
        </main>
    </body>
</html>
