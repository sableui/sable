/**
 * Token intent — why each token exists, when to reach for it, and what it is most
 * often confused with.
 *
 * The token *names* were already a contract (`_contract.ts`) and the *values* live
 * in each theme. What was missing is the part an agent actually needs: 116 tokens
 * with names and no stated intent. A name tells you `accent` exists. It does not
 * tell you that `accent`, `secondary` and `muted` are three near-identical
 * surfaces distinguished only by role, or which one a hover state should use.
 *
 * `build-registry` checks this file covers every token group and emits it into
 * `registry.json → tokenDocs`, so the reasoning ships with the catalog rather
 * than living in a contributor's head.
 *
 * ── Rules for writing an entry ───────────────────────────────────────────────
 *
 * - `intent` is what it IS, in one line. Not a restatement of the name.
 * - `whenToUse` must be concrete enough to act on. "For emphasis" is useless;
 *   "the fill behind a selected row in a list" is actionable.
 * - `insteadOf` is the most valuable field and the one to fill first: name the
 *   token it gets wrongly used in place of, and say how to tell them apart.
 *   Almost every real misuse in this library has been a near-miss, not a wild
 *   guess.
 * - `*-foreground` tokens are DERIVED, not written by hand — see
 *   `foregroundDoc()`. Twenty-two hand-written variations on "the ink that must
 *   be legible on X" is twenty-two chances to drift.
 */

export interface TokenDoc {
	/** What the token is, in one line. */
	intent: string
	/** Concretely when to reach for it. */
	whenToUse: string
	/** The token it is most often wrongly used in place of, and how to tell. */
	insteadOf?: string
	/** Tokens it is meaningless without, or must be paired with. */
	pairsWith?: string[]
}

/**
 * Every `X-foreground` is the same idea: ink paired with `X`. The
 * contract is that you never pick ink independently of its surface.
 */
function foregroundDoc(base: string): TokenDoc {
	return {
		intent: `Text and icons on \`${base}\`.`,
		whenToUse: `Whenever the background is \`${base}\`. Use them as a pair — \`bg-${base} text-${base}-foreground\` — so a theme can retune the surface and its text together.`,
		insteadOf: `\`foreground\`. That is the text color for \`background\` only. On another surface it can pass contrast in one theme and fail in the next.`,
		pairsWith: [base],
	}
}

/** What each status color says when it is drawn as text, an icon or a border. */
const STATUS_TEXT: Record<string, string> = {
	destructive: "Error messages, and the text or icon of an action that deletes something.",
	success: "Text and icons that report something finished or passed, such as \"Saved\".",
	"tone-warning": "Text and icons that ask for care, such as a limit that is getting close.",
	"tone-info": "Text and icons on neutral information, such as the icon in an info note.",
}

/** What each color marks when it is drawn as a dot, bar or tint with no text in it. */
const MARKS: Record<string, string> = {
	destructive: "Dots, bars and tints for failures, such as an offline dot or a meter over its limit.",
	success: "Dots, bars and tints for a good result, such as a healthy status dot or a finished progress bar.",
	"tone-warning": "Dots, bars and tints for something to watch, such as a storage meter that is nearly full.",
	"tone-info": "Dots, bars and tints for neutral information, such as the background of an info note.",
	"tone-1": "Dots, bars and tints for the first category in a set, such as a plan or a team.",
	"tone-2": "Dots, bars and tints for the second category in a set, beside `tone-1-mark`.",
	"tone-3": "Dots, bars and tints for the third category in a set, or the ordinary one.",
}

