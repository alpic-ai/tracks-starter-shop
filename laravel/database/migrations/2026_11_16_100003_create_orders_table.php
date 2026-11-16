<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('number')->unique();
            $table->string('email');
            $table->string('name');
            $table->string('address_line');
            $table->string('city');
            $table->string('postal_code');
            $table->string('country');
            $table->string('discount_code')->nullable();
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('discount');
            $table->unsignedInteger('shipping');
            $table->unsignedInteger('total');
            $table->string('status')->index();
            $table->timestamps();
        });

        Schema::create('order_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained();
            $table->string('name');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('quantity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_lines');
        Schema::dropIfExists('orders');
    }
};
