class CreateCategories < ActiveRecord::Migration[8.1]
  def change
    create_table :categories do |t|
      t.string :slug, null: false, index: { unique: true }
      t.string :name, null: false

      t.timestamps
    end
  end
end
