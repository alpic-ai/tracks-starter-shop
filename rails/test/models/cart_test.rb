require "test_helper"

class CartTest < ActiveSupport::TestCase
  setup do
    @cart = Cart.new({})
  end

  test "totals a discounted cart under the free shipping threshold" do
    @cart.add(product("ethiopia-yirgacheffe"), 2)
    @cart.add(product("pour-over-dripper"), 1)

    assert_nil @cart.apply_discount("welcome10")
    assert_equal [ 5400, 540, 490, 5350 ], [ @cart.subtotal, @cart.discount, @cart.shipping, @cart.total ]
  end

  test "caps a quantity at the stock" do
    brazil = product("brazil-cerrado")

    assert @cart.add(brazil, 2)
    assert_not @cart.add(brazil, 2)
    assert_equal 3, @cart.quantity_of(brazil)
  end

  test "refuses a code under its minimum subtotal or inactive" do
    @cart.add(product("earl-grey"), 2)
    @cart.add(product("brazil-cerrado"), 1)
    assert_equal 3000, @cart.subtotal

    assert_equal "SAVE5 needs a subtotal of €40.00 or more.", @cart.apply_discount("SAVE5")
    assert_equal "SPRING is no longer active.", @cart.apply_discount("spring")
    assert_equal 0, @cart.discount
  end
end
