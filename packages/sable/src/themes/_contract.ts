/**
 * The theme contract. Every Sable theme MUST define a value (light + dark) for
 * each semantic token below. Components reference ONLY these semantic roles —
 * never a theme's internal palette steps — which is what makes the system
 * re-themeable without touching component code.
 *
 * To author a new theme: copy `themes/sable/`, keep these token names, and
 * supply your own palette + values. See CONTRIBUTING.md → "Theme contract".
 */

export const SEMANTIC_TOKENS = [
	// Surfaces & text
	"background",
	"foreground",
	"card",
	"card-foreground",
	"popover",
	"popover-foreground",
	"muted",
	"muted-foreground",
	"border",
	// A visually-stronger structural divider — grid lines, table rules, section
	// separators — distinct from `border`, which is tuned for subtle chrome
	// (badge/input outlines). Same neutral ramp as `border`, pulled from a
	// higher-contrast step. See DESIGN.md / CONTRIBUTING.md → "Theme contract".
	"border-strong",
	"input",
	// The resting edge of a control whose outline IS the control — a checkbox,
	// a radio, an off switch track. Unlike `input` (a text field also has a fill
	// and a caret to find it by), nothing else marks these, so WCAG 1.4.11 holds
	// them to 3:1 on every surface. Gated in contrast.ts → NON_TEXT_PAIRS.
	"control-border",
	"ring",
	// Actions
	"primary",
	"primary-foreground",
	"secondary",
	"secondary-foreground",
	"accent",
	"accent-foreground",
	"destructive",
	"destructive-foreground",
	// Success — the positive-state counterpart to destructive (mirrors it 1:1).
	// Backed by caribbean-green; a SEPARATE token from the `tone-3`
	// post-type so success-as-state can be retuned without moving the post tone.
	"success",
	"success-foreground",
	// Tones (semantic — carry meaning, not decoration)
	"tone-3",
	"tone-2",
	"tone-1",
	"tone-info",
	"tone-warning",
	"highlight",
	// Tone ink — the legible text/icon color ON a tone fill. Theme-adaptive:
	// because a tone fill flips lightness with the mode (dark 600/700 in light
	// mode, lighter dark-tuned values in dark mode), its ink must flip too. These
	// let a component write `text-tone-1-foreground` — an intent token with
	// no palette name and no `dark:` variant — instead of naming palette steps.
	"tone-3-foreground",
	"tone-2-foreground",
	"tone-1-foreground",
	"tone-info-foreground",
	"tone-warning-foreground",
	"highlight-foreground",
	// Status text — a status colour drawn ON a surface: text, icons, borders,
	// rings. Separate from the fill because the two want different lightness in
	// dark mode: a solid fill sits low enough for a white label, while text and
	// marks must stay light enough to read on a dark card. `text-destructive`,
	// `border-destructive` and `ring-destructive` read these through Tailwind's
	// per-property colour namespaces (styles.css); only `bg-*` reads the fill.
	"destructive-text",
	"success-text",
	"tone-warning-text",
	"tone-info-text",
	// Overlay — a fixed, theme-independent dark surface for things that sit OVER
	// content rather than on a theme surface: modal/sheet scrims, media letterbox,
	// pills on imagery. `overlay-foreground` is its always-legible light ink.
	// Replaces ad-hoc `bg-black/50` + `text-white`.
	"overlay",
	"overlay-foreground",
	// Sidebar set
	"sidebar",
	"sidebar-foreground",
	"sidebar-primary",
	"sidebar-primary-foreground",
	"sidebar-accent",
	"sidebar-accent-foreground",
	"sidebar-border",
	"sidebar-ring",
] as const

export type SemanticToken = (typeof SEMANTIC_TOKENS)[number]

