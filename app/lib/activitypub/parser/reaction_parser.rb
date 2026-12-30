# frozen_string_literal: true

class ActivityPub::Parser::ReactionParser
  include JsonLdHelper

  ParsedReaction = Data.define(:name, :custom_emoji)
  RateLimitIdentity = Data.define(:id)

  def initialize(json, account)
    @json = json
    @account = account
  end

  def parse(fetch: true)
    value = reaction_value
    return if value.blank? || !value.is_a?(String)

    return ParsedReaction.new(name: value, custom_emoji: nil) if ReactionValidator::SUPPORTED_EMOJIS.include?(value)

    shortcode = value.start_with?(':') && value.end_with?(':') ? value[1...-1] : value
    return unless shortcode.length <= CustomEmoji::MAX_SHORTCODE_SIZE && CustomEmoji::SHORTCODE_ONLY_RE.match?(shortcode)

    emoji = CustomEmoji.find_by(shortcode: shortcode, domain: @account.domain)
    emoji = find_or_create_custom_emoji(shortcode, emoji) if fetch
    ParsedReaction.new(name: shortcode, custom_emoji: emoji) if emoji
  end

  private

  def reaction_value
    @json['_misskey_reaction'].presence || @json['content'].presence
  end

  def find_or_create_custom_emoji(shortcode, emoji)
    raw_emoji = as_array(@json['tag']).find do |tag|
      next false unless tag.is_a?(Hash) && equals_or_includes?(tag['type'], 'Emoji')

      ActivityPub::Parser::CustomEmojiParser.new(tag).shortcode == shortcode
    end

    return emoji if raw_emoji.nil?

    parser = ActivityPub::Parser::CustomEmojiParser.new(raw_emoji)
    return emoji if parser.image_remote_url.blank?

    emoji ||= CustomEmoji.new(domain: @account.domain, shortcode: shortcode, uri: parser.uri)
    return emoji if emoji.persisted? && emoji.image_remote_url == parser.image_remote_url

    unless remote_emoji_download_allowed?
      return emoji if emoji.persisted?

      return
    end

    emoji.image_remote_url = parser.image_remote_url
    emoji.save
    emoji if emoji.persisted?
  rescue Seahorse::Client::NetworkingError => e
    Rails.logger.warn "Error storing reaction emoji: #{e}"
    emoji
  end

  def remote_emoji_download_allowed?
    return @remote_emoji_download_allowed if instance_variable_defined?(:@remote_emoji_download_allowed)

    identity = RateLimitIdentity.new("remote-reaction-emoji:#{@account.domain.presence || 'local'}")
    RateLimiter.new(identity, family: :remote_reaction_emoji_downloads).record!
    @remote_emoji_download_allowed = true
  rescue Mastodon::RateLimitExceededError
    @remote_emoji_download_allowed = false
  end
end
