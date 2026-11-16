class Admin::DashboardController < Admin::BaseController
  def show
    today = Order.where(created_at: Time.current.all_day)
    @orders_today = today.count
    @revenue_today = today.revenue
    @revenue_last_30_days = Order.where(created_at: 30.days.ago..).revenue
    @latest_orders = Order.latest.limit(5)
    @low_stock_products = Product.low_on_stock.order(:stock, :name)
  end
end
