class ApplicationMailer < ActionMailer::Base
  default from: "Bean & Leaf <orders@beanandleaf.example>"
  layout "mailer"
  helper :application
end
