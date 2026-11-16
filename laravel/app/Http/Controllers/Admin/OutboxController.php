<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Email;
use Illuminate\View\View;

class OutboxController extends Controller
{
    public function index(): View
    {
        return view('admin.outbox.index', [
            'emails' => Email::query()->latest()->paginate(25),
        ]);
    }

    public function show(Email $email): View
    {
        return view('admin.outbox.show', compact('email'));
    }
}
