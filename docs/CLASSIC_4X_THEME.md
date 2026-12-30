# Mastodon Classic (4.x)

Choose **Mastodon Classic (4.x)** under **Preferences → Appearance → Site theme** and save. Administrators can set the site default under **Administration → Appearance**. A personal choice takes precedence.

Classic uses the Mastodon 5.0.4 web client with 4.x slate surfaces, neutral dividers, indigo buttons with white labels, gold favourites in dark mode and burnt orange favourites in light mode, Roboto, 8px avatar corners and tighter panel corners. System fonts, automatic or explicit light and dark modes, and high contrast follow the existing appearance settings.

[Golden Amber](GOLDEN_AMBER_THEME.md), [Verdant Canopy](VERDANT_CANOPY_THEME.md) and [Blossom Sky](BLOSSOM_SKY_THEME.md) share the Classic layout. The default Mastodon theme keeps its 5.0 navigation and composer.

## Contrast

Chrome measurements compare text, links and active favourites against the timeline. The button column compares the white Publish label against its button background.

| Scheme | Timeline  | Primary text | Secondary text |    Link | White Publish label | Favourite |
| ------ | --------- | -----------: | -------------: | ------: | ------------------: | --------: |
| Dark   | `#21212c` |     13.684:1 |        7.596:1 | 7.465:1 |             5.912:1 |  11.007:1 |
| Light  | `#ffffff` |     15.926:1 |        7.350:1 | 7.412:1 |             7.412:1 |   5.031:1 |

High contrast strengthens dividers and changes the dark Publish background from `#6147e6` to `#5638cc`, raising label contrast to 7.412:1. The light button already uses that shade. The favourite uses `#ffd230` on dark surfaces and `#bb4d00` on light surfaces.

## Desktop composition

At 1175 CSS pixels and wider, signed-in users get a persistent composer below Search and a profile strip. The composer is 275px wide in both layouts. The single-column timeline is up to 600px wide. The 280px navigation menu includes Home, Notifications, Favorites, Settings and Account. Use Account to view your profile or sign out. The advanced interface places the composer before the navigation rail and horizontally scrolling columns.

The left panel stays expanded on desktop. Press **N** to focus the composer. The right navigation panel can still collapse to an icon rail. Each account remembers its navigation setting separately for single-column and advanced layouts in this browser.

Reply, quote, edit and new post use the same form and draft state. Closing clears the composer after any discard confirmation. Narrowing the window restores the standard composer controls, including the minimized draft. Dedicated publishing pages keep their own form. Visitors and minimal pages keep the usual layout.

## Local preview

With the development database prepared, run `bin/dev` and sign in at http://localhost:3000. Save the theme, then try a reply and resize across 1175px and 760px. Check both navigation states, advanced columns, light and dark schemes, and high contrast. Switch back to Mastodon to compare the standard layout.

The Classic entry point `app/javascript/styles/classic.scss` loads the application styles and `mastodon/_classic_base.scss`. Select Indigo, Golden Amber, Verdant Canopy or Blossom Sky (`blossom_sky`) under **Theme color**. Rails sets `data-theme="classic"` and exposes the palette through `data-theme-color`. The helper in `mastodon/utils/theme.ts` selects the desktop layout in `features/ui/components/columns_area`. Keep the active favourite selector in `components/status/styles.module.scss` aligned with the Classic theme selector.
