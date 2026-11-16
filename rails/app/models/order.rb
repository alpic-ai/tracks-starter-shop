class Order < ApplicationRecord
  FIRST_NUMBER = 1001

  has_many :lines, class_name: "OrderLine", dependent: :destroy

  enum :status, %w[paid shipped delivered cancelled].index_by(&:itself), validate: true

  validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, :address_line, :city, :postal_code, :country, presence: true

  before_create { self.number ||= self.class.next_number }

  scope :latest, -> { order(created_at: :desc, id: :desc) }

  def self.next_number
    highest = maximum(Arel.sql("CAST(SUBSTR(number, 4) AS INTEGER)"))
    "BL-#{highest ? highest + 1 : FIRST_NUMBER}"
  end

  def self.revenue = not_cancelled.sum(:total)

  def to_param = number

  def first_name = name.split.first

  def ship
    move("paid", "shipped") { OrderMailer.shipped(self).deliver_now }
  end

  def deliver
    move("shipped", "delivered")
  end

  def cancel
    move("paid", "cancelled") { lines.each { |line| line.product.increment!(:stock, line.quantity) } }
  end

  private
    def move(from, to)
      unless status == from
        errors.add(:base, "#{number} is #{status} and cannot become #{to}.")
        return false
      end

      transaction do
        update!(status: to)
        yield if block_given?
      end
      true
    end
end
