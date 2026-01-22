# frozen_string_literal: true

require "csv"

module Schedule
  class ActivitiesImporter
    Result = Data.define(:imported_count, :skipped_count, :errors)

    def initialize(csv_io:, source_name: "(uploaded)")
      @csv_io = csv_io
      @source_name = source_name
    end

    def import!
      errors = []
      imported_count = 0
      skipped_count = 0

      header_map = build_header_map
      date_formats = Array(ScheduleConfig.csv.fetch("date_formats"))

      CSV.new(@csv_io, headers: true).each_with_index do |row, idx|
        begin
          attrs = extract_attributes(row, header_map: header_map, date_formats: date_formats)

          if attrs[:activity_code].blank? || attrs[:category].blank? || attrs[:start_date].blank? || attrs[:end_date].blank?
            skipped_count += 1
            errors << "Row #{idx + 2}: missing required fields"
            next
          end

          Activity.upsert(
            {
              activity_code: attrs[:activity_code],
              category: attrs[:category],
              phase: attrs[:phase].presence,
              faa_spec: attrs[:faa_spec].presence,
              project_spec: attrs[:project_spec].presence,
              activity_description: attrs[:activity_description].presence,
              start_date: attrs[:start_date],
              end_date: attrs[:end_date],
              created_at: Time.current,
              updated_at: Time.current
            },
            unique_by: :index_activities_on_activity_code
          )

          imported_count += 1
        rescue StandardError => e
          skipped_count += 1
          errors << "Row #{idx + 2}: #{e.message}"
        end
      end

      Result.new(imported_count:, skipped_count:, errors:)
    end

    private

    def build_header_map
      configured = ScheduleConfig.csv.fetch("headers")

      configured.transform_values do |candidates|
        Array(candidates).map(&:to_s)
      end
    end

    def extract_attributes(row, header_map:, date_formats:)
      activity_code = value_for(row, header_map.fetch("activity_code"))
      category = value_for(row, header_map.fetch("category"))
      phase = value_for(row, header_map.fetch("phase"))
      faa_spec = value_for(row, header_map.fetch("faa_spec"))
      project_spec = value_for(row, header_map.fetch("project_spec"))
      activity_description = value_for(row, header_map.fetch("activity_description"))

      start_raw = value_for(row, header_map.fetch("start_date"))
      end_raw = value_for(row, header_map.fetch("end_date"))

      start_date = parse_date(start_raw, date_formats:)
      end_date = parse_date(end_raw, date_formats:) || start_date

      if start_date && end_date && end_date < start_date
        raise "end date before start date"
      end

      {
        activity_code: activity_code&.strip,
        category: category&.strip,
        phase: phase&.strip,
        faa_spec: faa_spec&.strip,
        project_spec: project_spec&.strip,
        activity_description: activity_description&.strip,
        start_date:,
        end_date:
      }
    end

    def value_for(row, candidates)
      candidates.each do |header|
        next unless row.headers.include?(header)

        value = row[header]
        return value if value.present?
      end

      nil
    end

    def parse_date(value, date_formats:)
      str = value.to_s.strip
      return nil if str.blank? || str.casecmp("n/a").zero?

      date_formats.each do |fmt|
        begin
          date = Date.strptime(str, fmt)
          # Guard against obvious spreadsheet typos like year 226
          return nil if date.year < 2000 || date.year > 2100

          return date
        rescue ArgumentError
          next
        end
      end

      nil
    end
  end
end
