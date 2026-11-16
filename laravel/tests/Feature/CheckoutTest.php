<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Email;
use App\Models\Order;
use App\Models\Product;
use App\Services\Cart;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Features\SupportTesting\Testable;
use Livewire\Livewire;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    public function test_paying_with_a_valid_card_places_the_order(): void
    {
        $this->payWith('4242 4242 4242 4242')
            ->assertHasNoErrors()
            ->assertRedirect(route('orders.show', 'BL-1004'));

        $order = Order::firstWhere('number', 'BL-1004');
        $this->assertSame(OrderStatus::Paid, $order->status);
        $this->assertSame(3790, $order->total);
        $this->assertSame(38, Product::firstWhere('slug', 'ethiopia-yirgacheffe')->stock);
        $this->assertTrue(app(Cart::class)->isEmpty());

        $email = Email::query()->latest('id')->first();
        $this->assertSame('Order BL-1004 confirmed', $email->subject);
        $this->assertSame('ada@example.com', $email->to);
        $this->assertStringContainsString("2 × Ethiopia Yirgacheffe  €33.00\n\nSubtotal €33.00\nShipping €4.90\nTotal €37.90", $email->body);

        $this->get('/orders/BL-1004')->assertOk()->assertSee('BL-1004');
    }

    public function test_a_declined_card_places_no_order_and_keeps_the_cart(): void
    {
        $this->payWith('4000 0000 0000 0002')
            ->assertHasErrors(['cardNumber' => 'Your card was declined.'])
            ->assertNoRedirect();

        $this->assertSame(3, Order::count());
        $this->assertSame(40, Product::firstWhere('slug', 'ethiopia-yirgacheffe')->stock);
        $this->assertSame(2, app(Cart::class)->count());
    }

    private function payWith(string $cardNumber): Testable
    {
        app(Cart::class)->add(Product::firstWhere('slug', 'ethiopia-yirgacheffe'), 2);

        return Livewire::test('pages::checkout')
            ->set([
                'email' => 'ada@example.com',
                'name' => 'Ada Lovelace',
                'addressLine' => "12 St James's Square",
                'city' => 'London',
                'postalCode' => 'SW1Y 4JH',
                'country' => 'United Kingdom',
                'cardNumber' => $cardNumber,
                'expiry' => '12/40',
                'cvc' => '123',
            ])
            ->call('pay');
    }
}
