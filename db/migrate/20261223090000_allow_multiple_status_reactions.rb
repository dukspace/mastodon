# frozen_string_literal: true

class AllowMultipleStatusReactions < ActiveRecord::Migration[8.1]
  disable_ddl_transaction!

  def up
    add_index :status_reactions, [:status_id, :account_id], name: :index_status_reactions_by_status_account, algorithm: :concurrently
    add_index :status_reactions, [:status_id, :account_id, :name], unique: true, where: 'custom_emoji_id IS NULL', name: :index_unique_unicode_status_reactions, algorithm: :concurrently
    add_index :status_reactions, [:status_id, :account_id, :name, :custom_emoji_id], unique: true, where: 'custom_emoji_id IS NOT NULL', name: :index_unique_custom_status_reactions, algorithm: :concurrently
    remove_index :status_reactions, name: :index_status_reactions_on_status_id_and_account_id, algorithm: :concurrently
  end

  def down
    add_index :status_reactions, [:status_id, :account_id], unique: true, name: :index_status_reactions_on_status_id_and_account_id, algorithm: :concurrently
    remove_index :status_reactions, name: :index_unique_custom_status_reactions, algorithm: :concurrently
    remove_index :status_reactions, name: :index_unique_unicode_status_reactions, algorithm: :concurrently
    remove_index :status_reactions, name: :index_status_reactions_by_status_account, algorithm: :concurrently
  end
end
