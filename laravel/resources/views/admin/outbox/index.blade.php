<x-layouts::admin title="Outbox">
    <h1 class="text-2xl font-semibold">Outbox</h1>
    <p class="mt-1 text-sm text-stone-500">Emails the shop would have sent, newest first.</p>

    <div class="panel mt-4">
        <table class="table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>To</th>
                    <th>Subject</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($emails as $email)
                    <tr>
                        <td class="text-stone-500">{{ $email->created_at->format('j M Y, H:i') }}</td>
                        <td>{{ $email->to }}</td>
                        <td><a href="{{ route('admin.outbox.show', $email) }}" class="link">{{ $email->subject }}</a></td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="3" class="text-stone-500">No emails yet.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
        <div class="mt-4">{{ $emails->links() }}</div>
    </div>
</x-layouts::admin>
