# Credits and license

Sable's original source is [MIT licensed](https://opensource.org/license/mit).
Third-party software, fonts, and trademarks retain their own terms.

## Software

Motion decision, performance and interruption guidance, and the review passes
for realistic data, layout stability and turning corrections into rules, were
adapted from [Emil Kowalski's skills](https://github.com/emilkowalski/skills)
as reference material. No external skill is installed or invoked. Copyright (c) 2026 Emil
Kowalski, MIT; the [license text](./third-party/emilkowalski-skills-LICENSE.txt)
ships with the package. Sable retains its own APIs, motion policies and tokens.

| Project | License | Role |
| --- | --- | --- |
| [Base UI](https://github.com/mui/base-ui) | MIT | Accessible behavior primitives |
| [Class Variance Authority](https://github.com/joe-bell/cva) | Apache-2.0 | Component variants |
| [clsx](https://github.com/lukeed/clsx) | MIT | Class composition |
| [date-fns](https://github.com/date-fns/date-fns) | MIT | Date helpers |
| [React DayPicker](https://github.com/gpbl/react-day-picker) | MIT | Calendar behavior |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge) | MIT | Class merging |
| [React](https://github.com/facebook/react) | MIT | Component runtime |
| [Reicon](https://github.com/dqev/reicon) | MIT | Default interface icons and bundled brand icons |
| [Konsta UI](https://github.com/konstaui/konsta) | MIT | Optional native controls for iOS prototypes |
| [Paper Shaders](https://github.com/paper-design/shaders) | Apache-2.0 | GradientArt's mesh and grain fragment shaders |

Library dependencies are external to Sable's library build and carry their
license notices in their distributions.

## Paper Shaders

GradientArt renders fragment shaders from `@paper-design/shaders` 0.0.81, a
dependency. Its vertex shader is adapted from that package's
`dist/vertex-shader.js` (outputs the two fragment shaders do not read are
removed) and lives in `src/components/gradient-art/renderer.ts`. Copyright 2026
Paper, "Powered by Paper Shaders" (https://shaders.paper.design); the license
and NOTICE are included as `third-party/paper-shaders-LICENSE.txt` and
`third-party/paper-shaders-NOTICE.txt`.

## Brand icons

The 23 bundled brand marks come from `reicon-brands` 1.0.2. Sable normalizes them
to a 24-unit grid and removes fixed colors. Copyright 2025 REICON; the complete
MIT notice is included in the package as `third-party/reicon-LICENSE.txt` and
available on this site as the [Reicon license](/licenses/reicon.txt).

The software license does not grant trademark rights. Follow each brand's usage
guidelines when displaying its mark.

## Fonts

Presets declare font stacks; applications load the font files. The featured
presets use Figtree, DM Mono, Instrument Sans, Geist Mono, Outfit, Playfair Display,
Roboto Mono, IBM Plex Mono, Inter, Instrument Serif, Work Sans, Albert Sans,
Unbounded, and Red Hat Mono. The documentation also offers Josefin Slab,
IBM Plex Sans, Martian Mono and Sora in its font picker. These families are
available through [Google Fonts](https://fonts.google.com/) under their respective
font licenses.

Self-hosted repository fonts retain adjacent OFL notices; include those notices
when redistributing the font files.
