import type { ComponentMeta } from "../../lib/meta"

export const toggleMeta: ComponentMeta = {
	name: "Toggle",
	summary:
		"Pressed-state button over Base UI Toggle, plus ToggleGroup for shared single- or multi-select rows. Pressed styling reads from data-[pressed].",
	status: "stable",
	keywords: [
		"toggle",
		"pressed",
		"button state",
		"toolbar",
		"segmented control",
		"segmented",
		"toggle group",
		"button group",
		"view switcher",
	],
	usage: {
		description: "Use Toggle for button-like controls that can be pressed on or off within a toolbar or compact control set.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use it for transient UI modes such as bold, preview, pin, or favorite.",
			},
			{
				guidance: "do",
				description: "Make the pressed state visually and programmatically clear.",
			},
			{
				guidance: "do",
				description: "Use ToggleGroup appearance=\"segmented\" for a single-select view switch (List / Grid). It is the same capsule ThemeSwitcher wears — do not hand-build a track around a row of toggles.",
			},
			{
				guidance: "do",
				description: "Use ToggleGroup appearance=\"tiles\" when totals are the switch for what a chart plots: each Toggle a caption over a figure, square, edge to edge in the card and padded from its --card-p. Do not restyle Toggles with rounded-none, borders and padding to get there.",
			},
			{
				guidance: "do",
				description: "Use ToggleGroup appearance=\"list\" for a pick-one or pick-many list with a count, price or unit at each row's end: `<Toggle value=\"cars\" trailing=\"24\">Cars</Toggle>`. A filter, a map's legend, the parts of a configurator. When each option needs a sentence or a form submits it, use RadioCard or CheckboxCard.",
			},
			{
				guidance: "do",
				description: "For a live preview, keep the highlighted option apart from the chosen one: onHighlightChange sets it, onValueChange commits, and the screen shows `highlighted ?? value`. Leaving the list or Escape reports null, so the choice comes back without any undo of your own.",
			},
			{
				guidance: "do",
				description: "Over a picture, a map or a scene use variant=\"floating\", inside data-floating=\"glass\" where the product wants glass. The pressed option is the material's two colours reversed; do not put an accent fill on it.",
			},
			{
				guidance: "dont",
				description: "Do not use Toggle for persistent application settings; use Switch.",
				instead: ["Switch"],
			},
			{
				guidance: "dont",
				description: "Do not leave an icon-only Toggle without an accessible name. It announces as \"button, pressed\", which tells a screen-reader user the state but never what the state applies to.",
			},
		],
		anatomy: [
			{
				name: "Toggle",
				required: true,
				description: "A single pressed or unpressed control.",
			},
			{
				name: "ToggleGroup",
				required: false,
				description: "A coordinated group of toggle choices.",
			},
			{
				name: "ToggleGroupItem",
				required: false,
				description: "One toggle inside a group — an alias of Toggle, so <Toggle value=\"…\"> inside a ToggleGroup is the same thing.",
			},
		],
	},
	related: {
		components: [
			"Switch",
			"Button",
			"Tabs",
		],
	},
	props: [
		{
			name: "appearance",
			type: '"default" | "segmented" | "tiles" | "list"',
			default: '"default"',
			description:
				"On ToggleGroup: `default` is a loose row of toggles; `segmented` draws the capsule segmented control (one track, the pressed option filled) shared with ThemeSwitcher. Single-select segmented draws ONE fill that glides to the pressed option and resizes to its label, and always keeps an option chosen: pressing the chosen one does nothing. Multi-select keeps a fill per pressed option. `tiles` makes each toggle a stat tile (caption over figure), square and edge to edge, padded from the card's --card-p and divided by hairlines, with the pressed tile filled; single-select tiles also keep one chosen. `list` is one large row per option, with `trailing` figures lined up at the end; it is vertical, so Up and Down move through it, and a single-select list keeps one chosen under one gliding fill. Toggles inside inherit it.",
		},
		{
			name: "size",
			type: '"sm" | "md"',
			default: '"sm"',
			description:
				"On ToggleGroup or a lone Toggle: `sm` is a 34px segmented track (32px loose toggles); `md` matches the height of a default Button, Input or NumberField, on touch screens too. Use `md` whenever the group shares a row with one of those.",
		},
		{
			name: "variant",
			type: '"default" | "floating"',
			default: '"default"',
			description:
				"On ToggleGroup or a lone Toggle: `floating` is for a control over a picture or a scene. The track (or each loose toggle) wears the theme's floating material, solid or glass, and the pressed option reverses its two colours.",
		},
		{
			name: "onHighlightChange",
			type: "(value: string | null) => void",
			description:
				"On ToggleGroup: the option under the pointer or reached with the keyboard, before it is chosen; null when there is none, on leaving the group, and on Escape. For a preview that commits on select: show `highlighted ?? value`. Not reported for touch, where a tap chooses.",
		},
		{
			name: "leading",
			type: "ReactNode",
			description: "On Toggle: before the label, an icon, a colour dot, a thumbnail.",
		},
		{
			name: "trailing",
			type: "ReactNode",
			description: "On Toggle: after the label, a count, a price or a unit, in tabular figures. In a list it stands at the row's end. It is read as part of the option's name.",
		},
		{
			name: "stretch",
			type: "boolean",
			default: "false",
			description: "On ToggleGroup: run the whole width, sharing it equally between the toggles.",
		},
		{
			name: "multiple",
			type: "boolean",
			default: "false",
			description:
				"On ToggleGroup: allow several toggles pressed at once. The default is single-select, which behaves like a radio group.",
		},
		{
			name: "motion",
			type: '"full" | "subtle" | "off"',
			default: '"full"',
			description:
				"On ToggleGroup: how much motion this component uses: `full` (default) inherits the app's policy, `subtle` keeps feedback and drops the glide, `off` stills it. It can only turn motion down — it never overrides a reader's reduce-motion setting.",
		},
		{
			name: "Toggle",
			type: "Base UI Toggle props (pressed, defaultPressed, onPressedChange, disabled, value) + className",
			default: "defaultPressed: false",
			description:
				"A two-state button. Uncontrolled via defaultPressed; controlled via pressed + onPressedChange. Pass value to identify it inside a ToggleGroup.",
		},
	],
	subcomponents: [
		{
			name: "ToggleGroup",
			type: "Base UI ToggleGroup props (value, defaultValue, onValueChange, multiple, disabled, orientation, loopFocus) + appearance?: \"default\" | \"segmented\" | \"tiles\" | \"list\" + variant?: \"default\" | \"floating\" + onHighlightChange + motion?: \"full\" | \"subtle\" | \"off\" + className",
			description:
				"Groups child Toggles and shares pressed state across them — each Toggle inside carries a value. Defaults to multiple: false (single-select) — the fit for view-mode switches and segmented controls; pass multiple to allow several pressed at once, e.g. a row of formatting toggles.",
		},
		{
			name: "ToggleGroupItem",
			type: "Alias of Toggle",
			description:
				"Re-export of Toggle for group composition — a Toggle carrying a value is the group item.",
		},
	],
	variants: {
		appearance: ["default", "segmented", "tiles", "list"],
		variant: ["default", "floating"],
		size: ["sm", "md"],
	},
	tokensUsed: ["muted-foreground", "foreground", "accent", "accent-foreground", "card", "border", "ring", "floating", "floating-foreground", "floating-hover", "floating-press", "floating-selected", "floating-selected-foreground", "floating-focus", "floating-disabled-foreground"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Toggle",
			why: "Toggles arrive with the toolbar or header they sit in. Animating each one in would make a row of controls ripple for no reason.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Toggle",
			why: "Hover and the pressed fill ease rather than flip, so pressing reads as the same button changing state, not a different button appearing.",
		},
		{
			slot: "response",
			recipe: "motion-press",
			part: "Toggle",
			why: "The small settle under the finger confirms the press landed before the state change is read — the difference matters most on touch, where there is no hover.",
		},
		{
			slot: "transition",
			recipe: "motion-glide",
			part: "Segmented fill",
			why: "In a single-select segmented group one fill travels to the chosen option and stretches to its label, so a view switch reads as one control now pointing elsewhere. Measured, because labels differ in width. Expressive: motion=\"subtle\" lands it in place.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Toggle",
			why: "A toggle commits instantly. Work that follows from the new state shows where its result appears, not on the control.",
		},
	],
	a11y: [
		"Base UI sets aria-pressed on each Toggle and manages the pressed/disabled states.",
		"ToggleGroup provides arrow-key roving focus across its items; loopFocus wraps at the ends. A list moves with Up and Down.",
		"In forced colors the pressed option of a list or a floating group takes the system's selected colours.",
		"onHighlightChange is visual preview only: focus moves, the pressed state does not, so a screen reader hears each option and its state as it always did. Announce nothing for a preview; the choice is announced when it is made. Escape ends a preview without closing the dialog around it.",
		"Pressed styling reads from the data-[pressed] attribute; disabled items are dimmed and non-interactive.",
		"Always supply an aria-label (or visible text) when a Toggle holds only an icon.",
	],
	examples: [
		{
			label: "Standalone",
			code: '<Toggle aria-label="Mute">Mute</Toggle>',
		},
		{
			label: "Single-select group",
			code: '<ToggleGroup defaultValue={["list"]}><Toggle value="list" aria-label="List view"><Icon name="list" /></Toggle><Toggle value="grid" aria-label="Grid view"><Icon name="grid" /></Toggle></ToggleGroup>',
		},
		{
			label: "Segmented view switch",
			code: '<ToggleGroup appearance="segmented" defaultValue={["list"]} aria-label="View"><Toggle value="list" aria-label="List view"><Icon name="list" /></Toggle><Toggle value="grid" aria-label="Grid view"><Icon name="grid" /></Toggle></ToggleGroup>',
		},
		{
			label: "Segmented with labels, subtle motion",
			code: '<ToggleGroup appearance="segmented" motion="subtle" defaultValue={["week"]} aria-label="Range"><Toggle value="day">Day</Toggle><Toggle value="week">Week</Toggle><Toggle value="month">Month</Toggle></ToggleGroup>',
		},
		{
			label: "Stat tiles that switch a chart",
			code: '<Card className="overflow-hidden"><ToggleGroup appearance="tiles" defaultValue={["desktop"]} aria-label="Device"><Toggle value="desktop"><span className="text-caption text-muted-foreground">Desktop</span><span className="text-num-lg">12,480</span></Toggle><Toggle value="mobile"><span className="text-caption text-muted-foreground">Mobile</span><span className="text-num-lg">9,215</span></Toggle></ToggleGroup></Card>',
		},
		{
			label: "List with counts",
			code: '<ToggleGroup appearance="list" defaultValue={[""]} aria-label="Kind"><Toggle value="" trailing="148">All</Toggle><Toggle value="cars" trailing="96">Cars</Toggle><Toggle value="bikes" trailing="52">Bikes</Toggle></ToggleGroup>',
		},
		{
			label: "Over a picture, on glass",
			code: '<div data-floating="glass"><ToggleGroup variant="floating" appearance="segmented" size="md" defaultValue={["map"]} aria-label="View"><Toggle value="map">Map</Toggle><Toggle value="photo">Photo</Toggle></ToggleGroup></div>',
		},
		{
			label: "Multi-select group",
			code: '<ToggleGroup multiple defaultValue={["bold"]}><Toggle value="bold">Bold</Toggle><Toggle value="italic">Italic</Toggle></ToggleGroup>',
		},
	],
}
