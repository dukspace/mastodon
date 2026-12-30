# Blossom Sky

Blossom Sky (벚꽃 하늘) uses white cards on a cool gray background in light mode and slate cards on a darker navy background in dark mode. Search, the composer field and the Home header share a neutral surface in the [Classic 4.x layout](CLASSIC_4X_THEME.md).

Sky blue marks links, mentions, hashtags and saved bookmarks. Sakura pink highlights the Publish button, favourite stars and rich-text chips. A soft pink wash marks the active navigation item and appears on hover.

Under **Preferences → Appearance**, choose **Mastodon Classic (4.x)** as the site theme and **Blossom Sky** as the theme color. Administrators can set the same combination under **Administration → Appearance**.

## Palette and contrast

The `blossom_sky` preset in `app/javascript/styles/classic.scss` builds on the shared Classic styles. Auto follows the system color scheme. High contrast strengthens dividers and changes the Publish background to deep berry in light mode and pale pink in dark mode.

The ratios below compare text, links and active favourites with the timeline surface. Publish ratios compare the label with its button in normal and high contrast modes.

| Scheme | Timeline  | Primary text | Secondary text |    Link | Favourite | Publish | Publish (high contrast) |
| ------ | --------- | -----------: | -------------: | ------: | --------: | ------: | ----------------------: |
| Light  | `#ffffff` |     15.740:1 |        7.091:1 | 5.396:1 |   5.654:1 | 5.654:1 |                 7.406:1 |
| Dark   | `#1c2331` |     14.010:1 |        8.923:1 | 9.405:1 |   8.286:1 | 9.542:1 |                11.709:1 |

Rich text on its own background measures 8.505:1 in light mode and 9.817:1 in dark mode. These ratios cover the listed states only.

## Local preview

Run `bin/dev` in a configured development container and open <http://localhost:3000>. Save the preset, then switch between light and dark modes and toggle high contrast. The page should have `data-theme="classic"` and `data-theme-color="blossom_sky"`.
