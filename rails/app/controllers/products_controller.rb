class ProductsController < ApplicationController
  def index
    @category = Category.find_by(slug: params[:category]) if params[:category].present?
    @products = Product.active.includes(:category).order(:id)
    @products = @products.where(category: @category) if @category
    @products = @products.search(params[:q]) if params[:q].present?
  end

  def show
    @product = Product.active.find_by!(slug: params[:id])
  end
end
