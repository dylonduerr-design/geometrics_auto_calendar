# frozen_string_literal: true

module Schedule
  class Week
    class << self
      def base_monday
        ScheduleConfig.base_week_monday
      end

      def monday_for_week_number(week_number)
        base_monday + (week_number.to_i - 1) * 7
      end

      def week_number_for_date(date)
        monday = date.to_date.beginning_of_week(:monday)
        ((monday - base_monday).to_i / 7) + 1
      end

      def range_for_week_number(week_number)
        monday = monday_for_week_number(week_number)
        sunday = monday + 6
        (monday..sunday)
      end

      def available_week_numbers(min_date:, max_date:)
        min_week = week_number_for_date(min_date)
        max_week = week_number_for_date(max_date)
        (min_week..max_week).to_a
      end

      def label_for_week_number(week_number)
        monday = monday_for_week_number(week_number)
        "Week #{week_number}: #{monday.strftime('%b %-d, %Y')}"
      end
    end
  end
end
