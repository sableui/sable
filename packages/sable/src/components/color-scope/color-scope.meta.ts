import type { ComponentMeta } from "../../lib/meta"

export const colorScopeMeta: ComponentMeta = {
	name: "ColorScope",
	status: "beta",
	summary:
		"Re-colors everything inside it from one color that arrives with the content, such as an album cover, and keeps every text and control pair at WCAG AA whatever that color is. Popups opened inside carry the colors too, and follow a seed that arrives or changes while they are open.",
	keywords: ["ambient", "ambient color", "artwork color", "album", "album art", "cover", "dynamic color", "dynamic color", "tint", "flood", "now playing", "color extraction", "adaptive color", "theme from image"],
	usage: {
		description:
			"Use it when the color belongs to the item on screen and not to the product: an album page that leans toward its cover, a now-playing view flooded with it, a card per category. It derives Sable's semantic tokens from the `seed` and paints its own ground, so ordinary components inside follow with no color classes. Three strengths: `ambient` is a neutral that leans toward the seed, `tinted` is a clear tint, `flood` uses the seed as the ground. A gray, white or black seed stays gray, white or black, and a neon or mid-tone one is moved until text reads on it. For a product's own colors, author a preset.",
		bestPractices: [
			{ guidance: "do", description: "Pass the color the API already sends with the image (Apple Music's `artwork.bgColor`, hex with or without `#`). It is there on the first render, on the server too. Fall back to `colorFromArtwork(url)`, which needs CORS and resolves to null without it." },
			{ guidance: "do", description: "Pass `mode` when the scope sits in a page: `auto` follows the seed, so a white cover opens a light area in a dark app. That suits a whole-window player and rarely suits a card or a page section." },
			{ guidance: "do", description: "Put it around the whole region that shares the color, controls and menus included, so buttons, focus rings and popups are re-inked together." },
			{ guidance: "dont", description: "Do not use it to give a product its brand color or a section some variety. A preset is authored for both modes and holds everywhere; a scope is for color that changes with the content." },
			{ guidance: "dont", description: "Do not override its ground with a `bg-*` class or a photo and keep the text: contrast is guaranteed against the scope's own surfaces. Over an image, give the text a Card or a scrim." },
			{ guidance: "dont", description: "Do not flood a list or a grid of small tiles. Many strong grounds side by side compete with the covers they came from; use `ambient` or `tinted` there, or leave the tiles neutral.", instead: ["MediaTile"] },
			{ guidance: "dont", description: "Do not wrap every tile of a long grid in one. Each writes about eighty properties, and 500 of them take seconds to lay out. Put `sable-surface sable-surface-ambient` on the tile with `style={{ \"--ambient\": color }}`: the card leans toward the color, the theme's text stays readable on it, and it costs what a plain card does." },
		],
	},
	related: { components: ["MediaImage", "MediaTile", "PlayerBar", "GradientArt", "Card"] },
	props: [
		{ name: "seed", type: "string | { l, c, h } | null", description: "The color to build from: hex (`#` optional), `rgb()`, `hsl()`, `oklch()`, `oklab()`, `color(srgb …)`, or OKLCH channels. Null, or a value it cannot read such as `var()`, leaves the theme's colors in place." },
		{ name: "strength", type: '"ambient" | "tinted" | "flood"', default: '"ambient"', description: "How much of the seed reaches the ground: a neutral that leans toward it, a clear tint, or the seed itself." },
		{ name: "mode", type: '"auto" | "light" | "dark"', default: '"auto"', description: "Light or dark surfaces. `auto` follows the seed's own lightness." },
		{ name: "accent", type: "string | { l, c, h } | null", description: "A second color from the same source, for `primary` and `ring`. Defaults to the seed." },
		{ name: "hues", type: 'Partial<Record<"neutral" | "destructive" | "success" | "tone-warning" | "tone-info" | "tone-1" | "tone-2" | "tone-3", string | { l, c, h }>>', description: "Hues to keep from a preset: `neutral` is what a gray seed falls back to, the rest are status and category colors. Defaults to the Sable theme's." },
		{ name: "render", type: "ReactElement | function", description: "Put the scope on your own element instead of a `<div>`: `render={<main />}`." },
	],
	variants: { strength: ["ambient", "tinted", "flood"], mode: ["auto", "light", "dark"] },
	tokensUsed: ["background", "foreground"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "The colors are in the first paint, from the server too. A color that loads later eases in from the theme's, through the transition below." },
		{ slot: "response", recipe: "none", part: "Root", why: "A ground, not a control; the components on it keep their own responses." },
		{ slot: "transition", recipe: "custom", part: "Root", why: "A new seed eases the ground, ink and controls together over --motion-duration-slower, so the next track reads as the same player in a new light instead of a new screen. It runs on registered custom properties, which no recipe covers, and is immediate under reduced motion." },
		{ slot: "activity", recipe: "none", part: "Root", why: "It never shows work in progress; without a seed it simply keeps the theme." },
	],
	a11y: [
		"Keeps `primary` visibly apart from `foreground`, in lightness or chroma, so a text action does not read as plain text. On a deep or gray flood the difference is small and can match muted text: use a filled or outlined Button there, not a bare colored word.",
		"Holds 4.5:1 for foreground, muted-foreground, primary and status text on background, card, popover and muted, and for every label on its fill; 3:1 for the focus ring and control edges on the same surfaces. Tested over a grid of seeds in every strength and mode.",
		"`border` and `input` stay quiet dividers, as in every Sable theme. An edge that is the only sign of a control uses `control-border`, which holds 3:1.",
		"Color is the only thing it changes. Name the item in text; the color of its cover says nothing to someone who cannot see it.",
	],
	examples: [
		{
			label: "Album header on an ambient ground",
			code: `<ColorScope seed="7a2e1d" mode="dark" className="rounded-lg p-6">
	<Row gap={3} align="center">
		<MediaImage src="/covers/low-tide.jpg" alt="" className="size-32 rounded-md" />
		<Stack gap={1}>
			<h1 className="text-heading-2">Low Tide, High Noon</h1>
			<p className="flex flex-wrap gap-x-3 text-body-md text-muted-foreground">
				<span>Mara Okafor</span> <span>2024</span> <span>11 songs</span>
			</p>
			<Button>Play</Button>
		</Stack>
	</Row>
</ColorScope>`,
		},
		{
			label: "Flooded now playing",
			code: `<ColorScope seed="f2c230" accent="8c1c13" strength="flood" render={<main />} className="grid min-h-dvh place-items-center p-8">
	<Stack gap={2} align="center">
		<MediaImage src="/covers/gold-rush.jpg" alt="" className="size-64 rounded-lg" />
		<h1 className="text-heading-1">Gold Rush</h1>
		<p className="text-body-lg text-muted-foreground">The Assay Office</p>
		<Menu>
			<MenuTrigger render={<Button variant="secondary">More</Button>} />
			<MenuContent>
				<MenuItem>Add to library</MenuItem>
				<MenuItem>Go to album</MenuItem>
			</MenuContent>
		</Menu>
	</Stack>
</ColorScope>`,
		},
		{
			label: "A card per category",
			code: `<Grid cols={3} gap={2}>
	{[
		{ name: "Field recordings", color: "2f6b4f" },
		{ name: "Late night", color: "3b2f7a" },
		{ name: "Brass", color: "b5651d" },
	].map((category) => (
		<ColorScope key={category.name} seed={category.color} strength="tinted" mode="light" render={<Card />}>
			<CardHeader>
				<CardTitle>{category.name}</CardTitle>
				<CardDescription>Updated on Friday</CardDescription>
			</CardHeader>
		</ColorScope>
	))}
</Grid>`,
		},
	],
}
