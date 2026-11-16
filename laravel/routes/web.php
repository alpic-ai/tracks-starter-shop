<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DiscountCodeController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\OutboxController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\OrderController;
use App\Http\Middleware\AdminBasicAuth;
use Illuminate\Support\Facades\Route;

Route::get('/', [CatalogController::class, 'index'])->name('home');
Route::get('/products/{product}', [CatalogController::class, 'show'])->name('products.show');
Route::livewire('/cart', 'pages::cart')->name('cart');
Route::livewire('/checkout', 'pages::checkout')->name('checkout');
Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');

Route::middleware(AdminBasicAuth::class)->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');
    Route::resource('products', ProductController::class)->except(['show', 'destroy']);
    Route::resource('orders', AdminOrderController::class)->only(['index', 'show']);
    Route::patch('orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.status');
    Route::resource('discounts', DiscountCodeController::class)
        ->parameters(['discounts' => 'discountCode'])
        ->except(['show', 'destroy']);
    Route::patch('discounts/{discountCode}/active', [DiscountCodeController::class, 'toggle'])->name('discounts.toggle');
    Route::resource('outbox', OutboxController::class)
        ->parameters(['outbox' => 'email'])
        ->only(['index', 'show']);
});
