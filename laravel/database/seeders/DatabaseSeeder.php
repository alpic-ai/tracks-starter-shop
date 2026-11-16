<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\DiscountCode;
use App\Models\Email;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\File;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $seed = json_decode(File::get(base_path('seed.json')), true, flags: JSON_THROW_ON_ERROR);

        foreach ($seed['categories'] as $category) {
            Category::create($category);
        }

        $categoryIds = Category::query()->pluck('id', 'slug');

        foreach ($seed['products'] as $product) {
            Product::create([
                ...Arr::except($product, 'category'),
                'category_id' => $categoryIds[$product['category']],
            ]);
        }

        foreach ($seed['discountCodes'] as $discountCode) {
            DiscountCode::create([
                'code' => $discountCode['code'],
                'percent_off' => $discountCode['percentOff'],
                'amount_off' => $discountCode['amountOff'],
                'minimum_subtotal' => $discountCode['minimumSubtotal'],
                'active' => $discountCode['active'],
            ]);
        }

        $productIds = Product::query()->pluck('id', 'slug');

        foreach ($seed['orders'] as $order) {
            Order::create([
                'number' => $order['number'],
                'email' => $order['email'],
                'name' => $order['name'],
                'address_line' => $order['address']['line'],
                'city' => $order['address']['city'],
                'postal_code' => $order['address']['postalCode'],
                'country' => $order['address']['country'],
                'discount_code' => $order['discountCode'],
                'subtotal' => $order['subtotal'],
                'discount' => $order['discount'],
                'shipping' => $order['shipping'],
                'total' => $order['total'],
                'status' => $order['status'],
                'created_at' => $order['createdAt'],
                'updated_at' => $order['createdAt'],
            ])->lines()->createMany(array_map(fn (array $line) => [
                'product_id' => $productIds[$line['product']],
                'name' => $line['name'],
                'unit_price' => $line['unitPrice'],
                'quantity' => $line['quantity'],
            ], $order['lines']));
        }

        foreach ($seed['emails'] as $email) {
            Email::create([
                'to' => $email['to'],
                'subject' => $email['subject'],
                'body' => $email['body'],
                'created_at' => $email['createdAt'],
            ]);
        }
    }
}
