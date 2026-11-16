class Category < ApplicationRecord
  has_many :products, dependent: :restrict_with_error

  validates :slug, presence: true, uniqueness: true
  validates :name, presence: true
end