/**
 * Motion tokens (mode-independent). A theme MAY override these to retune its
 * motion feel; if omitted, the Sable theme's defaults apply. Components reference
 * them via `duration-(--motion-duration-*)` + the `ease-*` utilities, or — far
 * more often — via the named motion recipes (`motion-pop`, `motion-press`, …)
 * defined in styles.css. Every duration is multiplied by `--motion-scale`, the
 * single lever the reduced-motion policy and <MotionProvider> collapse to 0.
 * See DESIGN.md → Motion.
 */
export const MOTION_TOKENS = [
	"motion-scale",
	// Duration ladder (75/150/200/300/500) + semantic enter/exit
	"motion-duration-instant",
	"motion-duration-fast",
	"motion-duration-base",
	"motion-duration-slow",
	"motion-duration-slower",
	"motion-duration-enter",
	"motion-duration-exit",
	// Easings — standard/decelerate/emphasized are overshoot-free; spring/bounce
	// add a tasteful single overshoot (enter only).
	"motion-ease-standard",
	"motion-ease-decelerate",
	"motion-ease-emphasized",
	"motion-ease-spring",
	"motion-ease-bounce",
	"motion-ease-linear",
] as const

export type MotionToken = (typeof MOTION_TOKENS)[number]

/**
 * Radius tokens (mode-independent). A theme MAY override these to retune its
 * shape language (soft-square, rectilinear, full-pill, …); if omitted, the
 * Sable defaults apply (see styles.css → `@theme inline`, which bridges
 * each `--theme-radius-*` var to the `radius-*` Tailwind scale). Components
 * never reference these directly — they use the derived `rounded-*`
 * utilities.
 */
export const RADIUS_TOKENS = [
	"theme-radius-none",
	"theme-radius-xs",
	"theme-radius-sm",
	"theme-radius-md",
	"theme-radius-lg",
	"theme-radius-xl",
	"theme-radius-full",
] as const

export type RadiusToken = (typeof RADIUS_TOKENS)[number]

/**
 * Type-scale tokens (mode-independent). A theme MAY override these to retune
 * its typographic voice (weight, leading, tracking, and — for heading/display
 * tiers — size); if omitted, the Sable theme's defaults baked into styles.css's
 * paired `text-*` utilities apply. Additional body/label/caption/mono and size
 * hooks are advertised separately in TYPE_REFINEMENT_TOKENS: they are optional,
 * so a theme can retune its reading voice without duplicating every default.
 */
export const TYPE_SCALE_TOKENS = [
	// Display — the optional 4xl size hook lives in TYPE_REFINEMENT_TOKENS.
	"type-display-4xl-weight",
	"type-display-4xl-leading",
	"type-display-4xl-tracking",
	"type-display-3xl-size",
	"type-display-3xl-weight",
	"type-display-3xl-leading",
	"type-display-3xl-tracking",
	"type-display-2xl-size",
	"type-display-2xl-weight",
	"type-display-2xl-leading",
	"type-display-2xl-tracking",
	"type-display-xl-size",
	"type-display-xl-weight",
	"type-display-xl-leading",
	"type-display-xl-tracking",
	"type-display-lg-size",
	"type-display-lg-weight",
	"type-display-lg-leading",
	"type-display-lg-tracking",
	// Heading — one shared weight; size/leading/tracking per tier.
	"type-heading-weight",
	"type-heading-1-size",
	"type-heading-1-leading",
	"type-heading-1-tracking",
	"type-heading-2-size",
	"type-heading-2-leading",
	"type-heading-2-tracking",
	"type-heading-3-size",
	"type-heading-3-leading",
	"type-heading-3-tracking",
	"type-heading-4-size",
	"type-heading-4-leading",
	"type-heading-4-tracking",
	// Title — shared weight/leading; tracking per tier (lg uses the base tracking).
	"type-title-weight",
	"type-title-leading",
	"type-title-tracking",
	"type-title-sm-tracking",
] as const

export type TypeScaleToken = (typeof TYPE_SCALE_TOKENS)[number]

/**
 * Optional art-direction overrides for the paired typography utilities.
 * Every hook has a CSS fallback; existing themes need not declare any of these.
 * Set them at a theme or region scope, then keep consuming whole `text-*` tiers.
 * Compact controls still follow TYPE_UI_TOKENS for the workspace register.
 */