const SEMANTIC_BASES: Record<string, TokenDoc> = {
	background: {
		intent: "The page itself, behind everything else.",
		whenToUse: "The document body, and any area that should read as the page. Not anything that floats: in dark mode `background` is the darkest surface, so a floating panel painted with it looks like a hole under the cards around it.",
		insteadOf: "`popover` for anything floating, `card` for a bounded block on the page, or `canvas` for the artboard in a tool. Painting an artboard with `background` makes the thing being edited hard to tell from the app around it.",
	},
	card: {
		intent: "A container for related content on the page.",
		whenToUse: "A bounded block of related content: an article teaser, a settings group, a stat panel.",
		insteadOf: "`popover`. A card sits in the page; a popover floats above it and has its own edge and shadow. Inside a docked panel use the `panel` surfaces and `PanelSection`, because a card in a 240px panel spends its width on border and inset. Don't rely on the `card` fill alone to separate something from the page: a preset's `card` can equal `background`, since a card separates by its border. A track, well or pad with no border is `muted`.",
	},
	popover: {
		intent: "Anything that floats above the page: menus, popovers, select lists, dialogs and floating panels.",
		whenToUse: "Any layer that sits over content and needs its own background, dismissible or not. If it has `shadow-md` or higher, or is fixed or absolutely positioned above the page, it is a popover. Pair it with `text-popover-foreground`.",
		insteadOf: "`card` and `background`. What matters is that it floats, not its shape or how long it stays open. Both of those look sunken under a floating panel. In light mode several presets make all three equal, so give a floating surface its edge (ring or border) and shadow as well as the fill.",
	},
	muted: {
		intent: "A quiet, recessed area that isn't interactive.",
		whenToUse: "A code block background, a disabled field, a read-only region, a table's zebra stripe, a segmented control's track. On the page it always differs from `background`. Inside another surface (a card, a popover, a floating panel) use the `sable-well` utility: it derives the well from the surface it sits in, so the step is visible everywhere, while `muted` can land very close to a popover in some dark modes. Don't outline every well to make up for that; the panel turns into a stack of boxes.",
		insteadOf: "`secondary` and `accent`. All three look nearly the same in most themes and differ in others, so pick by role: `muted` is recessed and inert, `secondary` fills a control, `accent` shows a temporary state.",
	},
	"muted-foreground": {
		intent: "Quieter text: captions, helper text and timestamps.",
		whenToUse: "Secondary text, such as a caption, helper text, a timestamp, or a property name next to its value.",
		insteadOf: "`foreground` at reduced opacity. How readable faded text is depends on whatever is behind it, and it can fall below the contrast floor. This token is tuned so it does not.",
		pairsWith: ["background", "card", "muted"],
	},
	border: {
		intent: "The default thin line around cards, inputs and badges.",
		whenToUse: "Input outlines, badge edges and card borders: lines that should not draw the eye.",
		insteadOf: "`border-strong`. Use `border-strong` when the line carries structure (a grid rule, a table divider, a section separator) and `border` when it only bounds a control.",
	},
	"border-strong": {
		intent: "A more visible line, for dividers the layout depends on.",
		whenToUse: "Grid lines, table rules, and separators between major sections.",
		insteadOf: "`border`. If the layout would be unclear without the line, use this one.",
	},
	"border-floating": {
		intent: "The edge of a floating surface. It is fainter than `border` because the shadow does most of the work.",
		whenToUse: "Every floating surface (popover, menu, select, tooltip, dialog, sheet, toast, floating panel), as `border-border-floating` or `ring-border-floating`, together with `bg-popover` and a `shadow-md` or larger shadow. Derived for every theme as a faint alpha of the foreground; a theme can tune it with `--theme-border-floating`.",
		insteadOf: "`border`. A full-strength line plus a shadow makes a heavy outline around anything that floats. `border` is for edges at rest: inputs, cards, badges.",
	},
	field: {
		intent: "The fill of a text field, such as an input, textarea, select or combobox.",
		whenToUse: "Every field reads it, so you rarely name it. By default it is `card`, an outlined field on the card. A theme fills its fields instead with `--theme-field: var(--muted)` and `--theme-field-border: transparent`, and every field changes at once. Name it only for a field-shaped surface of your own that must match.",
		insteadOf: "`card` or `muted` on a hand-built field. A field painted `card` keeps its outline when the theme fills the rest, and one painted `muted` stays filled when the theme outlines them.",
		pairsWith: ["field-border"],
	},
	"field-border": {
		intent: "The outline of a text field. A theme with filled fields sets it to transparent.",
		whenToUse: "With `field`, on the same field-shaped surfaces. It derives from `input`; tune it with `--theme-field-border`.",
		insteadOf: "`input` on a text field. `input` stays the theme's outline color for form controls; this is the field's own outline, which a filled theme turns off.",
		pairsWith: ["field"],
	},
	"field-hover": {
		intent: "The fill of a text field under the pointer. It matches `field` unless a theme changes it.",
		whenToUse: "Set it with `--theme-field-hover` in a theme whose fields are filled. They have no edge that can respond, so go one step further from the page than `--theme-field`. Every field reads it.",
		insteadOf: "A hover class on each Input and Select, which misses the next field someone adds. At the compact `xs` size the step is `panel-field-hover`.",
		pairsWith: ["field"],
	},
	floating: {
		intent: "The fill of a control placed over a picture, video or 3D scene.",
		whenToUse: "You rarely name it: `<Button variant=\"floating\">`, `<ToggleGroup variant=\"floating\">` and the `sable-floating` utility (for a caption, or a label that follows a point) carry it. It is the popover color at 90%, or a see-through tint where the theme or region chose glass. Choose the material with `--theme-floating-glass: 1` in a preset, or `data-floating=\"glass\"` on a region.",
		insteadOf: "A hand-mixed translucent fill with a blur. Blur alone does not keep a label readable on a white picture. This tint is mixed so its text clears 4.5:1 over both black and white, which covers every picture between.",
		pairsWith: ["floating-foreground"],
	},
	"floating-foreground": {
		intent: "Text and icons on a `floating` control.",
		whenToUse: "Text and icons on the floating material. For a quieter line use size or weight.",
		insteadOf: "`muted-foreground`, which is measured on the page's surfaces and not over a picture.",
		pairsWith: ["floating"],
	},
	"floating-hover": {
		intent: "A `floating` control under the pointer.",
		whenToUse: "`hover:bg-floating-hover` on a control of your own that uses `sable-floating`. It is more of the same tint, so contrast only goes up.",
		pairsWith: ["floating"],
	},
	"floating-press": {
		intent: "A `floating` control while it is pressed.",
		whenToUse: "`active:bg-floating-press`, beside `motion-press`. It is one step past the hover.",
		pairsWith: ["floating"],
	},
	"floating-edge": {
		intent: "The line around a floating control. It is transparent on glass.",
		whenToUse: "When the material is solid it is `border-floating`. On glass it stays as a transparent border because forced colors mode draws it. A glass theme that wants a line sets `--theme-floating-edge`.",
	},
	"floating-selected": {
		intent: "The fill of the chosen option in a floating group.",
		whenToUse: "The pressed state of a control of your own on the floating material, with `floating-selected-foreground` on it.",
		insteadOf: "`accent`, which can match whatever shows through the track.",
		pairsWith: ["floating-selected-foreground"],
	},
	"floating-selected-foreground": {
		intent: "The label on `floating-selected`.",
		whenToUse: "With `floating-selected` only.",
		pairsWith: ["floating-selected"],
	},
	"floating-focus": {
		intent: "The fill of a focused floating button on glass, where it replaces the focus ring.",
		whenToUse: "Read by Button. On glass the control fills with its text color inside a halo of its tint, so focus shows on a picture of any color. When the material is solid this is transparent and the ring shows focus. `--theme-floating-focus-ring: 2px` draws the ring as well.",
		pairsWith: ["floating-focus-foreground"],
	},
	"floating-focus-foreground": {
		intent: "The label of a focused floating button.",
		whenToUse: "With `floating-focus` only.",
		pairsWith: ["floating-focus"],
	},
	"floating-disabled-foreground": {
		intent: "The label of a disabled floating control.",
		whenToUse: "Read by Button. Glass keeps its fill and quiets only the label, because fading the whole control lets the picture show through the text. Disabled controls are exempt from the contrast floor, and this one is not held to it.",
	},
	"shell-ground": {
		intent: "The area around the raised main panel in an inset app frame, including the sidebar.",
		whenToUse: "Painted by `<AppShell frame=\"inset\">` and the Sidebar in its slot, so you rarely name it. Every theme derives it one step off `sidebar` toward its text color, so the panel looks lifted even where the sidebar matches the page. Tune it with `--theme-shell-ground`.",
		insteadOf: "`sidebar` or `canvas` behind an inset panel. `sidebar` is the page color in most themes, so the panel would sit on itself; `canvas` is the artboard of an editing tool, not part of the app frame.",
		pairsWith: ["sidebar"],
	},
	input: {
		intent: "The outline color for form controls.",
		whenToUse: "Text inputs, textareas and selects, through `field-border`, which derives from it. Not the edge of a checkbox, radio or switch; that is `control-border`.",
		insteadOf: "`border`. They are often the same value, but this token lets a theme make form controls look different from other lines.",
	},
	"control-border": {
		intent: "The edge of a checkbox, radio or switch, where the outline is all there is to see.",
		whenToUse: "An unchecked checkbox, an unselected radio, an off switch track, a selection card's check or radio mark: anywhere the control would disappear without its edge. Held to 3:1 (WCAG 1.4.11) on every surface.",
		insteadOf: "`input`. A text field can also be found by its fill, caret and placeholder, so its outline can stay quiet. A checkbox has nothing else, and at `input`'s strength it measures about 1.4:1.",
	},
	ring: {
		intent: "The keyboard focus ring.",
		whenToUse: "Only for `focus-visible`.",
		insteadOf: "`primary`. Focus has to look different from selection. If the ring matches a selected state, a keyboard user can't tell where focus is.",
	},
	primary: {
		intent: "The most important action on a screen.",
		whenToUse: "One action per view, such as a submit button or the main call to action.",
		insteadOf: "`accent`. `primary` says \"do this\"; `accent` says \"this is the current one\". With two primary buttons on a screen, neither stands out.",
	},
	secondary: {
		intent: "The fill of a control that matters less than the primary action.",
		whenToUse: "A secondary button, a segmented control's resting fill, a neutral chip.",
		insteadOf: "`muted`. `secondary` is for something you can press; `muted` is for an area you can't.",
	},
	accent: {
		intent: "The fill behind a hovered, selected or current item.",
		whenToUse: "The fill behind a hovered menu item, a selected list row, or the active segment of a switcher.",
		insteadOf: "`primary` for selection and `muted` for hover. `accent` shows state, `primary` marks the main action, and `muted` is a quiet area.",
	},
	destructive: {
		intent: "Actions that delete something or can't be undone, and errors.",
		whenToUse: "Delete, revoke, remove and discard, plus the error state of a form field.",
		insteadOf: "`tone-warning`. Destructive means something will be lost; warning means take care. In a confirmation dialog the action is destructive and the banner explaining it is a warning.",
	},
	success: {
		intent: "Something finished, passed or is healthy.",
		whenToUse: "A passing check, a saved indicator, a healthy status dot.",
		insteadOf: "`tone-info`. Success reports a result and info reports a fact: \"Saved\" is success, \"3 items\" is info.",
	},
	"tone-1": {
		intent: "The first of three extra colors for categories, plans or series.",
		whenToUse: "The most prominent category in a set, or the first series of a chart. The numbered tones let a product color-code content without inventing colors for each feature, and the product decides what each one means.",
		insteadOf: "`primary`. A tone says what kind of thing something is; `primary` marks an action. A category badge is not a button.",
	},
	"tone-2": {
		intent: "The second of the extra category colors.",
		whenToUse: "A second category, in a badge, dot, card or chart, beside `tone-1`.",
		insteadOf: "`tone-1`. Different categories need different colors.",
	},
	"tone-3": {
		intent: "The third extra category color, and usually the quietest.",
		whenToUse: "A third category, or the baseline one that means \"nothing special\".",
		insteadOf: "`muted`. A tone is a color code the reader is meant to learn; `muted` only makes something quieter. If a legend would help, use a tone.",
	},
	"tone-info": {
		intent: "Neutral information.",
		whenToUse: "An informational note or banner, or a neutral count.",
		insteadOf: "`success`. Info states a fact; success reports a result. Also not `primary`, because an info banner is not an action.",
	},
	"tone-warning": {
		intent: "Something needs care, but nothing is broken yet.",
		whenToUse: "A caution banner, a limit that is getting close, or an override that is switched on in a tool.",
		insteadOf: "`destructive`. If nothing is lost by continuing, it is a warning.",
	},
	highlight: {
		intent: "Marks content the reader should notice, such as search matches.",
		whenToUse: "Matched text in search results, a changed line in a diff, a called-out passage.",
		insteadOf: "`accent`. `accent` follows the pointer or the selection; `highlight` marks the content and stays put.",
	},
	overlay: {
		intent: "The dimmed layer over the page behind a dialog or sheet.",
		whenToUse: "Dialog and sheet backdrops, letterboxing around media, and a pill on top of an image.",
		insteadOf: "`bg-black/50`. Pure black crushes whatever is behind it, and a theme can't tune it. The `raw-black-white` lint rule points here.",
	},
	sidebar: {
		intent: "The background of the app's sidebar.",
		whenToUse: "The `Sidebar` and `SideNav` background. The `sidebar-*` tokens let navigation look different from the page without changing the page's own tokens.",
		insteadOf: "`card`. A sidebar is part of the app frame, and themes often want it in a different tone from the cards on the page.",
	},
	"sidebar-primary": {
		intent: "The strongest color in the sidebar, for the active item.",
		whenToUse: "The active nav item's fill, when the sidebar has its own colors.",
		insteadOf: "`primary`. The page's primary may not have enough contrast on the sidebar; this one is tuned against `sidebar`.",
		pairsWith: ["sidebar"],
	},
	"sidebar-accent": {
		intent: "The fill behind a hovered or current item in the sidebar.",
		whenToUse: "Hovered or current nav items.",
		insteadOf: "`accent`, which is tuned for the page and not for the sidebar.",
		pairsWith: ["sidebar"],
	},
	"sidebar-border": {
		intent: "Thin lines inside the sidebar.",
		whenToUse: "Dividers between nav sections, and the sidebar's own trailing edge.",
		insteadOf: "`border`, which is tuned against page surfaces.",
		pairsWith: ["sidebar"],
	},
	"sidebar-ring": {
		intent: "The keyboard focus ring inside the sidebar.",
		whenToUse: "`focus-visible` on nav items.",
		insteadOf: "`ring`, which is tuned against page surfaces.",
		pairsWith: ["sidebar"],
	},
}

