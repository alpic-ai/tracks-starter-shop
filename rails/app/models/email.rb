class Email < ApplicationRecord
  validates :to, :subject, :body, presence: true

  scope :newest_first, -> { order(created_at: :desc, id: :desc) }
end
