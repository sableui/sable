# Task: building a page (page register)

Marketing, docs, settings, a feed, a dashboard: anything whose primary interaction
is reading and navigating. This is the default register, and this guide is its
mechanics. What strong screens do is in
[designing-an-app.md](./designing-an-app.md) and
[building-a-marketing-site.md](./building-a-marketing-site.md). An editor, a canvas
app, or a records workspace where people work through items with the selected one
open beside the list is [building-a-tool.md](./building-a-tool.md).

## The core

- **Compose from the brief.** `sable pattern --list` offers complete compositions
  with imports. A pattern is a worked example of one direction: take its anatomy
  where the information architecture fits, and let your direction decide what
  leads, the device and the material. Otherwise compose layout primitives and
  semantic HTML, and record why.
- **Width by what the person does, per route.** `<Region max>`: `form` to fill in,
  `feed` for one stream, `content` for a record or settings, `wide` to compare
  rows and charts, fluid for panes and boards. Text is capped by line length
  inside it. Never one global `max-width`.
- **Type by role, always the paired utility:** `text-display-*` a hero,
  `text-heading-*` the document outline, `text-title-*` a card or panel's title,
  `text-body-*` sentences, `text-label-*` controls and headers, `text-num-*`
  figures people read, `text-mono-*` machine identifiers.
- **Space in steps.** `gap` on Stack, Row and Grid counts 8px steps. One step from a
  title to its description, one or two lines between groups, three or more between
  sections.
- **Colour by role,** ink always paired with its surface (`bg-card
  text-card-foreground`), and never the only signal.
- **One `h1` a route,** and a real phone layout. A kiosk, a TV or a slide is the same
  design at another scale: `data-screen` on `<html>`.

## When to read the rest

- **Layout, in the order it matters**: writing the shell and the first page.
- **Choosing a width**: filling the brief's width column, or a page that looks
  stretched or cramped.
- **Columns and rhythm**: content that lines up across rows and columns.
- **Typography**: unsure which tier a piece of text takes.
- **Screens at other distances**: a kiosk, TV, handheld console or slide.
- **Colour: role, not appearance**: a surface that is not `bg-background` or
  `bg-card`, or tags, avatars and legends that need colours of their own.
- **The traps**: once, before the first review.
- **Verify**: the lint and what it covers.
- **Read next**: the reference behind these rules.

## Layout, in the order it matters

```tsx
<AppShell header={<AppHeader title="…" />} sidebar={<Sidebar>…</Sidebar>}>
  <Region max="content">          {/* width capped BY ROLE, never globally */}
    <PageHeader title="Invoices" description="…" actions={<Button>Export</Button>} />
    <Stack gap={3}>                {/* gap counts 8px rhythm units, not pixels */}
      …
    </Stack>
  </Region>
</AppShell>
```

- **Never a global `max-width`.** Width is chosen per route by what the person
  does there (below). A form region is narrow because a 700px text input is
  harder to use, not more generous.
- **Measure ≠ width.** Cap prose line length in `ch` (`--measure-prose`)
  independently of the region's layout width.
- **The 12-column grid lives *inside* a region**, for genuinely multi-column
  content. A column span is not a page width.
- **Chrome is off the grid.** `Sidebar` and rails are fixed-width, outside the
  content grid.

## Choosing a width

Pick each route's `max` by what the person mainly does on it:

| They mainly… | `max` | Why |
|---|---|---|
| read long text | `prose` on the text, inside `content` | line length sets readability: cap the text, not the page |
| fill in a form | `form` | narrow fields are faster to scan and fill |
| scroll one stream | `feed` | one column, one eye path |
| review one record, or settings | `content` | labels stay close to their values |
| scan and compare rows, cards or charts | `wide` | room for columns without stretching the gaps between them |
| work across panes, a board, an editor or a map | omit it (fluid), or `full` | the extra width goes to the parts that use it |

- **Go fluid only when a flexible part uses the space**: a table's main column,
  a canvas, a board, a reading pane. If extra width only widens the gaps between
  fixed columns (a date drifting away from its subject), cap it.
- **In a fluid page, cap text by line length** (`--measure-prose`, or
  `Center max="prose"`), not by page width.
- **Sibling routes in one nav share a width**, so the header doesn't jump as
  people move between them. A detail view may differ.
- **`full` is the largest cap, not edge to edge.** It keeps the page inset;
  `bleed` is edge to edge.
- **A cap is a ceiling.** It applies only once the viewport minus app chrome is
  wider than it: beside a 256px sidebar, `wide` (1280px) starts at about 1536px,
  so at 1440px `wide`, `full` and fluid look the same. Judge widths at 1920px and
  2560px, and record each route's width and reason in the brief.