const WORKSPACE_SURFACES: Record<string, TokenDoc> = {
	canvas: {
		intent: "The work area in an editing tool, such as an artboard or open document.",
		whenToUse: "Behind the thing the tool edits. `WorkspaceCanvas` uses it.",
		insteadOf: "`background`. That is the page behind the app; if the two match, the document is hard to tell from the tool around it.",
	},
	panel: {
		intent: "The surface of a docked side panel, toolbar or status bar.",
		whenToUse: "`Panel`, `WorkspaceBar` and `StatusBar` backgrounds.",
		insteadOf: "`card`. Panels are part of the tool's frame and stay close together in tone, so a card's border and shadow are too heavy here.",
	},
	"panel-raised": {
		intent: "A selected or hovered row inside a panel.",
		whenToUse: "Selected tree rows, hovered panel rows, a nested well, and the light square of a checkerboard.",
		insteadOf: "`accent`. Tones in a workspace are only a few units apart, and `accent` is a page-sized step that looks too strong there.",
	},
	"panel-field": {
		intent: "The fill of a compact field inside a panel.",
		whenToUse:
			'The `size="xs"` field rung (Input, SelectTrigger, ScrubField share it) and `<Button variant="field">`. A panel control of your own that should sit among those fields.',
		insteadOf: "`canvas`, whose step off the panel is too faint to read as a field in dark mode. This one is mixed from the panel itself, so it follows a theme that retunes the panel. Tune it with `--theme-panel-field`.",
		pairsWith: ["panel-field-hover"],
	},
	"panel-field-hover": {
		intent: "A compact panel field under the pointer.",
		whenToUse: "`hover:bg-panel-field-hover` on anything filled with `panel-field`.",
		insteadOf: "`hover:bg-panel-raised`. The surface-hover lint rejects a fixed surface token as a hover; this one is defined against the field it steps from.",
		pairsWith: ["panel-field"],
	},
	hairline: {
		intent: "The thin line that separates parts of a tool's interface.",
		whenToUse: "Between panel sections, under a toolbar, above a status bar.",
		insteadOf: "a bigger tonal step. On a page, prefer space or tone over a line; in a tool's panels the line does that job.",
	},
	"hairline-strong": {
		intent: "A thin line that has to stay visible, such as the ring around a color swatch.",
		whenToUse: "Around a control whose fill could be any color, such as a swatch or user content.",
		insteadOf: "`hairline`, when the line would otherwise disappear against what it bounds.",
	},
}

