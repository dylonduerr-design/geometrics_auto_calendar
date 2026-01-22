# frozen_string_literal: true

class Activity < ApplicationRecord
  validates :activity_code, presence: true
  validates :category, presence: true
  validates :start_date, presence: true
  validates :end_date, presence: true

  validates :activity_code, uniqueness: true

  scope :overlapping, ->(range_start, range_end) {
    where("start_date <= ? AND end_date >= ?", range_end, range_start)
  }
end
