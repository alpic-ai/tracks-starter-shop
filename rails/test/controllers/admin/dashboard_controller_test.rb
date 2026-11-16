require "test_helper"

class Admin::DashboardControllerTest < ActionDispatch::IntegrationTest
  test "asks for the password" do
    get admin_root_path
    assert_response :unauthorized

    get admin_root_path, headers: { "Authorization" => ActionController::HttpAuthentication::Basic.encode_credentials("admin", "admin") }
    assert_response :success
  end
end
