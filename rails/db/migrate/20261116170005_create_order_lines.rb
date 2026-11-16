class CreateOrderLines < ActiveRecord::Migration[8.1]
  def change
    create_table :order_lines do |t|
      t.references :order, null: false, foreign_key: true
      t.references :product, null: false, foreign_key: true
      t.string :name, null: false
      t.integer :unit_price, null: false
      t.integer :quantity, null: false

      t.timestamps
    end
  end
end
