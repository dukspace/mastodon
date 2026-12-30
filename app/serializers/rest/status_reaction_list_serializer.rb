# frozen_string_literal: true

class REST::StatusReactionListSerializer < REST::StatusReactionSerializer
  attribute :account_ids
  has_many :accounts, serializer: REST::AccountSerializer

  def name
    instance_options[:pleroma] ? object.canonical_name : object.name
  end

  def accounts
    @accounts ||= instance_options[:groups].fetch(object.canonical_name).map(&:account)
  end

  def account_ids
    accounts.map { |account| account.id.to_s }
  end

  def count
    accounts.size
  end

  def me
    accounts.include?(current_user&.account)
  end
end