const RADIUS: Record<string, TokenDoc> = {
	"theme-radius-none": {
		intent: "Square corners.",
		whenToUse: "Edge-to-edge surfaces, table cells, and anything whose corners meet another element's corners.",
		insteadOf: "omitting a radius class. Writing `none` shows the square corner is on purpose.",
	},
	"theme-radius-xs": {
		intent: "The smallest rounded corner.",
		whenToUse: "Tool controls, tree rows and small swatches, where the corner should look crisp. In a workspace nearly everything uses about 5px.",
		insteadOf: "`sm`. On a 24px-tall control an `sm` radius starts to look like a lozenge.",
	},
	"theme-radius-sm": {
		intent: "The default corner for controls.",
		whenToUse: "Inputs, page buttons, badges and small cards.",
	},
	"theme-radius-md": {
		intent: "The default corner for containers.",
		whenToUse: "Cards, panels, popovers and menus: surfaces that hold other things.",
		insteadOf: "`sm`. A container should be softer than the controls inside it.",
	},
	"theme-radius-lg": {
		intent: "The corner for large containers.",
		whenToUse: "Dialogs, sheets, hero media, feature cards.",
	},
	"theme-radius-xl": {
		intent: "The softest corner that still reads as a rectangle.",
		whenToUse: "Marketing surfaces, large imagery, a theme that wants a soft character.",
		insteadOf: "`full`. `xl` is a rectangle with soft corners; `full` is a capsule. On a small element `xl` looks like a capsule gone wrong.",
	},
	"theme-radius-full": {
		intent: "A capsule or circle.",
		whenToUse: "Avatars, status dots, notification badges, pills, and round buttons on a page.",
		insteadOf: "any fixed radius, for circles. Not in a tool's panels, where the compact density scope brings `--button-radius` down to about 5px.",
	},
}

