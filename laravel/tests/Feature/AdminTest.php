<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    public function test_the_admin_needs_the_password(): void
    {
        $this->get('/admin')->assertUnauthorized();
        $this->withBasicAuth('admin', 'wrong')->get('/admin')->assertUnauthorized();
        $this->withBasicAuth('admin', 'admin')->get('/admin')->assertOk();
    }

    public function test_cancelling_a_paid_order_restocks_it_but_a_shipped_order_cannot_be_cancelled(): void
    {
        $this->withBasicAuth('admin', 'admin');

        $this->patch('/admin/orders/BL-1003/status', ['status' => 'cancelled'])->assertSessionHasNoErrors();

        $this->assertSame(OrderStatus::Cancelled, Order::firstWhere('number', 'BL-1003')->status);
        $this->assertSame(26, Product::firstWhere('slug', 'sencha-uji')->stock);
        $this->assertSame(26, Product::firstWhere('slug', 'stoneware-mug')->stock);

        $this->patch('/admin/orders/BL-1002/status', ['status' => 'cancelled'])->assertSessionHasErrors('status');

        $this->assertSame(OrderStatus::Shipped, Order::firstWhere('number', 'BL-1002')->status);
        $this->assertSame(4, Product::firstWhere('slug', 'burr-grinder')->stock);
    }
}
