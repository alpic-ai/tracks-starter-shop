class DiscountCode < ApplicationRecord
  normalizes :code, with: ->(code) { code.strip.upcase }

  edited_in_euros :amount_off, :minimum_subtotal

  validates :code, presence: true, uniqueness: true
  validates :percent_off, numericality: { only_integer: true, in: 1..100 }, allow_nil: true
  validates :amount_off, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :minimum_subtotal, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validate :either_percent_or_amount_off

  def self.refusal_for(code, subtotal)
    return "Enter a discount code." if code.blank?

    discount_code = find_by(code: code)
    if discount_code.nil?
      "#{normalize_value_for(:code, code)} is not a valid discount code."
    else
      discount_code.refusal_for(subtotal)
    end
  end

  def refusal_for(subtotal)
    if !active?
      "#{code} is no longer active."
    elsif subtotal < minimum_subtotal
      "#{code} needs a subtotal of #{ActiveSupport::NumberHelper.number_to_currency(minimum_subtotal / 100.0, unit: "€")} or more."
    end
  end

  def discount_on(subtotal)
    if percent_off
      subtotal * percent_off / 100
    else
      [ amount_off, subtotal ].min
    end
  end

  private
    def either_percent_or_amount_off
      if percent_off.nil? == amount_off.nil?
        errors.add(:base, "Give either a percent off or an amount off")
      end
    end
end
