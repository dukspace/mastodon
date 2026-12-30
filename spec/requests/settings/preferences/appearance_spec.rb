# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Settings Preferences Appearance' do
  %w(indigo golden_amber verdant_canopy blossom_sky).each do |color|
    it "saves and renders the Classic #{color} palette" do
      user = Fabricate(:user)
      sign_in user

      get settings_preferences_appearance_path
      expect(response.parsed_body.css('#user_settings_attributes_theme option').pluck('value')).to eq(%w(default classic))

      put settings_preferences_appearance_path, params: { user: { settings_attributes: { theme: 'classic', 'web.theme_color': color } } }
      expect(user.reload.setting_theme).to eq('classic')
      expect(user.setting_theme_color).to eq(color)

      get settings_preferences_appearance_path
      expect(response.parsed_body.at_css('html')['data-theme']).to eq('classic')
      expect(response.parsed_body.at_css('html')['data-theme-color']).to eq(color)
    end
  end

  %w(golden_amber verdant_canopy).each do |color|
    it "preselects and normalizes legacy #{color} on save" do
      user = Fabricate(:user)
      sign_in user
      user.update!(settings_attributes: { theme: color })

      get settings_preferences_appearance_path
      expect(response.parsed_body.at_css('#user_settings_attributes_theme option[selected]')['value']).to eq('classic')
      expect(response.parsed_body.css('input[type="radio"][name$="[web.theme_color]"]').pluck('value')).to eq(%w(indigo golden_amber verdant_canopy blossom_sky))
      expect(response.parsed_body.at_css('input[name$="[web.theme_color]"][checked]')['value']).to eq(color)

      put settings_preferences_appearance_path, params: { user: { settings_attributes: { theme: 'classic', 'web.theme_color': color } } }
      expect(user.reload.setting_theme).to eq('classic')
      expect(user.setting_theme_color).to eq(color)
    end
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
