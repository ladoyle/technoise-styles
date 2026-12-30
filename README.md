# TechNoise Styles

The colors, type, spacing, font and logos shared by [technoise.dev](https://technoise.dev) and
[TechNoise Tools](https://github.com/ladoyle/technoise-tools). Page layouts, components, favicons and
social cards stay in each site.

| Import | Holds |
|---|---|
| `technoise-styles/fonts.css` | Inter, plus fallbacks sized to match it |
| `technoise-styles/tokens.css` | Colors, type, spacing and dark mode, as CSS custom properties |
| `technoise-styles/global.css` | Reset, page width, links, focus rings and buttons |
| `technoise-styles/brand/*.svg` | The logos |
| `technoise-styles/brand-mark` | `brandMark()`, which prepares a logo to be inlined |

## Use it in a site

```sh
npx npm@11 install github:ladoyle/technoise-styles#v1.0.0
```

```astro
---
import "technoise-styles/fonts.css";
import "technoise-styles/tokens.css";
import "technoise-styles/global.css";

import fontUrl from "technoise-styles/fonts/inter-latin-wght-normal.woff2?url";
import { brandMark } from "technoise-styles/brand-mark";
import fullSvg from "technoise-styles/brand/technoise-logo-full.svg?raw";
---
<link rel="preload" href={fontUrl} as="font" type="font/woff2" crossorigin />
```

## Change a style

1. Edit it here on a branch, run `npm test`, and raise the `version` in `package.json`.
2. Merge the pull request. `.github/workflows/release.yml` then tags it `v<version>` and lists it on
   the [releases page](https://github.com/ladoyle/technoise-styles/releases). Without a new version
   number, nothing is released.
3. In each site, run the install command above with the new tag and open a pull request.

Never move or delete a tag that a site has installed: release a new version instead.

A site keeps the version it installed until step 3, so nothing changes on a live site without a
review there. Renaming or removing a token breaks sites that use it, so raise the major version.

The logos repeat the token colors as plain hex, because an image file can't read the page's CSS. The
tests fail if the two stop matching.

The Inter font is under the SIL Open Font License, in `fonts/LICENSE`.
