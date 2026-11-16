class Admin::DiscountCodesController < Admin::BaseController
  before_action :set_discount_code, only: %i[edit update]

  def index
    @discount_codes = DiscountCode.order(:code)
  end

  def new
    @discount_code = DiscountCode.new
  end

  def create
    @discount_code = DiscountCode.new(discount_code_params)
    if @discount_code.save
      redirect_to admin_discount_codes_path, notice: "#{@discount_code.code} created."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
  end

  def update
    if @discount_code.update(discount_code_params)
      redirect_to admin_discount_codes_path, notice: "#{@discount_code.code} saved.", status: :see_other
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private
    def set_discount_code
      @discount_code = DiscountCode.find(params[:id])
    end

    def discount_code_params
      params.expect(discount_code: %i[code percent_off amount_off_in_euros minimum_subtotal_in_euros active])
    end
end
