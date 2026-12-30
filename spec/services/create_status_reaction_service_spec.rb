# frozen_string_literal: true

require 'rails_helper'

RSpec.describe CreateStatusReactionService do
  subject(:create_reaction) { described_class.new.call(reactor, status, name: '👍') }

  let(:reactor) { Fabricate(:account) }
  let(:status) { Fabricate(:status) }

  it 'federates each distinct reaction once' do
    described_class.new.call(reactor, status, name: '👎')
    create_reaction
    described_class.new.call(reactor, status, name: '👍')
    payloads = ActivityPub::RawDistributionWorker.jobs.map { |job| JSON.parse(job['args'].first) }

    expect(payloads.pluck('type')).to eq(%w(EmojiReact EmojiReact))
    expect(payloads.pluck('content')).to eq(%w(👎 👍))
    expect(payloads.first.fetch('@context')).to include(a_hash_including('EmojiReact' => 'http://litepub.social/ns#EmojiReact'))
  end

  context 'with a Like-only author domain' do
    let(:status) { Fabricate(:status, account: Fabricate(:account, domain: 'like.example')) }

    it 'uses the Misskey fallback' do
      ReactionDomainCapability.observe!('like.example', :like)
      expect(create_reaction).to be_activity_type_like
    end
  end
end
