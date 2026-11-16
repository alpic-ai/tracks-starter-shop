class CreateOrders < ActiveRecord::Migration[8.1]
  def change
    create_table :orders do |t|
      t.string :number, null: false, index: { unique: true }
      t.string :email, null: false
      t.string :name, null: false
      t.string :address_line, null: false
      t.string :city, null: false
      t.string :postal_code, null: false
      t.string :country, null: false
      t.string :discount_code
      t.integer :subtotal, null: false
      t.integer :discount, null: false, default: 0
      t.integer :shipping, null: false
      t.integer :total, null: false
      t.string :status, null: false, default: "paid", index: true

      t.timestamps
    end
    add_index :orders, :created_at
  end
end
