class OrderMailer < ApplicationMailer
  def confirmed(order)
    @order = order
    mail to: order.email, subject: "Order #{order.number} confirmed"
  end

  def shipped(order)
    @order = order
    mail to: order.email, subject: "Order #{order.number} shipped"
  end
end
