class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  # Changes to the importmap will invalidate the etag for HTML responses
  stale_when_importmap_changes

  before_action :require_passcode

  private

  def require_passcode
    return if passcode_verified?

    redirect_to auth_path, alert: "Please enter the passcode to continue"
  end

  def passcode_verified?
    cookies.signed[:passcode_verified] == true
  end

  helper_method :passcode_verified?
end
