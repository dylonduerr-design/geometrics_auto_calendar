# frozen_string_literal: true

class CreateActivities < ActiveRecord::Migration[8.1]
  def change
    create_table :activities do |t|
      t.string :activity_code, null: false
      t.string :category, null: false
      t.string :faa_spec
      t.date :start_date, null: false
      t.date :end_date, null: false

      t.timestamps
    end

    add_index :activities, :activity_code, unique: true
    add_index :activities, :category
    add_index :activities, :start_date
    add_index :activities, :end_date
  end
end
