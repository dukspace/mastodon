# frozen_string_literal: true

require 'rails_helper'

RSpec.describe StatusReaction do
  it 'limits local accounts to ten different emoji per status' do
    status = Fabricate(:status)
    account = Fabricate(:account)
    %w(👍🏽 👩🏽‍💻 ❤️ 👎 😀 😁 😆 😅 😂 🤣).each { |name| described_class.create!(status: status, account: account, name: name) }

    expect(described_class.new(status: status, account: account, name: '👍')).to_not be_valid
    expect(described_class.new(status: status, account: Fabricate(:account), name: '👍')).to be_valid
  end

  describe '.identity' do
    it 'normalizes inline and separate domains without altering the shortcode' do
      emoji = Fabricate(:custom_emoji, shortcode: 'Blob', domain: 'remote.example')

      expect(described_class.identity('Blob@Remote.Example')).to eq(name: 'Blob', custom_emoji: emoji)
      expect(described_class.identity(':Blob:', ' Remote.Example ')).to eq(name: 'Blob', custom_emoji: emoji)
    end
  end

  describe '.summaries_for' do
    let(:status) { Fabricate(:status) }
    let(:viewer) { Fabricate(:account) }

    before do
      described_class.create!(status: status, account: viewer, name: '👍')
      described_class.create!(status: status, account: Fabricate(:account), name: '👍')
      described_class.create!(status: status, account: Fabricate(:account), name: '👎')
    end

    it 'groups by reaction and annotates the viewer selection' do
      summaries = described_class.summaries_for([status.id], viewer).fetch(status.id)

      expect(summaries.map { |reaction| [reaction.name, reaction.count.to_i, reaction.me] })
        .to eq([['👍', 2, true], ['👎', 1, false]])
    end
  end
end
