class CreateDiscountCodes < ActiveRecord::Migration[8.1]
  def change
    create_table :discount_codes do |t|
      t.string :code, null: false, index: { unique: true }
      t.integer :percent_off
      t.integer :amount_off
      t.integer :minimum_subtotal, null: false, default: 0
      t.boolean :active, null: false, default: true

      t.timestamps
    end
  end
end
