require "test_helper"

class OrderTest < ActiveSupport::TestCase
  test "only a paid order can be cancelled, putting its stock back" do
    paid = Order.find_by!(number: "BL-1003")
    assert_difference -> { product("sencha-uji").stock } => 1, -> { product("stoneware-mug").stock } => 2 do
      assert paid.cancel
    end
    assert paid.reload.cancelled?

    shipped = Order.find_by!(number: "BL-1002")
    assert_no_difference -> { product("burr-grinder").stock } do
      assert_not shipped.cancel
    end
    assert shipped.reload.shipped?
  end
end
