class OrdersController < ApplicationController
  def show
    raise ActiveRecord::RecordNotFound unless Array(session[:order_numbers]).include?(params[:id])

    @order = Order.includes(:lines).find_by!(number: params[:id])
  end
end
