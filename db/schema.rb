# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_01_22_143000) do
  create_table "activities", force: :cascade do |t|
    t.string "activity_code", null: false
    t.text "activity_description"
    t.string "category", null: false
    t.datetime "created_at", null: false
    t.date "end_date", null: false
    t.string "faa_spec"
    t.string "phase"
    t.string "project_spec"
    t.date "start_date", null: false
    t.datetime "updated_at", null: false
    t.index ["activity_code"], name: "index_activities_on_activity_code", unique: true
    t.index ["category"], name: "index_activities_on_category"
    t.index ["end_date"], name: "index_activities_on_end_date"
    t.index ["phase"], name: "index_activities_on_phase"
    t.index ["start_date"], name: "index_activities_on_start_date"
  end
end
