# frozen_string_literal: true

class AuthController < ApplicationController
  skip_before_action :require_passcode

  def new
    redirect_to calendar_path if passcode_verified?
  end

  def create
    expected = ENV.fetch("APP_PASSCODE", "changeme")
    submitted = params[:passcode].to_s

    if submitted == expected
      cookies.signed.permanent[:passcode_verified] = { value: true, httponly: true }
      redirect_to calendar_path, notice: "Access granted"
    else
      flash.now[:alert] = "Incorrect passcode"
      render :new, status: :unprocessable_entity
    end
  end

  def destroy
    cookies.delete(:passcode_verified)
    redirect_to auth_path, notice: "Logged out"
  end
end
