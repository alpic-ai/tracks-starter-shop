class CartDiscountsController < ApplicationController
  def create
    if (refusal = current_cart.apply_discount(params[:code]))
      redirect_to cart_path, alert: refusal
    else
      redirect_to cart_path, notice: "#{current_cart.discount_code.code} applied."
    end
  end

  def destroy
    current_cart.remove_discount
    redirect_to cart_path, status: :see_other
  end
end
