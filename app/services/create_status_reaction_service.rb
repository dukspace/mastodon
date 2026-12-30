# frozen_string_literal: true

class CreateStatusReactionService < BaseService
  include Authorization
  include Payloadable

  def call(account, status, name:, domain: nil, activity_type: nil, activity_uri: nil, favourite: nil, authorize: true, federate: true, notify: true, with_rate_limit: false)
    status = status.reblog if status.reblog?
    authorize_with account, status, :favourite? if authorize

    identity = StatusReaction.identity(name, domain)
    raise ActiveRecord::RecordNotFound if identity[:custom_emoji]&.disabled? && identity[:custom_emoji].domain.nil?

    selected_type = activity_type&.to_sym || ReactionDomainCapability.preferred_for(status.account.domain)
    ReactionDomainCapability.observe!(account.domain, selected_type) if account.remote?

    reaction = StatusReaction.transaction do
      status.lock!
      attributes = identity.merge(account: account, status: status)
      existing = StatusReaction.find_by(attributes)
      next existing if existing

      favourite = yield if block_given?
      StatusReaction.create!(**attributes, activity_type: selected_type, activity_uri: activity_uri, favourite: favourite, rate_limit: with_rate_limit)
    end

    return reaction unless reaction.previously_new_record?

    if federate && account.local?
      payload = serialize_payload(reaction, ActivityPub::StatusReactionSerializer)
      DistributeStatusReactionService.new.call(reaction, payload.to_json)
    end

    notify_local_author(reaction) if notify && status.account.local? && status.account_id != account.id && favourite.nil?
    reaction
  end

  private

  def notify_local_author(reaction)
    NotifyService.new.call(reaction.status.account, :emoji_reaction, reaction.account, status_reaction: reaction)
  end
end