export const TYPE_REFINEMENT_TOKENS = [
	// The base the page scale is built on, as a unitless px number (default 16).
	// `14` rebuilds every page tier, and the baseline rhythm, at 14 — see
	// styles.css → Typography → "The base size".
	"type-base",
	// What multiplies the base and the control ladder for a screen read from
	// further away (default 1) — see styles.css → "Screen scale".
	"screen-scale",
	"type-display-4xl-size",
	"type-title-lg-size",
	"type-title-sm-size",
	"type-body-lg-size",
	"type-body-lg-weight",
	"type-body-lg-leading",
	"type-body-lg-tracking",
	"type-body-md-size",
	"type-body-md-weight",
	"type-body-md-leading",
	"type-body-md-tracking",
	"type-body-sm-size",
	"type-body-sm-weight",
	"type-body-sm-leading",
	"type-body-sm-tracking",
	"type-body-xs-size",
	"type-body-xs-weight",
	"type-body-xs-leading",
	"type-body-xs-tracking",
	"type-label-lg-size",
	"type-label-lg-weight",
	"type-label-lg-leading",
	"type-label-lg-tracking",
	"type-label-md-size",
	"type-label-md-weight",
	"type-label-md-leading",
	"type-label-md-tracking",
	"type-label-sm-size",
	"type-label-sm-weight",
	"type-label-sm-leading",
	"type-label-sm-tracking",
	"type-label-xs-size",
	"type-label-xs-weight",
	"type-label-xs-leading",
	"type-label-xs-tracking",
	"type-label-xs-transform",
	"type-caption-size",
	"type-caption-weight",
	"type-caption-leading",
	"type-caption-tracking",
	"type-num-display-size",
	"type-num-display-weight",
	"type-num-display-leading",
	"type-num-display-tracking",
	"type-num-2xl-size",
	"type-num-2xl-weight",
	"type-num-2xl-leading",
	"type-num-2xl-tracking",
	"type-num-xl-size",
	"type-num-xl-weight",
	"type-num-xl-leading",
	"type-num-xl-tracking",
	"type-num-lg-size",
	"type-num-lg-weight",
	"type-num-lg-leading",
	"type-num-lg-tracking",
	"type-num-md-size",
	"type-num-md-weight",
	"type-num-md-leading",
	"type-num-md-tracking",
	"type-num-sm-size",
	"type-num-sm-weight",
	"type-num-sm-leading",
	"type-num-sm-tracking",
	"type-mono-xl-size",
	"type-mono-xl-weight",
	"type-mono-xl-leading",
	"type-mono-xl-tracking",
	"type-mono-lg-size",
	"type-mono-lg-weight",
	"type-mono-lg-leading",
	"type-mono-lg-tracking",
	"type-mono-md-size",
	"type-mono-md-weight",
	"type-mono-md-leading",
	"type-mono-md-tracking",
	"type-mono-caption-size",
	"type-mono-caption-weight",
	"type-mono-caption-leading",
	"type-mono-caption-tracking",
	"type-mono-sm-size",
	"type-mono-sm-weight",
	"type-mono-sm-leading",
	"type-mono-sm-tracking",
] as const

export type TypeRefinementToken = (typeof TYPE_REFINEMENT_TOKENS)[number]

/**
 * Overline/eyebrow/kicker type tokens (mode-independent). A theme MAY override
 * these to retune its annotation voice; if omitted, styles.css's fallback
 * defaults apply. Covers the small, uppercase, letter-spaced text role used
 * for badge labels, section eyebrows, and stat captions — a distinct
 * typographic tier from `TYPE_SCALE_TOKENS`'s display/heading/title ramp.
 * `type-overline-transform` is themeable (not hardcoded `uppercase`) so a
 * theme can opt a reference's quieter eyebrow style out of all-caps.
 */
