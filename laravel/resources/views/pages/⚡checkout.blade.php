<?php

use App\Actions\PlaceOrder;
use App\Payments\Card;
use App\Payments\PaymentFailed;
use App\Services\Cart;
use Livewire\Attributes\Title;
use Livewire\Attributes\Validate;
use Livewire\Component;

new #[Title('Checkout')] class extends Component
{
    #[Validate('required|email|max:255')]
    public string $email = '';

    #[Validate('required|string|max:255')]
    public string $name = '';

    #[Validate('required|string|max:255')]
    public string $addressLine = '';

    #[Validate('required|string|max:100')]
    public string $city = '';

    #[Validate('required|string|max:20')]
    public string $postalCode = '';

    #[Validate('required|string|max:100')]
    public string $country = '';

    #[Validate('required|string|max:23')]
    public string $cardNumber = '';

    #[Validate(['required', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/'], message: ['regex' => 'Use the MM/YY format.'])]
    public string $expiry = '';

    #[Validate('required|digits_between:3,4', as: 'CVC')]
    public string $cvc = '';

    public function mount(Cart $cart): void
    {
        if ($cart->isEmpty()) {
            $this->redirectRoute('cart');
        }
    }

    public function pay(Cart $cart, PlaceOrder $placeOrder): void
    {
        $this->validate();

        try {
            $order = $placeOrder->handle($cart, [
                'email' => $this->email,
                'name' => $this->name,
                'address_line' => $this->addressLine,
                'city' => $this->city,
                'postal_code' => $this->postalCode,
                'country' => $this->country,
            ], new Card($this->cardNumber, $this->expiry, $this->cvc));
        } catch (PaymentFailed $failure) {
            $this->addError('cardNumber', $failure->getMessage());

            return;
        }

        session()->push('orders', $order->number);

        $this->redirectRoute('orders.show', $order);
    }

    public function with(Cart $cart): array
    {
        return [
            'lines' => $cart->lines(),
            'totals' => $cart->totals(),
        ];
    }
};
?>

<div>
    <h1 class="text-2xl font-semibold">Checkout</h1>

    @error('cart')
        <p class="mt-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-800">
            {{ $message }} <a href="{{ route('cart') }}" class="link">Back to your cart</a>
        </p>
    @enderror

    <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form wire:submit="pay" class="space-y-6">
            <fieldset class="panel space-y-4">
                <legend class="px-1 font-medium">Contact</legend>
                <x-field label="Email" name="email" type="email" autocomplete="email" wire:model="email" />
                <x-field label="Name" name="name" autocomplete="name" wire:model="name" />
            </fieldset>

            <fieldset class="panel space-y-4">
                <legend class="px-1 font-medium">Shipping address</legend>
                <x-field label="Address" name="addressLine" autocomplete="address-line1" wire:model="addressLine" />
                <div class="grid gap-4 sm:grid-cols-3">
                    <x-field label="City" name="city" autocomplete="address-level2" wire:model="city" />
                    <x-field label="Postal code" name="postalCode" autocomplete="postal-code" wire:model="postalCode" />
                    <x-field label="Country" name="country" autocomplete="country-name" wire:model="country" />
                </div>
            </fieldset>

            <fieldset class="panel space-y-4">
                <legend class="px-1 font-medium">Card</legend>
                <x-field label="Card number" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" wire:model="cardNumber" />
                <div class="grid grid-cols-2 gap-4">
                    <x-field label="Expiry" name="expiry" autocomplete="cc-exp" placeholder="MM/YY" wire:model="expiry" />
                    <x-field label="CVC" name="cvc" inputmode="numeric" autocomplete="cc-csc" wire:model="cvc" />
                </div>
            </fieldset>

            <button type="submit" class="btn w-full py-3 text-base" wire:loading.attr="disabled">Pay {{ money($totals->total) }}</button>
        </form>

        <aside class="panel h-fit">
            <h2 class="font-medium">Order summary</h2>
            <ul class="mt-4 space-y-2 text-sm">
                @foreach ($lines as $line)
                    <li class="flex justify-between gap-4">
                        <span>{{ $line->quantity }} × {{ $line->product->name }}</span>
                        <span>{{ money($line->total()) }}</span>
                    </li>
                @endforeach
            </ul>
            <x-totals :totals="$totals" class="mt-4 border-t border-stone-200 pt-4" />
        </aside>
    </div>
</div>
