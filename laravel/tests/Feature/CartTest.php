<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Services\Cart;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    public function test_a_percent_code_discounts_the_subtotal_and_shipping_is_charged_below_fifty_euros(): void
    {
        $cart = app(Cart::class);
        $cart->add(Product::firstWhere('slug', 'ethiopia-yirgacheffe'), 2);
        $cart->add(Product::firstWhere('slug', 'pour-over-dripper'), 1);

        Livewire::test('pages::cart')
            ->set('code', 'welcome10')
            ->call('applyCode')
            ->assertHasNoErrors()
            ->assertSee(['€54.00', 'Discount (WELCOME10)', '−€5.40', '€4.90', '€53.50']);
    }

    public function test_adding_more_than_the_stock_caps_the_quantity(): void
    {
        $product = Product::firstWhere('slug', 'brazil-cerrado');

        Livewire::test('add-to-cart', ['product' => $product])
            ->set('quantity', 5)
            ->call('add')
            ->assertSee('Only 3 in stock, so your cart has 3.');

        $this->assertSame(3, app(Cart::class)->quantityOf($product));
    }

    public function test_codes_under_their_minimum_or_inactive_are_refused(): void
    {
        app(Cart::class)->add(Product::firstWhere('slug', 'paper-filters'), 5);

        Livewire::test('pages::cart')
            ->set('code', 'SAVE5')
            ->call('applyCode')
            ->assertHasErrors(['code' => 'SAVE5 needs a subtotal of €40.00 or more.'])
            ->set('code', 'SPRING')
            ->call('applyCode')
            ->assertHasErrors(['code' => 'SPRING is no longer active.']);

        $this->assertNull(app(Cart::class)->discountCode());
    }
}
