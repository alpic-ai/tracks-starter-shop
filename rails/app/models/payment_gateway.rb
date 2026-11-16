class PaymentGateway
  class CardError < StandardError; end

  DECLINED_CARD = "4000000000000002"

  def self.charge(amount:, card_number:, expiry:, cvc:)
    new.charge(amount:, card_number:, expiry:, cvc:)
  end

  def charge(amount:, card_number:, expiry:, cvc:)
    number = card_number.to_s.delete(" -")
    raise CardError, "Check your card details." unless valid_number?(number) && valid_expiry?(expiry) && cvc.to_s.match?(/\A\d{3,4}\z/)
    raise CardError, "Your card was declined." if number == DECLINED_CARD
  end

  private
    def valid_number?(number)
      return false unless number.match?(/\A\d{12,19}\z/)

      sum = number.reverse.chars.each_with_index.sum do |digit, index|
        value = digit.to_i * (index.odd? ? 2 : 1)
        value > 9 ? value - 9 : value
      end
      (sum % 10).zero?
    end

    def valid_expiry?(expiry)
      match = expiry.to_s.strip.match(%r{\A(\d{2})\s*/\s*(\d{2})\z})
      return false unless match

      month = match[1].to_i
      year = 2000 + match[2].to_i
      month.between?(1, 12) && Date.new(year, month).end_of_month >= Date.current
    end
end
