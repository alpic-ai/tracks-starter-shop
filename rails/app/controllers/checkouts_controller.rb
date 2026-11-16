class CheckoutsController < ApplicationController
  before_action :require_items

  def show
    @checkout = Checkout.new
  end

  def create
    @checkout = Checkout.new(checkout_params)
    if @checkout.pay(current_cart)
      session[:order_numbers] = [ *session[:order_numbers], @checkout.order.number ]
      redirect_to @checkout.order
    else
      render :show, status: :unprocessable_entity
    end
  end

  private
    def require_items
      redirect_to cart_path if current_cart.empty?
    end

    def checkout_params
      params.expect(checkout: %i[email name address_line city postal_code country card_number card_expiry card_cvc])
    end
end
