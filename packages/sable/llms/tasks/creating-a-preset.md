# Task: create a preset from inspiration

A preset is a versioned design input: Sable theme values, font requirements,
design guidance, and optional attributed observations. It is reusable across
products. It does not encode a reference site's content or page structure.

Use the agent's `inspire` mode with images, URLs, a description, or a combination.
Inspect the actual supplied evidence. Record typography relationships, surface
contrast, spacing, shape, imagery treatment, and observed motion. Label each
reference decision as measured, estimated, derived, or user-edited. A screenshot
cannot establish animation timing, hidden behavior, or an unseen responsive state.

Choose an original direction suitable for the user's future product. Map that
direction onto the installed Sable token vocabulary. Preserve readable semantic
roles and supported control behavior rather than recoloring every primitive
independently. Load fonts through the consuming project's font setup.
`fonts.display` sets every `text-display-*` tier and `text-heading-1` to `-4`,
so it reaches PageHeader and SectionHeader titles too, not only a hero.
Leave it unset to keep headings in `fonts.sans`. Choose the faces by these
rules (`sable docs typography`): one family can carry the whole product, and
that is the default. `fonts.sans` sets everything people read, so pick a text
face with a generous x-height that stays clear at 12 to 15px, not a face drawn
for headlines. Add `fonts.display` only when it contrasts clearly with the sans
(a serif over a sans, a wide grotesque over a neutral one); a near-twin looks
like a mismatch. Where a family ships Text and Display cuts or an optical-size
axis, put the Text cut in `fonts.sans` and the Display cut in `fonts.display`.
Load only the weights the tiers use: 400, 500 (labels: buttons, tabs, nav) and 600, plus
whatever weight the preset gives its display tiers. Page widths
are optional: set `page-inset` and the `region-*` caps (`form`, `feed`, `content`,
`wide`, `full`) in `tokens.shared` only when the direction calls for a different
page proportion, and keep each cap's role.

Overall type size is one token. Sable's scale is built on a 16px base;
`type-base` in `tokens.shared` rebuilds every page tier at another base, keeping
their ratios, and spacing follows because the rhythm is derived from body size. It
is the base of the scale, not the size of UI text: at 16, table cells are already
13px, and 13 or 14 puts them near 11px. So a dense or technical direction (a
tracker, a console, "like Linear") comes from row heights and the Workspace
register, not from a lower base
([setting-a-direction.md](./setting-a-direction.md)). Don't rescale the root
font-size, and don't override tiers one by one to the same end. Retune a single
tier only when that tier's role changes. Inside a Workspace the chrome already
uses its own compact `ui-*` tiers.

```bash
pnpm exec sable preset --template
pnpm exec sable preset --check .sable/presets/clay.json --json
pnpm exec sable preset --css .sable/presets/clay.json
```

The template starts from a complete Sable theme snapshot. Give it a unique ID and
label; author its tokens, direction, and reference observations. Avoid IDs of
bundled themes. Save the record at `.sable/presets/<id>.json`. Advance `revision`
when changing a shared record; keep earlier revisions when reproducibility matters.

Preview using real Sable components or import the JSON in Canvas. Inspect both
light and dark modes and test long text, focus, disabled controls, floating
surfaces, and errors. Token validation checks the contract and safe CSS structure;
rendered review establishes contrast, coherence, and suitability.

A reference can depart from a foundation rule: a pure black page, grey
neutrals under a bright brand colour, a display face used for body copy. Follow
the reference, since matching it is the task, and list each departure in the
preset's `direction` with what the foundation would do instead, so the user can
choose (`sable docs craft-review`).

Colour values follow `sable docs color`. Three of its rules are decided here, in
the preset, and no check catches them:

- **Neutrals lean toward the brand hue.** Give `background`, `card`, `muted`,
  `border` and `foreground` a little of the primary's hue rather than pure grey:
  warm with a warm brand, cool with a cool one. In OKLCH that is a chroma of
  roughly 0.003 to 0.02 at the brand's hue. An ink-black or white primary has no
  hue to lean to; take the hue from the direction's one colour instead. The
  generated `neutral` family is mixed from `background` and `foreground`, so it
  follows.
- **Dark mode is authored.** The dark `background` is a dark grey, never
  `#000`: the bundled themes sit between 14% and 22% lightness. `card` is
  lighter than `background` and `popover` lighter than `card`. Keep a brand or
  status colour's hue and chroma and move its lightness; do not desaturate it to
  calm it. The label check and the `-mark` tokens, both below, hold legibility.