const MOTION: Record<string, TokenDoc> = {
	"motion-scale": {
		intent: "A multiplier on every duration.",
		whenToUse:
			"Set to 0 to disable motion (the reduced-motion path), or tune globally to speed the whole system up or down. Every duration token is expressed against it.",
		insteadOf:
			"per-component overrides, and `@media (prefers-reduced-motion)` scattered through components. One multiplier is auditable; fifty local checks are not. To keep feedback but drop flourishes, use the `subtle` policy (it zeroes the separate `--motion-expressive` factor that glides, rolling numbers, drawn ticks and shakes also multiply by) rather than lowering this.",
	},
	"motion-duration-instant": {
		intent: "The shortest transition. It should not feel like a wait.",
		whenToUse: "Color changes on hover for small controls, where any visible delay feels slow.",
	},
	"motion-duration-fast": {
		intent: "A quick state change.",
		whenToUse: "Hover and press feedback, checkbox and switch state, small fades.",
	},
	"motion-duration-base": {
		intent: "The default duration.",
		whenToUse: "Most transitions: disclosure, a popover opening, a tab indicator, selection.",
	},
	"motion-duration-slow": {
		intent: "A change big enough that the eye needs to follow it.",
		whenToUse: "Sheet and drawer travel, large layout shifts, page-level transitions.",
		insteadOf:
			"`base` for large distances. Perceived speed depends on distance — the same duration reads as snappy over 8px and abrupt over 400px.",
	},
	"motion-duration-slower": {
		intent: "Slow pacing for moments people should watch.",
		whenToUse: "Onboarding, hero reveals and celebrations. Rare in product UI.",
	},
	"motion-duration-enter": {
		intent: "How long a thing takes to appear.",
		whenToUse: "Paired with `exit`, for anything that mounts and unmounts.",
		insteadOf: "one duration for both directions. Entrances should be a little slower than exits, so arriving things are noticed and leaving things get out of the way.",
		pairsWith: ["motion-duration-exit"],
	},
	"motion-duration-exit": {
		intent: "How long a thing takes to leave — shorter than its entrance.",
		whenToUse: "Dismissals, closes, unmounts.",
		pairsWith: ["motion-duration-enter"],
	},
	"motion-ease-standard": {
		intent: "The default curve. Eases in and out.",
		whenToUse: "Anything that both starts and stops on screen: color, opacity, small moves.",
	},
	"motion-ease-decelerate": {
		intent: "Fast out, slow in — arrives and settles.",
		whenToUse: "Something entering the viewport: a popover opening, a sheet sliding in.",
		insteadOf:
			"`standard` for entrances. An entrance that eases in appears to hesitate before committing.",
	},
	"motion-ease-emphasized": {
		intent: "A stronger curve for movement the user should track.",
		whenToUse: "A sliding indicator, a thumb traveling between positions, a reordering row.",
	},
	"motion-ease-spring": {
		intent: "A slight overshoot that settles once.",
		whenToUse: "A control confirming a state change — a checked icon scaling up.",
		insteadOf:
			"`bounce`. Spring overshoots once and settles; bounce oscillates. Oscillation on a routine state change reads as unserious.",
	},
	"motion-ease-bounce": {
		intent: "Easing that bounces back and forth. Rarely the right choice.",
		whenToUse: "Only where a bounce is what is being shown, such as loading dots or a playful empty state. Not for entrances, and not for anything a user will see hundreds of times.",
		insteadOf:
			"`spring` for almost everything. If you are reaching for bounce to add character, you probably want `emphasized`.",
	},
	"motion-ease-linear": {
		intent: "Constant rate. No acceleration.",
		whenToUse:
			"Continuous, non-physical motion only: a spinner, a marquee, a shimmer, a progress bar filling at a known rate.",
		insteadOf:
			"any eased curve for looping motion. Easing on a loop makes a visible pulse at the seam.",
	},
}

const DENSITY: Record<string, TokenDoc> = {
	"control-xs": {
		intent: "The workspace control floor — 24px compact, 28px comfortable.",
		whenToUse: "Icon buttons and numeric fields in tool chrome; the smallest a control gets.",
		insteadOf:
			"a hardcoded height. And note this changes the control's height, never its hit area: a 24px icon button still needs a padded 44px target.",
	},
	"control-sm": { intent: "One step below default.", whenToUse: "Compact rows, dense toolbars, secondary controls." },
	"control-md": {
		intent: "The default control height. 40px page, 32px workspace.",
		whenToUse: "Almost every button, input and select. The size you get if you say nothing.",
	},
	"control-cta": {
		intent: "A prominent, touch-first action.",
		whenToUse: "The main call to action on a page, and full-width mobile actions.",
		insteadOf: "`lg`. CTA is about emphasis; `lg` is about size.",
	},
	"control-lg": { intent: "The largest control step.", whenToUse: "Hero forms, spacious marketing surfaces." },
	"button-radius": {
		intent: "The corner of every button, separate from the radius scale. A full pill by default, about 5px in the compact register.",
		whenToUse: "Changing the shape of all buttons at once: set `--theme-button-radius` in the theme or preset (`0px`, `var(--theme-radius-sm)`), and it survives nested density scopes. Tabs `variant=\"pill\"` follow it.",
		insteadOf: "`rounded-*` on a Button, which changes one, or `--theme-radius-full`, which also squares avatars and badges.",
	},
	"field-numeric-width": {
		intent: "The width of a numeric property field.",
		whenToUse: "Property grids, so every number in a panel lines up without per-field tuning.",
	},
	"control-gap": {
		intent: "The gap between an icon and a label inside a control.",
		whenToUse: "Buttons and toggles. Tightens with density so a compact control keeps its proportions.",
		insteadOf: "`gap-2`, which stays 8px in a compact region.",
	},
	"item-px": {
		intent: "The inline padding of a row inside a menu, select or list.",
		whenToUse: "Menu, Select and Combobox rows; anything that should line up with them.",
		pairsWith: ["item-gap"],
	},
	"item-gap": {
		intent: "The gap between a row's icon, label and trailing mark.",
		whenToUse: "Menu, Select and Combobox rows.",
		pairsWith: ["item-px"],
	},
	"panel-width": { intent: "The resting width of a docked panel.", whenToUse: "The default for `Panel`; Figma runs 241px, Paper 240px." },
	"panel-width-min": { intent: "How narrow a panel may be dragged.", whenToUse: "`PanelResizer` clamps to it.", pairsWith: ["panel-width-max"] },
	"panel-width-max": { intent: "How wide a panel may be dragged.", whenToUse: "`PanelResizer` clamps to it.", pairsWith: ["panel-width-min"] },
	"chrome-bar-height": { intent: "The height of a top toolbar or menubar row.", whenToUse: "`WorkspaceBar`." },
	"status-bar-height": { intent: "The height of the bottom ambient strip.", whenToUse: "`StatusBar`." },
	"tree-rail": {
		intent: "A hierarchy panel's single left edge.",
		whenToUse: "Section headers and depth-0 rows. Read it via `treeIndent(0)`, never as a literal.",
		pairsWith: ["tree-column", "tree-indent"],
	},
	"tree-column": {
		intent: "The width of a tree's disclosure and type-icon columns.",
		whenToUse: "Sizing the twisty and kind-marker slots. Also the size the marks are drawn at.",
		insteadOf:
			"a value different from `--tree-indent`. They have to be equal; see `tree-indent`.",
		pairsWith: ["tree-indent"],
	},
	"tree-indent": {
		intent: "One level of nesting in a tree.",
		whenToUse: "Via `treeIndent(depth)`. Never compute an inset by hand.",
		insteadOf:
			"anything other than `--tree-column`'s value. A step smaller than the column puts a child's content to the left of where its parent's starts, so nesting reads inverted — this shipped once as 14px against a 16px column. Asserted in themes.test.ts.",
		pairsWith: ["tree-column"],
	},
}

