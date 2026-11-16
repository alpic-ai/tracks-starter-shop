class Admin::OrdersController < Admin::BaseController
  before_action :set_order, except: :index

  def index
    @status = params[:status].presence_in(Order.statuses.keys)
    @orders = Order.latest
    @orders = @orders.where(status: @status) if @status
  end

  def show
  end

  def ship
    change_status { @order.ship }
  end

  def deliver
    change_status { @order.deliver }
  end

  def cancel
    change_status { @order.cancel }
  end

  private
    def set_order
      @order = Order.includes(lines: :product).find_by!(number: params[:id])
    end

    def change_status
      if yield
        redirect_to admin_order_path(@order), status: :see_other, notice: "#{@order.number} is #{@order.status}."
      else
        redirect_to admin_order_path(@order), status: :see_other, alert: @order.errors.full_messages.to_sentence
      end
    end
end