- **Shadows take the ink.** The template's light shadow ladder is cast in
  `var(--shadow-tint)`, derived from `foreground`, so tinted ink gives tinted
  shadows with nothing to set. Keep that reference when you retune the ladder. Set `theme-shadow-color` in `tokens.shared` only when the shadow should be
  a different colour from the ink. A preset that writes its own
  `theme-shadow-*` ladder chooses its colours there.

`--check` also measures the label on every filled role against its `-foreground`,
in both modes: the brand fills `primary`, `sidebar-primary` and `highlight`, and the
status fills `destructive`, `success`, `tone-warning` and `tone-info`. A label must
clear 4.5:1 and APCA Lc 60, because a pair can pass the ratio and still read muddy
(dark ink on a bright red-orange). A failing pair stops the check with
`ERR_PRESET_CONTRAST` and the nearest pair that reads, with the fill's lightness
moved and its hue kept. A fill keeps the ink its light-mode colour takes, so a
colour with a white label keeps white in dark mode and its fill comes down to meet
it. Offer that pair to the user.

A fill lowered for its label can be too dark to draw with. The same `primary`
would be the ring of a chosen radio, the edge of a selected card, a switch track
and the filled part of a meter, and at 46% lightness a teal is about 2.5:1 on a
dark card where a control's edge needs 3:1. So when you darken a dark-mode
`primary`, think of the mark as well: `primary-mark` is the brand as a line, dot,
ring or bar. Left unset it follows `primary`, and in dark mode Sable lifts it to
58% lightness when `primary` is darker than that, which clears 3:1 for
nearly any hue on a `muted` up to about 27%. Set `theme-primary-mark` in `tokens.dark` when your dark surfaces are
lighter, or when you want a livelier colour than the lift gives, such as the
brand's own lighter step. In light mode it is `primary` as written, so a pale
brand with a dark label (a yellow) needs a deeper `theme-primary-mark` in
`tokens.light`.

`--check` measures it at 3:1 on `background`, `card` and `muted` in both modes and
stops with `ERR_PRESET_PRIMARY_MARK` and a value that passes. The fix never moves
the brand fill, so there is no exception to record.

The brand as text has its own token too. `text-primary`, for a link or a current
title, reads `primary-text`: your `primary` where it already reads, otherwise the
same hue lifted in dark mode or deepened in light mode. `--check` holds it to
4.5:1 on the same three surfaces and stops with `ERR_PRESET_PRIMARY_TEXT` and a
value for `theme-primary-text`, which you can also set to choose the colour yourself.

```json
"dark": { "primary": "oklch(46% 0.077 208)", "primary-foreground": "oklch(98% 0.008 208)", "theme-primary-mark": "oklch(66% 0.09 208)" }
```

Each status colour has two tokens. The fill (`destructive`) carries its label;
`destructive-text` is the same colour drawn on a surface, and `text-destructive`,
`border-destructive` and `ring-destructive` read it. In dark mode the two usually
differ: a saturated fill low enough for white, and a lighter text value that reads
on a dark card. Author both; lowering the fill never darkens the page's error text.
If the user chose the failing pair on purpose (a brand book, a reference to match),
keep it and record the decision in the preset rather than overriding it:

```json
"exceptions": [{ "rule": "label-contrast", "mode": "dark", "token": "primary", "reason": "Brand book specifies dark ink on the bright fill." }]
```

An accepted pair is reported with its reason on every check; it is never silent.

A direction with a material Sable does not have, such as a brushed metal or a
felt, carries it in `appTokens`: the app's own names, `app-<material>-<part>`,
with a value for `light` and for `dark`, and `shared` for what is the same in
both. A value may hold a gradient, refer to Sable's tokens or other app tokens, or
embed a texture as a quoted `url("data:image/svg+xml,…")`. They compile into the
same rules as the theme, so switching preset or mode swaps them, and a second
preset that sets the same names restyles the same surface. `--check` requires
both modes and warns when an `-ink` reads under 4.5:1 on its `-ground`
(`sable docs building-an-expressive-surface`).

```json
"appTokens": {
	"light": { "app-metal-edge": "oklch(100% 0 0 / 0.75)", "app-metal-ink": "oklch(28% 0.01 250)" },
	"dark": { "app-metal-edge": "oklch(100% 0 0 / 0.13)", "app-metal-ink": "oklch(93% 0.005 250)" }
}
```

Canvas's Export view downloads this same format with resolved theme values and
the current customizations. Enter a name and design guidance, save the JSON, and
place it in the target project. The browser cannot write into that project for
the agent. An imported preset can be edited and downloaded as a new revision.

Deliver the preset, its component preview, fonts to load, and any unverified
observations. Stop before building a full product. The next step is a concrete
`build <idea> using <preset file>` request, described in
[building-with-sable.md](./building-with-sable.md) and
[using-presets.md](./using-presets.md).
