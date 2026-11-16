seed = JSON.parse(Rails.root.join("seed.json").read)

ActiveRecord::Base.transaction do
  categories = seed["categories"].to_h do |category|
    [ category["slug"], Category.find_or_create_by!(slug: category["slug"]) { |record| record.name = category["name"] } ]
  end

  products = seed["products"].to_h do |product|
    record = Product.find_or_create_by!(slug: product["slug"]) do |record|
      record.assign_attributes(product.slice("name", "description", "emoji", "price", "stock", "active"))
      record.category = categories.fetch(product["category"])
    end
    [ product["slug"], record ]
  end

  seed["discountCodes"].each do |discount_code|
    DiscountCode.find_or_create_by!(code: discount_code["code"]) do |record|
      record.percent_off = discount_code["percentOff"]
      record.amount_off = discount_code["amountOff"]
      record.minimum_subtotal = discount_code["minimumSubtotal"]
      record.active = discount_code["active"]
    end
  end

  seed["orders"].each do |order|
    Order.find_or_create_by!(number: order["number"]) do |record|
      record.assign_attributes(
        order.slice("email", "name", "subtotal", "discount", "shipping", "total", "status")
          .merge(
            address_line: order.dig("address", "line"),
            city: order.dig("address", "city"),
            postal_code: order.dig("address", "postalCode"),
            country: order.dig("address", "country"),
            discount_code: order["discountCode"],
            created_at: order["createdAt"]
          )
      )
      order["lines"].each do |line|
        record.lines.build(product: products.fetch(line["product"]), name: line["name"], unit_price: line["unitPrice"], quantity: line["quantity"])
      end
    end
  end

  seed["emails"].each do |email|
    Email.find_or_create_by!(to: email["to"], subject: email["subject"]) do |record|
      record.body = email["body"]
      record.created_at = email["createdAt"]
    end
  end
end