const TYPE_TIERS: Record<string, TokenDoc> = {
	"type-display": {
		intent: "The largest type, display-lg through display-4xl. Use it once per view at most.",
		whenToUse: "A landing page hero, a section opener on a brand surface.",
		insteadOf: "`heading-1` for page titles. Display makes a statement; headings give the page its structure. A settings page titled in display-3xl looks like an advert.",
	},
	"type-heading": {
		intent: "Structural document headings, heading-1 through heading-4.",
		whenToUse:
			"The real outline of a page. Pick the level by depth in the document, not by desired size.",
		insteadOf:
			"`display` for size, or `title` for structure. If it belongs in a table of contents, it is a heading.",
	},
	"type-title": {
		intent: "The title of a component, such as a card or dialog.",
		whenToUse: "A card's heading, a dialog title, a section label inside a panel.",
		insteadOf: "`heading-*`. A card title is not part of the page outline, and a heading tier there misleads people who navigate by headings with a screen reader.",
	},
	"type-overline": {
		intent: "The small, letter-spaced eyebrow above a title.",
		whenToUse: "An eyebrow above a marketing headline, once per view at most. Product screens rarely need one.",
		insteadOf: "`caption` with hand-added tracking. A theme can change this tier's case, for example to sentence case.",
	},
	"type-ui-title": {
		intent: "The title of what a panel or inspector is showing — the open issue, the selected object — at 14px/600 on a 20px line: one step above ui-md's 12px.",
		whenToUse: "The one title at the top of an inspector or a docked panel. Compact `text-title-lg` resolves to it, so a page title dropped into a workspace lands here on its own.",
		insteadOf: "`text-ui-md` with a heavier weight (a title the size of its own description reads as a label), or `heading-*`, which is page structure, not chrome.",
	},
	"type-ui": {
		intent: "Text in a tool's panels and bars: 10 to 12px at weights 450 to 550, set in px.",
		whenToUse: "Panel labels, tree rows, status bars and menu items.",
		insteadOf: "`body-*` or `label-*`. Those page tiers are 14 to 16px, about a third too large in a 240px panel. The px sizes are deliberate: in rem they shrank with a smaller root font size.",
	},
}

const TEXT_TIERS: Record<string, TokenDoc> = {
	body: {
		intent: "The reading tier: body-lg through body-xs. Prose and long-form content.",
		whenToUse: "Paragraphs, descriptions, help text, anything a person reads a sentence of.",
		insteadOf:
			"`label-*`. Body is for reading, label is for naming. A form's help text is body; the field's name is a label. Getting this wrong is why some UIs feel like a wall of controls.",
	},
	label: {
		intent: "The naming tier: label-lg through label-xs. Short, tighter and slightly heavier.",
		whenToUse: "Field labels, table column headers, button text, tab titles, chip text.",
		insteadOf:
			"`body-*` at the same size. Labels carry more weight and tighter leading because they are scanned, not read.",
	},
	caption: {
		intent: "The smallest page text, for details beneath something.",
		whenToUse: "Image captions, timestamps, footnotes, a card's secondary line.",
		insteadOf: "`text-overline`. A caption sits below and explains; an overline sits above and names the category.",
	},
	num: {
		intent: "Figures people read, num-2xl through num-sm: the text face with tabular lining figures. num-display is the same figures in the display face.",
		whenToUse:
			"Money, counts, metrics, percentages and table amounts. `num-display` is for figures that are the picture: a landing page's three numbers, a result, a spec, usually through FactList `appearance=\"figures\"`. `num-2xl` is the one figure a screen is for, `num-xl` and `num-lg` are secondary figures, `num-md` and `num-sm` sit in rows and cells beside `body-md` and `body-sm` text and take their size and leading unless set.",
		insteadOf:
			"`mono-*`, which reads as machine output, or `body-*`, whose proportional digits make a column ragged and shift as a value updates. In workspace chrome use `text-ui-num`.",
	},
	mono: {
		intent: "The monospace family: mono-xl through mono-sm, plus mono-caption.",
		whenToUse:
			"Code, identifiers, hashes, keyboard keys, log lines and technical readouts: text a machine wrote or will read.",
		insteadOf:
			"`num-*` for a figure a person reads (a balance, a count, a table amount). Those align just as well in the text face, and mono makes them look like output.",
	},
}

