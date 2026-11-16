<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class OrderController extends Controller
{
    public function index(Request $request): View
    {
        $status = OrderStatus::tryFrom($request->string('status')->toString());

        $orders = Order::query()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return view('admin.orders.index', compact('orders', 'status'));
    }

    public function show(Order $order): View
    {
        return view('admin.orders.show', ['order' => $order->load('lines')]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate(
            ['status' => ['required', Rule::enum(OrderStatus::class)->only($order->status->next())]],
            ['status' => "Order {$order->number} is {$order->status->value} and cannot move to that status."],
        );

        $order->transitionTo(OrderStatus::from($validated['status']));

        return back()->with('status', "Order {$order->number} is now {$order->status->value}.");
    }
}