export const TYPE_OVERLINE_TOKENS = [
	"type-overline-size",
	"type-overline-weight",
	"type-overline-leading",
	"type-overline-tracking",
	"type-overline-transform",
] as const

export type TypeOverlineToken = (typeof TYPE_OVERLINE_TOKENS)[number]

/**
 * Vertical rhythm hooks (mode-independent). The baseline itself is DERIVED in
 * styles.css from the body text (size × leading), never set: a theme shapes it
 * by how open it sets its reading text and how finely it divides a line.
 *
 * - `theme-leading-scale` — a multiple of the reading tiers' leading. Below 1
 *   is a denser theme, above 1 an airier one; the step and every gap follow.
 * - `theme-baseline-split` — steps per line. 3 (thirds) by default; 2 reads
 *   calmer and more editorial.
 *
 * See DESIGN.md → Vertical rhythm.
 */
export const RHYTHM_TOKENS = ["theme-leading-scale", "theme-baseline-split"] as const

export type RhythmToken = (typeof RHYTHM_TOKENS)[number]

/**
 * Density tokens (mode-independent) — the control ladder every sized component
 * renders from.
 *
 * This is the mechanism behind the two REGISTERS (see DESIGN.md → Registers).
 * Components never hardcode a height; they read `--control-*`. A density scope
 * (`data-density="compact"`) redefines those vars, so the same `size="md"`
 * Button is 40px in the page register and 32px in a tool panel — without any
 * selector reaching into rendered output to override a height after the fact.
 *
 * Values are set by `styles.css`; a theme MAY override them to retune its own
 * control rhythm, the same as MOTION_TOKENS and RADIUS_TOKENS.
 *
 * The compact values are measured, not invented: the Figma and Paper editors
 * run their chrome at 24/28/32/36 with a ~40px numeric field. See DESIGN.md →
 * Registers for the full audit.
 */
export const DENSITY_TOKENS = [
	"control-xs",
	"control-sm",
	"control-md",
	"control-cta",
	"control-lg",
	/** Width of a numeric property field — a property grid is built from these. */
	"field-numeric-width",
	/** Docked panel chrome. */
	"panel-width",
	"panel-width-min",
	"panel-width-max",
	"chrome-bar-height",
	"status-bar-height",
	/**
	 * Button shape. A DENSITY token because the workspace register flattens it —
	 * neither Figma nor Paper has a pill in its chrome — and therefore something
	 * every density scope must be able to restore.
	 *
	 * It lived outside this list while compact overrode it, which is precisely why
	 * the "declares every density token in both densities" test passed against a
	 * real asymmetry: a comfortable subtree nested in a compact one recovered the
	 * whole control ladder and kept flat buttons forever. The contract had a hole
	 * exactly where the bug was.
	 */
	"button-radius",
	/**
	 * The spacing that travels WITH control height. Compact used to shrink the
	 * ladder and leave every gap and row inset at its comfortable 8px, so a
	 * 32px button kept a 40px button's icon gap and a dense menu kept a roomy
	 * menu's padding. Comfortable values equal what the components hardcoded,
	 * so the default register renders unchanged.
	 */
	"control-gap",
	"item-px",
	"item-gap",
	/**
	 * Tree geometry — a layer/object list is the other shape (with the property
	 * grid) that every tool has, and its left edges are the thing that most
	 * visibly goes wrong. Three tokens, one invariant:
	 *
	 *   --tree-indent MUST equal --tree-column.
	 *
	 * A row is [rail][column: disclosure][column: type][name …][actions]. If the
	 * indent step is smaller than the column, a child's content lands LEFT of
	 * where its parent's content starts and the nesting reads INVERTED — the
	 * defect this promotion exists to make unrepeatable. Enforced in themes.test.
	 */
	"tree-rail",
	"tree-column",
	"tree-indent",
] as const

export type DensityToken = (typeof DENSITY_TOKENS)[number]

