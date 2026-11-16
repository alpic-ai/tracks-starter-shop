<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\View\View;

class CatalogController extends Controller
{
    public function index(Request $request): View
    {
        $category = Category::query()->firstWhere('slug', $request->string('category')->toString());
        $search = $request->string('q')->trim()->toString();

        $products = Product::query()
            ->active()
            ->when($category, fn ($query) => $query->whereBelongsTo($category))
            ->when($search !== '', fn ($query) => $query->whereLike('name', "%{$search}%"))
            ->orderBy('id')
            ->get();

        return view('catalog.index', compact('products', 'category', 'search'));
    }

    public function show(Product $product): View
    {
        abort_unless($product->active, 404);

        return view('catalog.show', compact('product'));
    }
}