- **A product's widths belong in its theme.** A preset may set `page-inset` and
  `region-*` (`form`, `feed`, `content`, `wide`, `full`) in `tokens.shared`
  (a copy in `light` or `dark` wins over it); keep the role names and change
  the values.

## Columns and rhythm

- **Flex or grid.** One direction is `Stack` (column) or `Row` (row). Content
  that has to line up across rows *and* columns is `Grid`/`Columns`. A card's
  single column is a `Stack`, never a one-track grid.
- **Columns are a choice per route.** Record it in the brief next to the width:
  which content spans which of the 12 columns, and where it folds
  (`<Col span={{ base: 12, lg: 8 }}>`). The grid does not fold on its own. A
  route that is one reading measure has no columns, and the brief says so.
- **Vertical space is measured in lines.** The baseline is one line of body
  text split into steps (8px at the default type). Gap numbers on `Stack`/
  `Row`/`Grid` are steps; in Tailwind, even steps (`gap-4`, `py-6`, `mt-12`)
  are whole steps and odd ones (`py-3`, `gap-5`) are half a step. Title to
  description is one step, between groups one to two lines, between sections
  three or more.
- **It is a rhythm, not a lock.** A card with a button or a code block is as
  tall as its content. Keep the spacing between blocks in steps and let
  components be; never pad or nudge them to pin text to lines.

## Typography: pick the tier by ROLE, not by size

| tier | for | not |
|---|---|---|
| `text-display-*` | a hero, one per view at most | page titles — that is `heading-1` |
| `text-heading-1..4` | the document outline; pick by depth | size — if it belongs in a table of contents it is a heading |
| `text-title-*` | a *component's* title: card, dialog, panel section | a heading tier — a card title is not part of the page outline |
| `text-body-*` | prose you read a sentence of | labels |
| `text-label-*` | field labels, column headers, button text | body at the same size |
| `text-caption` | metadata *beneath* something | `text-overline`, which sits *above* and categorises |
| `text-num-*` | numbers people read: money, counts, metrics, table amounts (text face, tabular figures); `-2xl` for the one figure a screen is for | `text-mono-*`, which is for machine identifiers and code |

Always the paired utility. Never `text-sm font-medium` — CI rejects it.

## Screens at other distances: phone, kiosk, TV, slide

A phone in the hand, a desk monitor, a kiosk, a TV and a projected slide are
one design read from different distances. The rules do not change: tiers by
role, spacing in steps, controls on the ladder. The scale does, and it is one
attribute on `<html>`:

```html
<html data-screen="tv">
```

| screen | `data-screen` | scale | body-md | default control | how it is driven |
|---|---|---|---|---|---|
| phone, tablet, handheld console | none | 1 | 15px | 40px (44 touch floor) | touch, thumbs, a gamepad |
| desk monitor, laptop | none | 1 | 15px | 40px | pointer and keyboard |
| kiosk, counter or wall touchscreen | `kiosk` | 1.25 | 18.75px | 50px | touch at arm's length, standing |
| TV, lobby or dashboard display | `tv` | 1.5 | 22.5px | 60px | a remote or gamepad, three metres away |
| projected slide | `presentation` | 2 | 30px | 80px | a presenter; the room only reads |

`--screen-scale` multiplies every page type tier, the baseline step and
spacing that derive from them, the control ladder with its gaps and bar
heights, and the named width caps (`<Region max="wide">`, `Center`, `Page`).
So a `gap-4`, a `p-6`, a `text-heading-1`, a `Button` and the column they sit
in all grow together and keep the proportions they have at a desk. It multiplies the type
base instead of replacing it: a preset on a 14px base is 21px on a TV. For a
distance in between, set `--screen-scale` yourself on the `data-screen`
element (`<html data-screen="tv" style="--screen-scale: 1.75">`).

What does not follow, and what to do about it:

- **Widths written in px or rem**: a sidebar, a fixed column, a custom length
  in `max`, a `max-w-(--region-wide)` class written by hand. Use the named
  `max` on `Region`, which follows the scale, or widen them for the screen.
  The page inset stays as the theme set it; a TV wants more (see below).
- **Tool chrome**: the `ui-*` tiers and tree geometry inside a Workspace are
  absolute px. A tool is a desk surface; do not put one on a TV.
- **A subtree**: on an element below `<html>` the type, spacing and ladder
  follow, and a menu or dialog portaled out of it does not. Put it on `<html>`
  and set it per route when one app serves two screens (a TV route and the
  phone controller beside it).
- **A viewport that is not 1920 wide**: the named scales assume a TV or kiosk
  that reports about 1920 CSS px. One that reports 3840 needs twice the scale.

What changes with the distance, beyond size:

- **Phone and tablet.** One column, the primary action within thumb reach,
  `BottomNav` and `SafeArea`, no hover. The default scale is already right: a
  finger gets the 44px floor on its own.
