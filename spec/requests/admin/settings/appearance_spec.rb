# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Admin Settings Appearance' do
  it 'offers Classic as the site theme' do
    sign_in Fabricate(:admin_user)

    get admin_settings_appearance_path
    expect(response.parsed_body.at_css('option[value="classic"]').text).to eq('Mastodon Classic (4.x)')

    put admin_settings_appearance_path, params: { form_admin_settings: { theme: 'classic' } }
    expect(Setting.theme).to eq('classic')
  end
end
