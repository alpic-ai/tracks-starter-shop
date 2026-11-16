require "test_helper"

class CheckoutTest < ActionDispatch::IntegrationTest
  setup do
    post cart_items_path, params: { product_id: "ethiopia-yirgacheffe", quantity: 2 }
  end

  test "paying with a good card places the order" do
    assert_difference -> { Email.count } => 1, -> { product("ethiopia-yirgacheffe").stock } => -2 do
      post checkout_path, params: { checkout: customer.merge(card_number: "4242 4242 4242 4242") }
    end

    order = Order.find_by!(number: "BL-1004")
    assert order.paid?
    assert_equal 3790, order.total
    assert_redirected_to order_path(order)
    assert_equal "Order BL-1004 confirmed", Email.newest_first.first.subject

    get cart_path
    assert_select "p.empty", /Your cart is empty/
  end

  test "a declined card places no order" do
    assert_no_difference -> { Order.count }, -> { product("ethiopia-yirgacheffe").stock } do
      post checkout_path, params: { checkout: customer.merge(card_number: "4000 0000 0000 0002") }
    end

    assert_response :unprocessable_entity
    assert_select ".field-error", "Your card was declined."

    get cart_path
    assert_select "input[name=quantity][value='2']"
  end

  private
    def customer
      { email: "marie@example.com", name: "Marie Curie", address_line: "11 Rue Pierre et Marie Curie", city: "Paris",
        postal_code: "75005", country: "France", card_expiry: "12/#{Date.current.year % 100 + 2}", card_cvc: "123" }
    end
end
