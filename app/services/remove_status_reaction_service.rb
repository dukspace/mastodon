# frozen_string_literal: true

class RemoveStatusReactionService < BaseService
  include Payloadable

  def call(account, status, name:, domain: nil)
    reaction = StatusReaction.find_by!(account: account, status: status.proper, **StatusReaction.identity(name, domain))
    reaction.destroy!
    if account.local?
      payload = serialize_payload(reaction, ActivityPub::UndoStatusReactionSerializer)
      DistributeStatusReactionService.new.call(reaction, payload.to_json)
    end
    reaction
  end
end
