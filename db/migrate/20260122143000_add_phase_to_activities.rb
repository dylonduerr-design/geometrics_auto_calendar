# frozen_string_literal: true

class AddPhaseToActivities < ActiveRecord::Migration[8.1]
  def change
    add_column :activities, :phase, :string
    add_index :activities, :phase
  end
end
