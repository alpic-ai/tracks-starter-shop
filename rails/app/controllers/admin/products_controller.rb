class Admin::ProductsController < Admin::BaseController
  before_action :set_product, only: %i[edit update]

  def index
    @products = Product.includes(:category).order(:name)
  end

  def new
    @product = Product.new
  end

  def create
    @product = Product.new(product_params)
    if @product.save
      redirect_to admin_products_path, notice: "#{@product.name} created."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
  end

  def update
    if @product.update(product_params.except(:slug))
      redirect_to admin_products_path, notice: "#{@product.name} saved.", status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private
    def set_product
      @product = Product.find_by!(slug: params[:id])
    end

    def product_params
      params.expect(product: %i[name slug category_id emoji description price_in_euros stock active])
    end
end
