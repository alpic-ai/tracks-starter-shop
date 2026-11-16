class OutboxDelivery
  def initialize(_settings)
  end

  def deliver!(mail)
    Email.create!(to: mail.to.join(", "), subject: mail.subject, body: mail.body.decoded.strip)
  end
end