- **Handheld console.** A 7 to 8 inch panel that reports a desktop-width
  viewport draws desk type too small to read in the hand; start from `kiosk`
  and check it on the device. Everything is reachable by D-pad, in reading
  order, and focus is always visible.
- **Kiosk.** No hover, no keyboard, no small text links: every action is a
  control on the upper half of the ladder (`size="cta"` or larger). Nothing
  depends on scrolling far, and an idle screen returns to its start.
- **TV.** Fewer things per screen: a title, one focused group, one primary
  action. Focus moves by arrow keys and Enter and the ring is visible from
  the sofa. Keep content 5% in from every edge, since many sets crop it. Give
  an empty state real content: a waiting screen is most of what people see.
- **Slide.** One idea per screen and no controls. Display tiers earn their
  place here; body text stays under about six lines.

**Never** reach for a per-element multiplier (`calc(40px * var(--scale))`), a
`vw` font size, or browser zoom to make a screen readable from further away.
Sizes scaled one at a time drift apart: the screen comes out oversized on a
laptop and uneven on the TV.

Check it at its real size: `sable inspect <url> --widths 1920 --captures
.sable/review`, and look at the focus capture.

## Colour: role, not appearance

`accent`, `secondary` and `muted` are near-identical in most themes and are
chosen by what the surface *does*:

- `muted` — recessed and inert (a well, a disabled field, a zebra stripe)
- `secondary` — a control fill (something you can press)
- `accent` — a transient state (hover, selected, current)

Pick by appearance and it works in the Sable theme and breaks in Meridian. Every token's
intent, and what it gets confused with, is in
`llms/reference/token-intent.md`.

Ink is never chosen independently of its surface: `bg-card text-card-foreground`,
as a pair.

### More colour: the generated palette

When a page needs colour that is not a role (tags, avatars, project labels, a
chart legend, illustration), reach for the generated palette, not hex and not a
theme's own ramp. Every theme has `neutral`, `red`, `orange`, `yellow`,
`green`, `teal`, `blue`, `purple` and `pink` (50–950), plus a scale under
every tone (`tone-1-100`, `success-700`). Each family leans toward the brand, so
the set belongs to the theme, and neutral is the theme's own page-to-ink ramp.

- On a component, the family is the tone: `<Badge tone="teal">Research</Badge>`,
  `<Pill tone="blue">`, `<StatusDot tone="pink" />`. A family is a category with
  no meaning attached; a status is still `success`, `warning` or `destructive`.
- On your own element, use the pairs: `bg-blue-100 text-blue-800` (a tag),
  `text-blue-700` (text on the page), `bg-blue-700 text-blue-50` (a solid
  fill), `border-blue-300` (a hairline). Steps follow the mode (a low step is
  always near the page), so these need no `dark:`.
- Surfaces, body text and actions still take roles. The palette never replaces
  `bg-card` or `bg-primary`.

The full reference is `llms/reference/token-intent.md` → Generated palette.

## The traps

- **A `Card` is a container, not a heading or a landmark.** If its title is the
  only heading in the region, render a real heading element.
- **One `h1` per route** — `PageHeader` renders it. A second breaks the outline a
  screen-reader user navigates by.
- **`AppHeader` is app chrome; `PageHeader` is content.** Route-specific actions
  in `AppHeader` persist onto routes where they mean nothing.
- **Tone is never the only signal.** Pair a tone with an icon or text; colour
  alone fails for colour-blind users.

## Verify

```bash
pnpm exec sable lint            # lints ./src; pass dirs to change (pnpm exec sable lint app components)
```

`sable-lint` ships with the package and reads the token vocabulary from the
`registry.json` of the version you installed, so it checks your app against your
exact tokens. It exits 1 on any violation. `--rules` explains each one; `--ignore
'<glob>'` skips a data/fixture layer, where a hex value is content rather than a
style. A rare, genuine exception takes an auditable
`// design-lint-disable-next-line <ruleId> -- <reason>`.

Then your own `tsc` and tests. (`pnpm design-lint && pnpm build:registry &&
pnpm test:run` are the *in-repo* gates — they only run inside the Sable repo.)

Then inspect the rendered page on desktop and mobile, operate its primary flow,
use the keyboard, and check reduced motion. Follow
[reviewing-a-design.md](./reviewing-a-design.md) for evidence and repair. Passing
source checks alone says nothing about hierarchy, story, or the resulting polish.

## Read next

- `sable pattern --list` — the current compositions
- `registry.json → layoutPrimitives` — full contracts plus the layout doctrine
- `DESIGN.md` — spacing, dimensions, shape, elevation, layering, motion
- `llms/reference/token-intent.md`
