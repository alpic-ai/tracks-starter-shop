class Checkout
  include ActiveModel::Model
  include ActiveModel::Attributes

  class OutOfStock < StandardError; end

  attribute :email, :string
  attribute :name, :string
  attribute :address_line, :string
  attribute :city, :string
  attribute :postal_code, :string
  attribute :country, :string
  attribute :card_number, :string
  attribute :card_expiry, :string
  attribute :card_cvc, :string

  validates :email, :name, :address_line, :city, :postal_code, :country, :card_number, :card_expiry, :card_cvc, presence: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true

  attr_reader :order

  def pay(cart)
    return false if invalid?

    @order = Order.transaction do
      order = build_order(cart)
      take_stock(order)
      PaymentGateway.charge(amount: order.total, card_number:, expiry: card_expiry, cvc: card_cvc)
      order.save!
      OrderMailer.confirmed(order).deliver_now
      order
    end
    cart.clear
    true
  rescue PaymentGateway::CardError => error
    errors.add(:card_number, error.message)
    false
  rescue OutOfStock => error
    errors.add(:base, error.message)
    false
  end

  private
    def build_order(cart)
      Order.new(
        email:, name:, address_line:, city:, postal_code:, country:,
        discount_code: cart.applied_discount_code&.code,
        subtotal: cart.subtotal, discount: cart.discount, shipping: cart.shipping, total: cart.total,
        lines: cart.lines.map { |line| OrderLine.new(product: line.product, name: line.product.name, unit_price: line.product.price, quantity: line.quantity) }
      )
    end

    def take_stock(order)
      order.lines.each do |line|
        product = line.product.reload
        raise OutOfStock, "Only #{product.stock} #{product.name} left: change your cart to continue." if product.stock < line.quantity

        product.update!(stock: product.stock - line.quantity)
      end
    end
end
