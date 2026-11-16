class Admin::EmailsController < Admin::BaseController
  def index
    @emails = Email.newest_first
  end

  def show
    @email = Email.find(params[:id])
  end
end