const LAYOUT: Record<string, TokenDoc> = {
	baseline: {
		intent: "One line of body text — body size × leading, rounded to divide evenly. The unit the page is set in, the way a printed page is measured in lines.",
		whenToUse:
			"Thinking about vertical space in lines: a group is ½–1 line apart, sections 2–3 lines. Read it; never set it — it derives from the type.",
		insteadOf: "a fixed pixel grid. A design with larger type gets a larger baseline, and its gaps grow with it.",
		pairsWith: ["baseline-step", "baseline-split", "leading-scale"],
	},
	"baseline-step": {
		intent: "The baseline divided into `baseline-split` equal steps — 8px at Sable's 15/24 body. Line heights round to it and the spacing scale is half of it.",
		whenToUse:
			"Indirectly, through `Stack`/`Row`/`Grid` gap numbers (one step each) and even Tailwind spacing steps (`p-4` is two steps). Spacing between blocks is whole steps of it.",
		insteadOf: "`rhythm-unit`, which is the same length today; the step is the source and the rhythm unit follows it.",
	},
	"baseline-split": {
		intent: "How many steps one baseline divides into. A theme picks it through `--theme-baseline-split`; thirds by default.",
		whenToUse:
			"In a theme, rarely: halves (2) read calmer and more editorial. Finer than thirds stops giving structure unless every value is chosen by eye.",
	},
	"type-base": {
		intent: "The base size the page type scale is built on, as a unitless px number — 16 by default. Every page tier keeps its ratio to it, so `14` rebuilds the whole scale at 14, and the baseline step and spacing follow the body down.",
		whenToUse: "When the product asks for smaller or larger type everywhere: a dense technical tool at 13-14, a reading product at 17. Set it on :root, a theme scope or a preset (`tokens.shared[\"type-base\"]: \"14\"`), not per component.",
		insteadOf: "Changing the root font-size, which also moves every rem the app wrote and the control ladder; or overriding tier sizes one by one, which breaks the ratios between them. Unitless: `14`, never `14px`.",
		pairsWith: ["leading-scale", "baseline-step"],
	},
	"screen-scale": {
		intent: "How much larger everything a person reads or hits is drawn for a screen seen from further away, as a unitless multiplier: 1 by default. It multiplies every page type tier (and through them the baseline step and spacing), the control ladder and the named Region width caps, so the proportions of the design hold at any distance.",
		whenToUse: "A screen that is not a desk monitor or a phone in the hand. Put `data-screen` on <html>: `kiosk` is 1.25, `tv` is 1.5, `presentation` is 2. For another distance set `--screen-scale` on that same `data-screen` element.",
		insteadOf: "Per-element multipliers (calc(40px * var(--scale))), viewport-unit font sizes or browser zoom, which scale some things and not others; or a large `type-base`, which leaves the controls at desk size.",
		pairsWith: ["type-base", "control-md"],
	},
	"leading-scale": {
		intent: "How open the reading text is set, as a multiple of each reading tier's leading. Compact ↔ Airy in the customizer; a theme sets `--theme-leading-scale`.",
		whenToUse:
			"To make a theme denser or airier as a whole. More leading is a longer line, so a larger step, so every gap grows with the text it spaces.",
		insteadOf:
			"setting `--spacing` by hand. That moves the spacing away from the type, and the gaps stop landing on the lines.",
	},
	"rhythm-unit": {
		intent: "The vertical rhythm base — one baseline step (8px at the default scale). Every vertical measure is a multiple of it, and it follows the type and the density control.",
		whenToUse:
			"Through `Stack`/`Row`/`Grid` gap numbers, which are rhythm units rather than pixels. A gap of 2 is 16px at the default scale, and grows or tightens with density.",
		insteadOf:
			"arbitrary vertical spacing. The rhythm is what makes unrelated sections of a page feel like one document.",
	},
	"grid-columns": {
		intent: "The column count of the content grid — 12.",
		whenToUse: "`Grid`/`Columns`, inside a region, for genuinely multi-column content.",
		insteadOf:
			"using a column span as the page's reading width. A span is not a measure — see `measure-prose`.",
	},
	"grid-gutter": {
		intent: "The gap between grid columns and rows — 2 baseline steps on phones, 3 on desktop, snapped to the step.",
		whenToUse: "`Grid`/`Columns` spacing.",
	},
	"page-inset": {
		intent: "The page's outer breathing room, left and right.",
		whenToUse: "The gutter between content and the viewport edge, at every breakpoint.",
		insteadOf:
			"a global max-width. Sable caps width per region by role, never once for the whole page.",
	},
	"measure-prose": {
		intent: "The longest comfortable line of prose, in `em`.",
		whenToUse: "Any long-form text column.",
		insteadOf:
			"a layout width. Measure and width are different things: a wide region can still hold a narrow measure, and capping the region instead makes everything else in it too narrow.",
	},
	"region-form": {
		intent: "The region cap for a form — narrow, because fields should not run long.",
		whenToUse: "Settings pages, auth screens, any column of inputs.",
		insteadOf: "`region-content`. A 700px-wide text input is harder to use, not more generous.",
	},
	"region-feed": {
		intent: "The region cap for a scrolling list of items.",
		whenToUse: "Feeds, timelines, search results.",
	},
	"region-content": {
		intent: "The default region cap for mixed page content.",
		whenToUse: "Article bodies with media, documentation, most product pages.",
	},
	"region-wide": {
		intent: "A wide region for dense or tabular content.",
		whenToUse: "Data tables, dashboards, galleries — content that genuinely needs the room.",
	},
	"region-full": {
		intent: "No width cap. Edge to edge.",
		whenToUse: "Hero imagery, full-bleed sections, and a workspace, which is always edge-to-edge.",
	},
	"region-ultrawide (legacy — prefer region-full)": {
		intent: "Deprecated. Kept so existing usage keeps resolving.",
		whenToUse: "Nothing new. Use `region-full`.",
		insteadOf: "`region-full`, which is what this became.",
	},
}

/**
 * The full map. `*-foreground` entries are generated so they cannot drift from
 * their base, and the type scale is documented per TIER rather than per token —
 * `type-display-4xl-tracking` has no intent independent of `display`.
 */
