class Product < ApplicationRecord
  LOW_STOCK = 5

  belongs_to :category

  edited_in_euros :price

  validates :name, :emoji, presence: true
  validates :slug, presence: true, uniqueness: true, format: { with: /\A[a-z0-9]+(-[a-z0-9]+)*\z/, message: "only lowercase letters, digits and dashes" }
  validates :price, numericality: { only_integer: true, greater_than: 0 }
  validates :stock, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :active, -> { where(active: true) }
  scope :low_on_stock, -> { where(stock: ..LOW_STOCK) }
  scope :search, ->(query) { where("products.name LIKE ?", "%#{sanitize_sql_like(query)}%") }

  def to_param = slug

  def out_of_stock? = stock.zero?
end
