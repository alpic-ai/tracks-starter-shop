<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\View\View;

class OrderController extends Controller
{
    public function show(Request $request, Order $order): View
    {
        abort_unless(in_array($order->number, $request->session()->get('orders', []), true), 404);

        return view('orders.show', ['order' => $order->load('lines')]);
    }
}
