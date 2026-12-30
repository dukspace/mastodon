# frozen_string_literal: true

class ActivityPub::Activity::Like < ActivityPub::Activity
  def perform
    original_status = status_from_uri(object_uri)

    return if original_status.nil? || !reaction_allowed_for_status?(original_status) || delete_arrived_first?(@json['id'])

    parsed_reaction = ActivityPub::Parser::ReactionParser.new(@json, @account).parse
    return store_reaction(original_status, parsed_reaction) if parsed_reaction
    return unless original_status.account.local?

    favourite = original_status.favourites.find_or_create_by!(account: @account)
    favourite.status_reaction&.update!(favourite: nil)
    LocalNotificationWorker.perform_async(original_status.account_id, favourite.id, 'Favourite', 'favourite', {})
    Trends.statuses.register(original_status)
  end

  private

  def store_reaction(status, parsed_reaction)
    reaction = CreateStatusReactionService.new.call(
      @account,
      status,
      name: parsed_reaction.name,
      domain: parsed_reaction.custom_emoji&.domain,
      activity_type: :like,
      activity_uri: @json['id'],
      authorize: false,
      federate: false,
      notify: true
    ) do
      if status.account.local? && @json['_misskey_reaction'].present?
        favourite = status.favourites.find_or_create_by!(account: @account)
        favourite if favourite.previously_new_record?
      end
    end

    return unless reaction.previously_new_record? && reaction.favourite_id

    LocalNotificationWorker.perform_async(status.account_id, reaction.favourite_id, 'Favourite', 'favourite', { 'status_reaction_id' => reaction.id })
  end
end
