ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

Rails.application.load_seed

module ActiveSupport
  class TestCase
    def product(slug) = Product.find_by!(slug: slug)
  end
end
