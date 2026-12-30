# Verdant Canopy

Verdant Canopy gives Mastodon 5.0.4 forest and pale sage surfaces with leaf-green accents. It shares the [Classic 4.x layout](CLASSIC_4X_THEME.md), including Roboto, rounded-square avatars and a persistent composer at 1175 CSS pixels and wider for signed-in users. The advanced interface places the composer before the navigation rail. Narrow windows use the regular composer controls.

Under **Preferences → Appearance**, choose **Mastodon Classic (4.x)** as the site theme and **Verdant Canopy** as the theme color. Existing Verdant Canopy selections carry over automatically. Administrators can set it as the site default under **Administration → Appearance**. A personal selection takes precedence.

## Palette and contrast

The Verdant Canopy preset in `app/javascript/styles/classic.scss` supplies neutral and accent scales plus rich-text colors. The shared `mastodon/_classic_base.scss` maps these scales to the 5.0 surface, text, button and border tokens. Auto follows the system scheme. High contrast strengthens column borders and dividers.

Chrome measurements use primary, secondary, link and active favourite colors against the timeline surface. The Publish ratio uses white against `#2c6828` in both schemes. The same ratios apply with high contrast enabled.

| Scheme | Timeline  | Primary text | Secondary text |    Link | White Publish label | Favourite |
| ------ | --------- | -----------: | -------------: | ------: | ------------------: | --------: |
| Dark   | `#1d271f` |     13.045:1 |        8.186:1 | 9.273:1 |             6.735:1 |  10.654:1 |
| Light  | `#f5f8f2` |     14.382:1 |        5.957:1 | 6.284:1 |             6.735:1 |   4.693:1 |

These measurements cover normal and active states. Hover and disabled states need separate checks.

## Local preview

In a configured development container, run `bin/dev` and open <http://localhost:3000>. Save the theme and check both color schemes, high contrast and system fonts. Try resizing with a draft open and switching between the standard and advanced interfaces.

## Production deployment

After deploying the theme files, compile production assets and restart all
Mastodon processes:

```shell
RAILS_ENV=production bundle exec rails assets:precompile
```

No database migration is required. After restart, confirm that signed-out
visitors receive the administrator's site theme and that existing users keep
their personal theme choices.
