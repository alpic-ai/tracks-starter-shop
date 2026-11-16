class CreateProducts < ActiveRecord::Migration[8.1]
  def change
    create_table :products do |t|
      t.references :category, null: false, foreign_key: true
      t.string :slug, null: false, index: { unique: true }
      t.string :name, null: false
      t.text :description, null: false, default: ""
      t.string :emoji, null: false
      t.integer :price, null: false
      t.integer :stock, null: false, default: 0
      t.boolean :active, null: false, default: true

      t.timestamps
    end
  end
end
