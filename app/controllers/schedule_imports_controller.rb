# frozen_string_literal: true

class ScheduleImportsController < ApplicationController
  protect_from_forgery with: :exception

  def create
    uploaded = params[:file] || params.dig(:schedule, :file)

    result = if uploaded.present?
               import_uploaded_file(uploaded)
             elsif params[:use_default].present?
               import_default_file
             else
               redirect_to calendar_path, alert: "Choose a CSV file to upload."
               return
             end

    if result.errors.any?
      Rails.logger.warn("Schedule import had #{result.errors.count} errors: #{result.errors.first(10).join(' | ')}")
      redirect_to calendar_path,
                  alert: "Imported #{result.imported_count} rows (skipped #{result.skipped_count}). First issue: #{result.errors.first}"
    else
      redirect_to calendar_path,
                  notice: "Imported #{result.imported_count} rows (skipped #{result.skipped_count})."
    end
  end

  private

  def import_uploaded_file(uploaded)
    io = uploaded.respond_to?(:tempfile) ? uploaded.tempfile : uploaded
    io.rewind if io.respond_to?(:rewind)

    Schedule::ActivitiesImporter
      .new(csv_io: io, source_name: uploaded.respond_to?(:original_filename) ? uploaded.original_filename : "(upload)")
      .import!
  end

  def import_default_file
    path = Rails.root.join(ScheduleConfig.data_file)

    unless File.exist?(path)
      raise "Schedule file not found: #{ScheduleConfig.data_file}"
    end

    File.open(path, "rb") do |io|
      Schedule::ActivitiesImporter.new(csv_io: io, source_name: path.to_s).import!
    end
  rescue StandardError => e
    Schedule::ActivitiesImporter::Result.new(imported_count: 0, skipped_count: 0, errors: [e.message])
  end
end