/**
 * Layering (z-index) — one ordered scale, declared in `styles.css` at `:root`.
 *
 * Promoted into the contract in 0.44.0. It had lived in the original default theme's CSS, which
 * made the DEFAULT THEME the owner of a scale every component references —
 * `z-(--z-nav)` in AppHeader/BottomNav/AppShell, `z-(--z-sticky)` in Banner,
 * `z-(--z-toast)` in the toast viewport, `z-(--z-skip-link)` in AppShell and
 * Workspace. Nothing broke only because that theme's block happened to carry a
 * `:root` arm; a consumer shipping one of the other four themes on its own got
 * no scale at all and every one of those utilities resolved to `z-index: auto`,
 * silently. A theme may still override an individual step. It may not be the
 * only place a step exists — which is exactly what themes.test now enforces.
 *
 * The same pass found the other half of the gap: `--z-overlay` was declared and
 * used by NOTHING, while fourteen portaled surfaces hardcoded `z-50`. The rule
 * DESIGN.md → Layering states was broken in the components that state it.
 */
export const LAYERING_TOKENS = [
	"z-sticky",
	"z-nav",
	"z-overlay",
	"z-toast",
	"z-skip-link",
] as const

export type LayeringToken = (typeof LAYERING_TOKENS)[number]

/**
 * Workspace surface tokens (light + dark) — the surface roles a tool shell needs
 * that the page register has no use for.
 *
 * OPTIONAL: `styles.css` derives every one of these from the theme's existing
 * semantic tokens, so a theme inherits a sane workspace band for free and only
 * declares `--theme-*` overrides where it wants to tune. That's deliberate —
 * requiring five hand-authored values per mode per theme would have been ten
 * times the work for values that derive cleanly.
 *
 * Why these exist at all, rather than reusing `background`/`card`:
 * - `canvas` is the WORK surface (the artboard). It is not `background`, because
 *   the thing being edited is not the page behind the UI.
 * - `panel` / `panel-raised` are docked chrome, and they sit in a deliberately
 *   COMPRESSED tonal band — Paper's whole ladder spans 249→242→238, about 3-7
 *   RGB units, with a low-contrast hairline doing the structural work. `card` is
 *   tuned for the opposite job (lifting content off a page).
 * - `panel-field` / `panel-field-hover` are the inset fill of a compact control
 *   docked in a panel (the `size="xs"` field rung, a field-style button) and its
 *   hover step, mixed from the panel they sit in. Named so a consumer's own panel
 *   control can wear them without borrowing the work surface's token or a fixed
 *   hover the surface-hover rule rightly rejects.
 * - `hairline` / `hairline-strong` are that structural edge. In this register
 *   hairlines carry structure INSTEAD of tonal steps — a deliberate reversal of
 *   the page register's "prefer a tonal step or space over a divider line".
 */
export const WORKSPACE_SURFACE_TOKENS = [
	"canvas",
	"canvas-foreground",
	"panel",
	"panel-foreground",
	"panel-raised",
	"panel-field",
	"panel-field-hover",
	"hairline",
	"hairline-strong",
] as const

export type WorkspaceSurfaceToken = (typeof WORKSPACE_SURFACE_TOKENS)[number]

/**
 * Art direction for generated imagery (GradientArt) — like the workspace
 * surfaces, every theme gets them from styles.css with a `--theme-*` hook, so a
 * theme declares only what makes its art its own.
 *
 * - `art-1` … `art-6` are the colours the art is painted from, in placement
 *   order; unset slots are transparent and skipped. The default is the four
 *   decorative tones, lifted to an art strength.
 * - `art-ground` is what the colours glow over (grain's ground, the CSS
 *   fallback's base). The default is the brand steeped in the first tone.
 * - `art-warp` (0–1) bends the field; `art-softness` (0–1) is how far colours
 *   melt into each other, 0 crisp blobs to 1 one wash; `art-grain` (0–1) is a
 *   film-grain overlay for themes whose imagery carries one.
 *
 * Derive the colours from the theme's own tokens (`oklch(from var(--primary)
 * …)`) where the art direction allows, so a brand change carries into the art.
 */
