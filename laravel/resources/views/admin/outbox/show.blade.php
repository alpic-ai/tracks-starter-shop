<x-layouts::admin :title="$email->subject">
    <a href="{{ route('admin.outbox.index') }}" class="link text-sm">← Outbox</a>

    <article class="panel mt-4 max-w-2xl">
        <h1 class="text-xl font-semibold">{{ $email->subject }}</h1>
        <p class="mt-1 text-sm text-stone-500">To {{ $email->to }}, {{ $email->created_at->format('j M Y, H:i') }} UTC</p>
        <pre class="mt-6 font-sans text-sm whitespace-pre-wrap">{{ $email->body }}</pre>
    </article>
</x-layouts::admin>
