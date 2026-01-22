# frozen_string_literal: true

require "yaml"

module ScheduleConfig
  class << self
    def data
      @data ||= load_data
    end

    def base_week_monday
      Date.parse(data.fetch("base_week_monday"))
    end

    def data_file
      data.fetch("data_file")
    end

    def csv
      data.fetch("csv")
    end

    def category_colors
      data.fetch("categories")
    end

    def color_for_category(category)
      category_colors[category.to_s] || "#CCCCCC"
    end

    private

    def load_data
      # Rails uses Psych safe loading; enable YAML aliases so we can use anchors/merges.
      raw = YAML.safe_load_file(
        Rails.root.join("config/schedule.yml"),
        aliases: true
      )
      raw.fetch(Rails.env, raw.fetch("default"))
    end
  end
end
