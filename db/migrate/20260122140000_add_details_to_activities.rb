# frozen_string_literal: true

class AddDetailsToActivities < ActiveRecord::Migration[8.1]
  def change
    add_column :activities, :project_spec, :string
    add_column :activities, :activity_description, :text
  end
end
