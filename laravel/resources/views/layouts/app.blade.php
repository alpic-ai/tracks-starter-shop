@props(['title' => null])

<!DOCTYPE html>
<html lang="en">
    <head>
        @include('partials.head')
    </head>
    <body class="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <livewire:site-header />

        <main class="mx-auto max-w-5xl px-4 py-8">
            {{ $slot }}
        </main>
    </body>
</html>