export const ART_TOKENS = [
	"art-1",
	"art-2",
	"art-3",
	"art-4",
	"art-5",
	"art-6",
	"art-ground",
	"art-warp",
	"art-softness",
	"art-grain",
] as const

export type ArtToken = (typeof ART_TOKENS)[number]

/**
 * The generated palette's one hook (src/lib/palette.ts). A theme sets it as
 * `--theme-palette-harmony`; it is optional, and derived like the art tokens.
 *
 * - `palette-harmony` is how far the colour families lean toward the brand:
 *   0 keeps their own hues, 1 (the default) is half the gap capped at 15°, and
 *   2 doubles it, for a theme that wants every colour to read as its own.
 */
export const PALETTE_TOKENS = ["palette-harmony"] as const

export type PaletteToken = (typeof PALETTE_TOKENS)[number]

/**
 * The slots a `data-palette="<family>"` scope fills from the generated palette
 * (src/lib/palette.ts → PALETTE_SLOTS), so Badge, Pill and StatusDot paint any
 * family with `bg-palette-wash text-palette-text` and never name a step. Derived,
 * not themed: a theme does not set these, and a preset may not.
 */
export const PALETTE_SLOT_TOKENS = [
	"palette-wash",
	"palette-wash-strong",
	"palette-edge",
	"palette-dot",
	"palette-solid",
	"palette-text",
	"palette-solid-ink",
] as const

/**
 * Derived edges — like the workspace surfaces, every theme gets them from
 * styles.css with a `--theme-*` hook, so no theme has to author them.
 *
 * `border-floating` is the edge of a floating surface (popover, menu, dialog,
 * sheet, toast, a floating panel): fainter than `border`, because the shadow
 * carries the elevation. It was documented as a foundation but declared only in
 * the original default theme, so in five themes the floating edge resolved to nothing.
 */
export const DERIVED_EDGE_TOKENS = ["border-floating"] as const

/**
 * The text field's surface — derived like the edges, with a `--theme-*` hook.
 *
 * - `field` is the fill of every text-entry field (Input, Textarea, Select,
 *   Combobox, SearchInput, InputGroup, ChatComposer…). It defaults to `card`.
 * - `field-border` is that field's outline. It defaults to `input`.
 *
 * Together they are the one choice a theme makes about how a field reads:
 * outlined on the card (the default), or filled — `--theme-field: var(--muted)`
 * with `--theme-field-border: transparent` — the borderless grey well some
 * product UIs use for every input. Every field wears the pair through
 * lib/field-shell, so the choice reaches them all at once instead of being
 * restyled per control.
 *
 * - `field-hover` is the fill under the pointer. It defaults to `field`, no
 *   change: an outlined field needs none. A filled field has no edge to answer
 *   with, so a theme that sets the pair above sets this one step further.
 */
export const FIELD_TOKENS = ["field", "field-border", "field-hover"] as const

export type FieldToken = (typeof FIELD_TOKENS)[number]

/**
 * How a control's inline padding answers its corner (mode-independent,
 * optional). A fully rounded field or button gets at least
 * `control height x theme-round-inset` (0.325), or `theme-round-inset-type`
 * (0.75em) when its type is set large, and never less than its own step. Raise
 * them for a roomier pill; a square theme reads neither.
 */
export const ROUND_INSET_HOOKS = ["theme-round-inset", "theme-round-inset-type"] as const

export type RoundInsetHook = (typeof ROUND_INSET_HOOKS)[number]

/**
 * What a control over a picture or a scene is made of — derived (styles.css →
 * "Floating controls") from `popover` and its ink, and read by Button and
 * ToggleGroup `variant="floating"` and the `sable-floating` utility.
 *
 * They are results, not hooks: a theme chooses the material with
 * FLOATING_HOOKS, and the pair is mixed so its contrast holds over any picture.
 */
export const FLOATING_TOKENS = [
	"floating",
	"floating-foreground",
	"floating-hover",
	"floating-press",
	"floating-edge",
	"floating-selected",
	"floating-selected-foreground",
	"floating-focus",
	"floating-focus-foreground",
	"floating-disabled-foreground",
] as const

