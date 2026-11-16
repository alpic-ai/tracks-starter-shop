class CartItemsController < ApplicationController
  before_action :set_product

  def create
    if current_cart.add(@product, quantity)
      redirect_to cart_path, notice: "#{@product.name} added to your cart."
    else
      redirect_to cart_path, alert: stock_alert
    end
  end

  def update
    if current_cart.update(@product, quantity)
      redirect_to cart_path, status: :see_other
    else
      redirect_to cart_path, status: :see_other, alert: stock_alert
    end
  end

  def destroy
    current_cart.remove(@product)
    redirect_to cart_path, status: :see_other, notice: "#{@product.name} removed from your cart."
  end

  private
    def set_product
      @product = Product.active.find_by!(slug: params[:id] || params[:product_id])
    end

    def quantity
      params.fetch(:quantity, 1).to_i
    end

    def stock_alert
      if @product.out_of_stock?
        "#{@product.name} is out of stock."
      else
        "Only #{@product.stock} #{@product.name} left: your cart holds #{@product.stock}."
      end
    end
end
