<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function __invoke(): View
    {
        $today = now()->startOfDay();
        $revenueSince = fn ($since) => (int) Order::query()
            ->whereNot('status', OrderStatus::Cancelled)
            ->where('created_at', '>=', $since)
            ->sum('total');

        return view('admin.dashboard', [
            'todayOrders' => Order::query()->where('created_at', '>=', $today)->count(),
            'todayRevenue' => $revenueSince($today),
            'monthRevenue' => $revenueSince(now()->subDays(30)),
            'latestOrders' => Order::query()->latest()->limit(5)->get(),
            'lowStock' => Product::query()->active()->where('stock', '<=', 5)->orderBy('stock')->get(),
        ]);
    }
}
