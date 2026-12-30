# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Admin Settings Appearance' do
  %w(indigo golden_amber verdant_canopy blossom_sky).each do |color|
    it "saves and renders the Classic #{color} palette" do
      sign_in Fabricate(:admin_user)

      get admin_settings_appearance_path
      expect(response.parsed_body.css('#form_admin_settings_theme option').pluck('value')).to eq(%w(default classic))

      put admin_settings_appearance_path, params: { form_admin_settings: { theme: 'classic', theme_color: color } }
      expect(Setting.theme).to eq('classic')
      expect(Setting.theme_color).to eq(color)

      sign_out :user
      get root_path
      expect(response.parsed_body.at_css('html')['data-theme']).to eq('classic')
      expect(response.parsed_body.at_css('html')['data-theme-color']).to eq(color)
    end
  end

  %w(golden_amber verdant_canopy).each do |color|
    it "preselects and normalizes legacy #{color} on save" do
      sign_in Fabricate(:admin_user)
      Setting.theme = color

      get admin_settings_appearance_path
      expect(response.parsed_body.at_css('#form_admin_settings_theme option[selected]')['value']).to eq('classic')
      expect(response.parsed_body.css('input[type="radio"][name$="[theme_color]"]').pluck('value')).to eq(%w(indigo golden_amber verdant_canopy blossom_sky))
      expect(response.parsed_body.at_css('input[name$="[theme_color]"][checked]')['value']).to eq(color)

      put admin_settings_appearance_path, params: { form_admin_settings: { theme: 'classic', theme_color: color } }
      expect(Setting.theme).to eq('classic')
      expect(Setting.theme_color).to eq(color)
    end
  end
end
