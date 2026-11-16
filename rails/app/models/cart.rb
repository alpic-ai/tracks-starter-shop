class Cart
  SHIPPING = 490
  FREE_SHIPPING_FROM = 5000

  Line = Data.define(:product, :quantity) do
    def total = product.price * quantity
  end

  def initialize(session)
    @session = session
  end

  def lines
    @lines ||= begin
      products = Product.active.where(id: quantities.keys).index_by { |product| product.id.to_s }
      quantities.filter_map { |id, quantity| Line.new(products[id], quantity) if products[id] }
    end
  end

  def add(product, quantity)
    update(product, quantity_of(product) + quantity)
  end

  def update(product, quantity)
    kept = quantity.clamp(0, product.stock)
    if kept.zero?
      quantities.delete(product.id.to_s)
    else
      quantities[product.id.to_s] = kept
    end
    @lines = nil
    kept == quantity
  end

  def remove(product)
    update(product, 0)
  end

  def clear
    @session.delete(:cart)
    @session.delete(:discount_code)
    @lines = nil
  end

  def quantity_of(product) = quantities.fetch(product.id.to_s, 0)

  def count = lines.sum(&:quantity)

  def empty? = lines.empty?

  def apply_discount(code)
    refusal = DiscountCode.refusal_for(code, subtotal)
    @session[:discount_code] = DiscountCode.normalize_value_for(:code, code) unless refusal
    refusal
  end

  def remove_discount
    @session.delete(:discount_code)
  end

  def discount_code
    DiscountCode.find_by(code: @session[:discount_code]) if @session[:discount_code]
  end

  def discount_refusal = discount_code&.refusal_for(subtotal)

  def applied_discount_code
    discount_code unless discount_refusal
  end

  def subtotal = lines.sum(&:total)

  def discount = applied_discount_code&.discount_on(subtotal) || 0

  def shipping = subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING

  def total = subtotal - discount + shipping

  private
    def quantities
      @session[:cart] ||= {}
    end
end
