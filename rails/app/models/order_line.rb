class OrderLine < ApplicationRecord
  belongs_to :order
  belongs_to :product

  validates :name, presence: true
  validates :quantity, numericality: { only_integer: true, greater_than: 0 }

  def total = unit_price * quantity
end
