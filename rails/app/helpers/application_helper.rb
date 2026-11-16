module ApplicationHelper
  def euros(cents)
    number_to_currency(cents / 100.0, unit: "€")
  end

  def error_for(record, attribute)
    if (message = record.errors[attribute].first)
      tag.p(message, class: "field-error")
    end
  end

  def status_badge(order)
    tag.span(order.status, class: "status status-#{order.status}")
  end
end
