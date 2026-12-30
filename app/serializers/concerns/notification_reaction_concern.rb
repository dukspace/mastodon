# frozen_string_literal: true

module NotificationReactionConcern
  extend ActiveSupport::Concern

  included do
    has_one :reaction, serializer: REST::StatusReactionSerializer, if: :reaction?
    attribute :emoji, if: :reaction?
    attribute :emoji_url, if: :custom_reaction?
  end

  def reaction?
    object.reaction.present?
  end

  def custom_reaction?
    object.reaction&.custom?
  end

  def emoji
    object.reaction.display_name
  end

  def emoji_url
    full_asset_url(object.reaction.custom_emoji.image.url)
  end
end
