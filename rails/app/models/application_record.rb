class ApplicationRecord < ActiveRecord::Base
  primary_abstract_class

  def self.edited_in_euros(*attributes)
    attributes.each do |attribute|
      define_method("#{attribute}_in_euros") do
        cents = public_send(attribute)
        format("%.2f", cents / 100.0) if cents
      end

      define_method("#{attribute}_in_euros=") do |euros|
        public_send("#{attribute}=", euros.presence && (euros.to_d * 100).round)
      end
    end
  end
end
