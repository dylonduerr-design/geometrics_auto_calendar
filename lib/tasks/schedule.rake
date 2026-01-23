# frozen_string_literal: true

namespace :schedule do
  desc "Import schedule activities from a CSV file (defaults to ScheduleConfig.data_file)"
  task :import, [:path, :truncate] => :environment do |_t, args|
    path = args[:path].presence || Rails.root.join(ScheduleConfig.data_file).to_s
    truncate = ActiveModel::Type::Boolean.new.cast(args[:truncate])

    unless File.exist?(path)
      abort("Schedule file not found: #{path}")
    end

    if truncate
      puts "Truncating activities..."
      Activity.delete_all
    end

    File.open(path, "rb") do |io|
      result = Schedule::ActivitiesImporter.new(csv_io: io, source_name: path).import!

      puts "Imported #{result.imported_count} rows (skipped #{result.skipped_count})."
      if result.errors.any?
        puts "Errors (first 20):"
        result.errors.first(20).each { |e| puts "- #{e}" }
        exit(1)
      end
    end
  end
end
