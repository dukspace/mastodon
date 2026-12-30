# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Settings Preferences Appearance' do
  it 'offers Classic and applies the selected theme to the page' do
    user = Fabricate(:user)
    sign_in user

    get settings_preferences_appearance_path
    expect(response.body).to include('Mastodon Classic (4.x)')

    put settings_preferences_appearance_path, params: { user: { settings_attributes: { theme: 'classic' } } }
    expect(user.reload.setting_theme).to eq('classic')

    get settings_preferences_appearance_path
    expect(response.parsed_body.at_css('html')['data-theme']).to eq('classic')
    expect(response.parsed_body.at_css('html')['data-theme-color']).to eq('indigo')
  end

  describe 'PUT /settings/preferences/appearance' do
    before { sign_in Fabricate(:user) }

    it 'gracefully handles invalid nested params' do
      put settings_preferences_appearance_path(user: 'invalid')

      expect(response)
        .to have_http_status(400)
    end
  end
end
