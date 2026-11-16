Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  root "products#index"

  resources :products, only: :show

  resource :cart, only: :show do
    resources :items, only: %i[create update destroy], controller: "cart_items"
    resource :discount, only: %i[create destroy], controller: "cart_discounts"
  end

  resource :checkout, only: %i[show create]
  resources :orders, only: :show

  namespace :admin do
    root "dashboard#show"

    resources :products, only: %i[index new create edit update]
    resources :orders, only: %i[index show] do
      member do
        patch :ship
        patch :deliver
        patch :cancel
      end
    end
    resources :discount_codes, path: "discounts", only: %i[index new create edit update]
    resources :emails, path: "outbox", only: %i[index show]
  end
end
