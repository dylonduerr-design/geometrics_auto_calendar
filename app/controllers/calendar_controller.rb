# frozen_string_literal: true

class CalendarController < ApplicationController
  def index
    @base_monday = ScheduleConfig.base_week_monday

    if Activity.count.zero?
      @needs_import = true
      @week_numbers = [1]
      @start_week = 1
      @end_week = 1
      @range_start = Schedule::Week.monday_for_week_number(@start_week)
      @range_end = @range_start + 6
      @days = (@range_start..@range_end).to_a
      @activities = []
      @categories = ScheduleConfig.category_colors.keys
      @specs_by_category = {}
      @enabled_categories = @categories
      @phases = []
      @enabled_phases = []

      @phase_status = { current: [], next_name: nil, next_start_at: nil }
      return
    end

    min_date = Activity.minimum(:start_date)
    max_date = Activity.maximum(:end_date)

    @week_numbers = Schedule::Week.available_week_numbers(min_date:, max_date:)

    @phase_status = compute_phase_status

    @start_week = params[:start_week].presence&.to_i || @week_numbers.first
    @end_week = params[:end_week].presence&.to_i || @start_week
    @end_week = @start_week if @end_week < @start_week

    config_categories = ScheduleConfig.category_colors.keys
    db_categories = Activity.distinct.order(:category).pluck(:category)
    @categories = (config_categories + db_categories).uniq
    @specs_by_category = Activity.where(category: @categories)
                                .where.not(faa_spec: [nil, "", "N/A"])
                                .group(:category)
                                .distinct
                                .order(:faa_spec)
                                .pluck(:category, :faa_spec)
                                .each_with_object(Hash.new { |h, k| h[k] = [] }) do |(cat, spec), hash|
                                  hash[cat] << spec
                                end

    selected_categories = Array(params[:categories]).map(&:to_s)
    spec_params = params[:spec_by_category]
    spec_hash = if spec_params.is_a?(ActionController::Parameters)
                  spec_params.permit!.to_h
                else
                  (spec_params || {}).to_h
                end

    @selected_specs_by_category = spec_hash.transform_values(&:to_s)
    selected_specs_by_category = @selected_specs_by_category.reject { |_k, v| v.blank? }

    # If the user submitted the form (e.g., clicked "Deselect all"), allow an explicit
    # "no categories" state. On initial page load (no params), default to all categories.
    explicit_category_filtering = params.key?(:categories) || params.key?(:spec_by_category)

    @enabled_categories = if selected_categories.empty? && selected_specs_by_category.empty?
                            explicit_category_filtering ? [] : @categories
                          else
                            (selected_categories + selected_specs_by_category.select { |_k, v| v.present? }.keys).uniq
                          end

    @phases = Activity.distinct.order(:phase).pluck(:phase).compact.map(&:to_s).reject(&:blank?)
    phase_focus = params[:phase_focus].to_s.presence
    selected_phases = Array(params[:phases]).map(&:to_s).reject(&:blank?)

    @enabled_phases = if phase_focus.present?
                        [phase_focus]
                      elsif selected_phases.empty?
                        @phases
                      else
                        selected_phases
                      end

    if phase_focus.present?
      phase_base = Activity.where(phase: phase_focus)
      categories_with_spec = selected_specs_by_category.keys
      categories_without_spec = @enabled_categories - categories_with_spec

      scoped_for_zoom = Activity.none
      scoped_for_zoom = scoped_for_zoom.or(phase_base.where(category: categories_without_spec)) if categories_without_spec.any?
      selected_specs_by_category.each do |category, spec|
        scoped_for_zoom = scoped_for_zoom.or(phase_base.where(category: category, faa_spec: spec))
      end

      phase_min = scoped_for_zoom.minimum(:start_date)
      phase_max = scoped_for_zoom.maximum(:end_date)

      if phase_min.present? && phase_max.present?
        @start_week = Schedule::Week.week_number_for_date(phase_min)
        @end_week = Schedule::Week.week_number_for_date(phase_max)
        @end_week = @start_week if @end_week < @start_week
      end
    end

    @range_start = Schedule::Week.monday_for_week_number(@start_week)
    @range_end = (Schedule::Week.monday_for_week_number(@end_week) + 6)
    @days = (@range_start..@range_end).to_a

    base = Activity.overlapping(@range_start, @range_end)
    base = base.where(phase: @enabled_phases) if @enabled_phases.any?

    categories_with_spec = selected_specs_by_category.keys
    categories_without_spec = @enabled_categories - categories_with_spec

    scoped = Activity.none
    scoped = scoped.or(base.where(category: categories_without_spec)) if categories_without_spec.any?
    selected_specs_by_category.each do |category, spec|
      scoped = scoped.or(base.where(category: category, faa_spec: spec))
    end

    @activities = scoped.distinct.order(:category, :start_date, :activity_code)
  end

  private

  def compute_phase_status
    rows = Activity
           .where.not(phase: [nil, ""])
           .group(:phase)
           .pluck(:phase, Arel.sql("MIN(start_date)"), Arel.sql("MAX(end_date)"))

    windows = rows.filter_map do |(name, min_start, max_end)|
      next if name.blank? || min_start.blank? || max_end.blank?
      { name: name.to_s, start_date: min_start.to_date, end_date: max_end.to_date }
    end

    today = Time.zone.today
    current = windows.select { |w| today >= w[:start_date] && today <= w[:end_date] }.map { |w| w[:name] }
    next_phase = windows
                 .select { |w| w[:start_date] > today }
                 .min_by { |w| w[:start_date] }

    next_start_at = if next_phase
                      Time.zone.local(next_phase[:start_date].year, next_phase[:start_date].month, next_phase[:start_date].day)
                    end

    {
      current: current,
      next_name: next_phase&.fetch(:name, nil),
      next_start_at: next_start_at,
    }
  rescue StandardError
    { current: [], next_name: nil, next_start_at: nil }
  end
end
