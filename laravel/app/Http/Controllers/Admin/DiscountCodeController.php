<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\DiscountCodeRequest;
use App\Models\DiscountCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class DiscountCodeController extends Controller
{
    public function index(): View
    {
        return view('admin.discounts.index', [
            'discountCodes' => DiscountCode::query()->orderBy('code')->get(),
        ]);
    }

    public function create(): View
    {
        return view('admin.discounts.create', [
            'discountCode' => new DiscountCode(['active' => true, 'minimum_subtotal' => 0]),
        ]);
    }

    public function store(DiscountCodeRequest $request): RedirectResponse
    {
        $discountCode = DiscountCode::create($request->discountCodeAttributes());

        return to_route('admin.discounts.index')->with('status', "{$discountCode->code} created.");
    }

    public function edit(DiscountCode $discountCode): View
    {
        return view('admin.discounts.edit', compact('discountCode'));
    }

    public function update(DiscountCodeRequest $request, DiscountCode $discountCode): RedirectResponse
    {
        $discountCode->update($request->discountCodeAttributes());

        return to_route('admin.discounts.index')->with('status', "{$discountCode->code} saved.");
    }

    public function toggle(DiscountCode $discountCode): RedirectResponse
    {
        $discountCode->update(['active' => ! $discountCode->active]);

        return back()->with('status', "{$discountCode->code} ".($discountCode->active ? 'activated.' : 'deactivated.'));
    }
}
