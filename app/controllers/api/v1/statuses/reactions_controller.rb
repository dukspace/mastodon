# frozen_string_literal: true

class Api::V1::Statuses::ReactionsController < Api::V1::Statuses::BaseController
  before_action -> { authorize_if_got_token! :read, :'read:statuses' }, only: :index
  before_action -> { doorkeeper_authorize! :write, :'write:favourites' }, except: :index
  before_action :require_user!, except: :index

  override_rate_limit_headers :update, family: :reactions

  def index
    accounts = Account.without_suspended
    accounts = accounts.not_excluded_by_account(current_account) if current_account
    reactions = @status.proper.status_reactions.where(account: accounts)
    reactions = reactions.where(StatusReaction.identity(params[:id], params[:domain])) if params[:id]
    groups = reactions.includes(:custom_emoji, account: [:account_stat, :user]).order(:id).group_by(&:canonical_name)
    render json: groups.values.map(&:first), each_serializer: REST::StatusReactionListSerializer, groups: groups, pleroma: request.path_parameters[:pleroma]
  end

  def update
    CreateStatusReactionService.new.call(
      current_account,
      @status,
      name: params[:id],
      domain: params[:domain],
      with_rate_limit: true
    )
    render_status
  end

  def destroy
    authorize @status, :favourite?
    RemoveStatusReactionService.new.call(current_account, @status, name: params[:id], domain: params[:domain])
    render_status
  end

  private

  def render_status
    relationships = StatusRelationshipsPresenter.new([@status], current_account.id)
    render json: @status, serializer: REST::StatusSerializer, relationships: relationships
  end
end