export const TOKEN_DOCS: Record<string, TokenDoc> = {
	...SEMANTIC_BASES,
	...WORKSPACE_SURFACES,
	...RADIUS,
	...MOTION,
	...DENSITY,
	...TYPE_TIERS,
	...TEXT_TIERS,
	...LAYOUT,
	foreground: {
		intent: "The default text color, for `background`.",
		whenToUse: "Body text and any content sitting directly on the page.",
		insteadOf: "any other surface's text color. On `card`, `popover`, `panel` or a tone, use that surface's own `-foreground`.",
		pairsWith: ["background"],
	},
	...Object.fromEntries(
		[
			"card",
			"popover",
			"primary",
			"secondary",
			"accent",
			"destructive",
			"success",
			"tone-3",
			"tone-2",
			"tone-1",
			"tone-info",
			"tone-warning",
			"highlight",
			"overlay",
			"sidebar",
			"sidebar-primary",
			"sidebar-accent",
			"canvas",
			"panel",
		].map((base) => [`${base}-foreground`, foregroundDoc(base)]),
	),
	...Object.fromEntries(
		Object.entries(STATUS_TEXT).map(([base, intent]) => [
			`${base}-text`,
			{
				intent,
				whenToUse: `Write \`text-${base}\`, \`border-${base}\` or \`ring-${base}\` for text, icons, borders and focus rings. They read this token; only \`bg-${base}\` reads the fill.`,
				insteadOf: `\`${base}\` itself for marks on a page. The fill is tuned to carry a label (dark mode lowers it under white text), which can leave it too dark to read on a dark card.`,
				pairsWith: ["background", "card", "popover", "muted"],
			} satisfies TokenDoc,
		]),
	),
	...Object.fromEntries(
		Object.entries(MARKS).map(([base, intent]) => [
			`${base}-mark`,
			{
				intent,
				whenToUse: `A meter or progress fill, a segmented bar, a status dot, a chart series, or the soft tint behind a badge or note (\`bg-${base}-mark/15\`). It is the \`${base}\` hue, lifted and more saturated. Held to 2:1 on the page, which is enough to see it, because text beside it says the same thing. Every bundled theme tunes its own; a preset sets \`--theme-${base}-mark\` or gets one derived from \`${base}\`.`,
				insteadOf: `\`bg-${base}\` on a mark. The fill is dark enough to carry a white label, so a meter or dot painted with it looks brown, dark green or plum. For text use \`text-${base}\`. A graphic with no text beside it needs 3:1 (WCAG 1.4.11): use the fill or add the text.`,
				pairsWith: ["background", "card"],
			} satisfies TokenDoc,
		]),
	),
	"primary-text": {
		intent: "The brand color as text, for links and text actions.",
		whenToUse: "Write `text-primary`: it reads this token, and only `bg-primary` reads the fill. For a link, a text action, the title of the track that is playing, the number of the current step. Held to 4.5:1 on `background`, `card` and `muted`. It is `primary` itself unless that is too dark to read in dark mode, or too pale in light mode; then the same hue moves until it reads. A preset sets `theme-primary-text` only where that is not enough.",
		insteadOf: "`var(--primary)` as a text color. The fill is tuned to carry its label, which can leave it well under 4.5:1 as text on a dark card. For a label on the fill itself use `text-primary-foreground`, and for a line or dot use `primary-mark`.",
		pairsWith: ["background", "card", "muted"],
	},
	"primary-mark": {
		intent: "The brand color as a line, dot or bar, such as a progress fill or the ring of a chosen radio.",
		whenToUse: "The ring and dot of a chosen radio, the edge of a selected card or checked box, a switch track, the filled part of a meter, progress bar or slider, a bar beside the current item. Held to 3:1 on `background`, `card` and `muted`. It is `primary` itself unless a dark-mode primary is too dark to show; then it is the same color, lifted. A preset sets `theme-primary-mark` only where the lift is not enough.",
		insteadOf: "`bg-primary` or `border-primary` on something with no label in it. The fill is tuned to carry its label, and in dark mode that can leave it under 3:1 on a card. The fill of a button or badge stays `primary`, because its label is measured against it.",
		pairsWith: ["background", "card", "muted"],
	},
	...Object.fromEntries(
		[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [
			`chart-${n}`,
			{
				intent: `The color of series ${n} in a chart that doesn't set its own.`,
				whenToUse: `Read through \`chartColor(${n - 1})\` (or \`var(--chart-${n})\`) for a series whose color carries no meaning (a category, a product, a region), and to hand the theme's palette to a charting library. Take the slots in order: the set is checked in this order, so skipping slots can put two similar hues side by side. Past eight series, fold the rest into "Other".`,
				insteadOf: `A tone mark (\`tone-1-mark\`, \`success-mark\`) when the color means something, such as red for errors; readers won't connect a chart color with a status. Don't use a palette step such as \`blue-500\` either: those are tuned for tints and text, not for telling eight series apart with color blindness.`,
				pairsWith: ["background", "card"],
			} satisfies TokenDoc,
		]),
	),
}

/**
 * Docs for the two extra tiers the typography utilities expose but the type
 * SCALE contract does not — body and label are the page register's reading and
 * control tiers, and mono is its own family.
 */

/**
 * Layout foundation. These are not colours or sizes but the page's skeleton, and
 * they were entirely undocumented.
 */

/**
 * Advertised name → canonical doc key. `registry.tokens` advertises the UTILITY
 * name (`radii.none`, `typography.body-md`) while the theme contract uses the CSS
 * variable name (`theme-radius-none`, `type-display-4xl-size`). One alias table
 * beats two copies of the prose.
 */
const ALIASES: Record<string, string> = {
	none: "theme-radius-none",
	xs: "theme-radius-xs",
	sm: "theme-radius-sm",
	md: "theme-radius-md",
	lg: "theme-radius-lg",
	xl: "theme-radius-xl",
	full: "theme-radius-full",
	"theme-leading-scale": "leading-scale",
	"theme-baseline-split": "baseline-split",
}

/**
 * Resolve a token to its doc, by exact key, then alias, then longest tier prefix
 * — so `type-display-4xl-tracking`, `display-4xl` and `body-md` all resolve.
 */
export function tokenDoc(token: string): TokenDoc | undefined {
	if (TOKEN_DOCS[token]) return TOKEN_DOCS[token]
	const alias = ALIASES[token]
	if (alias && TOKEN_DOCS[alias]) return TOKEN_DOCS[alias]

	// Longest prefix wins, so `type-ui-*` never resolves through `type-u`, and
	// `title-sm` prefers `type-title` over a shorter accidental match.
	const tiers = { ...TYPE_TIERS, ...TEXT_TIERS }
	const keys = Object.keys(tiers).sort((a, b) => b.length - a.length)
	for (const k of keys) {
		if (token === k || token.startsWith(`${k}-`)) return tiers[k]
		// Utility form: `display-4xl` against the `type-display` tier key.
		const bare = k.replace(/^type-/, "")
		if (token === bare || token.startsWith(`${bare}-`)) return tiers[k]
		const normalized = token.replace(/^type-/, "")
		if (normalized === bare || normalized.startsWith(`${bare}-`)) return tiers[k]
	}
	return undefined
}