export type FloatingToken = (typeof FLOATING_TOKENS)[number]

/**
 * How a theme or preset chooses the floating material, all optional and
 * mode-independent.
 *
 * - `theme-floating-glass` — 0 solid (the default) or 1 glass. Also settable on
 *   a region as `data-floating="glass"`.
 * - `theme-floating-strength` — how much of the tint is laid down, 70% to 100%.
 *   Values under 70% are raised to it: that is the contrast floor.
 * - `theme-floating-blur`, `theme-floating-saturate` — what the picture behind
 *   does (20px, 160%). Look only; the contrast does not depend on them.
 * - `theme-floating-edge` — a line round the control, for glass that wants one.
 * - `theme-floating-focus-ring` — the ring's width; 0 on glass, where focus is a
 *   filled control in a halo.
 */
export const FLOATING_HOOKS = [
	"theme-floating-glass",
	"theme-floating-strength",
	"theme-floating-blur",
	"theme-floating-saturate",
	"theme-floating-edge",
	"theme-floating-focus-ring",
] as const

export type FloatingHook = (typeof FLOATING_HOOKS)[number]

/**
 * The ground of an inset app frame — derived, with a `--theme-*` hook.
 *
 * `<AppShell frame="inset">` lifts main into a rounded panel and paints the
 * rail and the gap around it as one surface. That surface cannot simply be
 * `sidebar`: most themes paint the rail the page's own colour, so the panel
 * sat on a ground of the same colour and only its hairline told them apart.
 * `shell-ground` is one small step off the rail toward its ink, so the panel
 * reads as lifted in every theme, and a theme sets `--theme-shell-ground` for
 * a stronger or tinted ground.
 */
export const APP_SHELL_TOKENS = ["shell-ground"] as const

/**
 * Status and tone colours at GRAPHIC strength — derived, with `--theme-*` hooks.
 *
 * Each status colour already comes in two: the fill, which carries a label
 * (dark enough for white ink at 4.5:1 in light mode), and `-text`, the colour
 * as ink on a surface. Neither is right for a mark that carries no text — a
 * meter's fill, a segmented bar, a status dot, a chart series, the soft tint
 * behind a badge. Those were painted with the label fill, so in light mode
 * every one of them was a deep brown, forest green or plum: muddy, and 5–9:1
 * against the page when a graphic needs far less.
 *
 * A mark is the same hue lifted and saturated. It is held to a VISIBILITY floor
 * of 2:1 against `background` and `card` (NON_TEXT_HARD_FLOOR, the `graphic`
 * tier in contrast.ts), not to a text ratio: every mark that uses it sits
 * beside text that states the same thing (a meter's reading, a dot's label).
 * A graphic that is the ONLY carrier of its meaning still owes WCAG 1.4.11's
 * 3:1 — use the fill, or add the text.
 *
 * `primary-mark` is the exception on both counts. It draws the edge of a chosen
 * control (a radio's ring and dot, a selected card, a switch track), which is
 * often the only sign of the choice, so it is held to 3:1 on `background`,
 * `card` and `muted`. And it is `primary` itself wherever that passes: only a
 * dark-mode primary kept low for its white label is lifted.
 */
export const MARK_TOKENS = [
	"primary-mark",
	"destructive-mark",
	"success-mark",
	"tone-warning-mark",
	"tone-info-mark",
	"tone-1-mark",
	"tone-2-mark",
	"tone-3-mark",
] as const

export type MarkToken = (typeof MARK_TOKENS)[number]

/**
 * The brand colour drawn as text on a surface: a link, a current track's title.
 * `text-primary` reads it, as `text-destructive` reads `destructive-text`, while
 * `bg-primary` keeps the fill.
 *
 * Unlike the status text tokens it is derived (styles.css), so a theme that
 * predates it needs nothing: it is `primary` itself wherever that reads at 4.5:1,
 * and otherwise the same hue lifted in dark mode or lowered in light mode. A
 * theme overrides it with `--theme-primary-text`.
 */
export const BRAND_TEXT_TOKENS = ["primary-text"] as const

export type BrandTextToken = (typeof BRAND_TEXT_TOKENS)[number]

/**
 * The categorical chart palette — the colour of series 1…8 when a series names
 * none (`chartColor(i)` in lib/chart, and every Sable chart's default).
 *
 * OPTIONAL per theme, like MOTION_TOKENS' overrides: the Sable theme declares
 * the set on `:root` (light) and `.dark`, so every other theme inherits it, and
 * a theme or preset may override any slot. Whatever a theme ends up with is
 * gated in themes.test for every bundled theme and mode: neighbouring series
 * separate under normal vision (OKLab ΔE×100 ≥ 15) and under protanopia and
 * deuteranopia (≥ 8), and every series clears the graphic floor (2:1) on
 * `background` and `card`. A theme that overrides the set re-validates it
 * there. Not a Tailwind colour: read it as `var(--chart-n)` or `chartColor()`.
 */
export const CHART_TOKENS = [
	"chart-1",
	"chart-2",
	"chart-3",
	"chart-4",
	"chart-5",
	"chart-6",
	"chart-7",
	"chart-8",
] as const

export type ChartToken = (typeof CHART_TOKENS)[number]

export type AppShellToken = (typeof APP_SHELL_TOKENS)[number]

/**
 * UI type tiers (mode-independent) — the chrome typography register.
 *
 * A separate ramp from TYPE_SCALE_TOKENS on purpose. Tool chrome runs 10-12px at
 * weight 450-550 (measured: Figma 11/400 and 11/550, Paper 12/500 and 12/465),
 * where the page register's 14-16px at 400/600 reads as shouting. `ui-num` is
 * tabular so a column of values doesn't dance while a slider drags.
 *
 * These back the paired `text-ui-*` utilities in styles.css. Like every other
 * paired tier they must be registered in `lib/cn.ts`'s `ds-typography` group —
 * an unrecognised `text-*` class falls into tailwind-merge's COLOUR group and
 * silently evicts the real colour class, which is a genuinely hard bug to see.
 */
export const TYPE_UI_TOKENS = [
	"type-ui-md-size",
	"type-ui-md-weight",
	"type-ui-sm-size",
	"type-ui-sm-weight",
	"type-ui-leading",
	"type-ui-section-weight",
	"type-ui-micro-size",
	"type-ui-micro-weight",
	// The panel/inspector title, one step above ui-md (compact `text-title-lg`).
	"type-ui-title-size",
	"type-ui-title-weight",
	"type-ui-title-leading",
] as const

export type TypeUiToken = (typeof TYPE_UI_TOKENS)[number]

/** A theme's resolved CSS-variable values for one mode (light or dark). */
export type ThemeTokenValues = Record<SemanticToken, string>

export type ThemeMode = "light" | "dark"

/** Lightweight, typed description of a theme (the TS manifest each theme ships). */
export interface ThemeManifest {
	/** Retained for existing imports; omitted from the featured preset picker. */
	deprecated?: { replacement: string }
	/** Stable id, e.g. "verdant". */
	id: string
	/** Human label, e.g. "Verdant". */
	label: string
	/** Modes this theme supports. */
	modes: ThemeMode[]
	/** Mode used when none is specified. */
	defaultMode: ThemeMode
	/**
	 * Font stacks the theme expects the host app to provide.
	 * `display` is optional — a distinct display/heading typeface separate from
	 * `sans` (e.g. a reference that uses a headline face like "Chalet" for
	 * display/heading type but a different sans for body). When omitted, the
	 * `text-display-*`/`text-heading-*` utilities in styles.css fall back to
	 * `--font-sans` via `var(--font-display, var(--font-sans))` — a theme that
	 * doesn't set it renders identically to today.
	 */
	fonts: { sans: string; mono: string; display?: string }
}
