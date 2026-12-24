import type { Foundation } from "./types"

const color: Foundation = {
	slug: "color",
	title: "Colour",
	summary:
		"Tokens say which colour a thing takes. These rules say how much colour a screen carries, and where: most of it neutral, one brand colour, status hues kept for status.",
	headline: "1 brand colour · neutrals for most of the screen · status hues for status only · every colour a role or a step",
	vocabularies: [
		{
			title: "Where a colour comes from",
			note: "Reach for the first that fits. Each follows the theme and both colour modes.",
			terms: [
				{ name: "Roles", value: "bg-card · text-muted-foreground · bg-primary", use: "Surfaces, text and actions. Most of every screen." },
				{ name: "Status", value: "destructive · success · tone-warning · tone-info", use: "An outcome or a risk, and nothing else." },
				{ name: "Tones", value: "tone-1 · tone-2 · tone-3", use: "Categories the product defines: plans, series, kinds of content." },
				{ name: "Generated palette", value: "tone=\"teal\" · bg-blue-100 text-blue-800", use: "Tags, avatars, labels and illustration that need more colours than three tones." },
				{ name: "Chart series", value: "chart-1 … chart-8", use: "Series that name no colour take these in order." },
			],
		},
		{
			title: "A screen's share of colour",
			note: "A starting point for a screen that reads flat or busy, not a target. Strong products sit at both ends: Mercury's home is 0.3% saturated colour and Revolut's is about half the screen. What they share is that the colour has one job. Choose the posture for this product, quiet with colour for state and the one action, or a brand colour carried with conviction in one place, and do not take the quiet end by default.",
			terms: [
				{ name: "Neutral", value: "most of it", use: "The page, surfaces and body text: background, card, foreground." },
				{ name: "Supporting", value: "the rest", use: "Quieter fills and secondary text: muted, secondary, border, muted-foreground." },
				{ name: "Accent", value: "a few percent at most", use: "The brand colour, on what the screen is for: the one primary action, an on-state, one focal element. Rare enough that it reads as a signal. Selected navigation is a neutral fill." },
			],
		},
	],
	rules: [
		{
			rule: "Most of a screen is neutral. Saturated colour goes where attention should land.",
			inspect: ["saturated-share"],
			why: "A bright colour that looks good as a swatch is tiring across a whole screen, and an accent used everywhere stops pointing at anything.",
		},
		{
			rule: "One brand colour. Everything else is a neutral, a status colour or a category colour.",
			why: "People learn one colour as the product's. A second and third brand colour compete with it and with the status colours.",
		},
		{
			rule: "The colour that marks an action marks only actions.",
			inspect: ["action-colour-heading"],
			why: "When the theme's primary is a colour, a heading or decorative icon painted with it looks clickable. Decoration takes a tone or a palette family.",
		},
		{
			rule: "Red and green belong to status. A category on a screen that shows status takes another family.",
			why: "A red tag beside a failed row reads as a second error, and a green one as a pass, whatever the label says.",
		},
		{
			rule: "Pick a role or a step. Never invent a shade.",
			why: "A lighter blue for a background or a darker one for hover already exists as a step that follows the theme and the mode. A hand-mixed hex follows neither.",
			enforcedBy: "sable-lint: inline-color, palette-ref",
		},
		{
			rule: "Hierarchy survives greyscale.",
			inspect: ["hue-only-action"],
			why: "If the primary action and the focal point disappear when the screen is turned grey, colour is doing the work that size, weight, space and contrast should share. Check it on the rendered screen with filter: grayscale(1) on the root.",
		},
		{
			rule: "A preset's neutrals lean toward its brand hue.",
			why: "Pure grey looks out of place beside a strong brand colour. Give background, card, muted, border and foreground a little of the brand's hue (warm with warm, cool with cool); the generated neutral family and the shadows follow them.",
		},
		{
			rule: "Dark mode is authored, not inverted. The page is a dark grey, surfaces lighten as they rise, and a fill moves its lightness and keeps its hue.",
			why: "Pure black leaves no room below the page for a shadow and none above it for a step. Sable keeps tones vivid in dark mode instead of desaturating them: label-contrast holds the labels, and the -mark tokens lift colour that carries no text.",
			enforcedBy: "contrast.test.ts; sable-lint: label-contrast, colour-modes warning",
		},
		{
			rule: "On a coloured fill, every line of text takes the fill's own ink (bg-primary with text-primary-foreground). Rank the lines by size, weight and space. A large coloured area that needs a quieter ink is a ColorScope.",
			inspect: ["quiet-ink-on-fill"],
			why: "text-muted-foreground is tuned for the page, card, muted and popover surfaces. On bg-primary it measures 1.1:1 to 3:1 in every bundled theme. Fading the fill's ink is no way round it: a label pair may sit just above 4.5:1, so at 80% it can fail. ColorScope works out a secondary ink that holds 4.5:1 on its own ground.",
		},
		{
			rule: "Judge a colour where it is used, in every mode the app ships.",
			why: "The same grey reads lighter on black than on white, and an orange changes beside blue. A swatch or a token report says nothing about the rendered screen.",
		},
	],
	noGos: [
		{
			never: "A colour wash on every card, or a different hue for every section.",
			instead: "Neutral surfaces, with colour on the one element each view is for.",
			why: "When everything is coloured, nothing is emphasised.",
		},
		{
			never: "text-primary or bg-primary on a heading, a decorative icon or an illustration.",
			instead: "text-foreground for the heading; a tone or a palette family for decoration.",
			why: "Primary says 'do this'. Spent on decoration, it no longer tells the reader where they can act.",
		},
		{
			never: "tone=\"red\" or tone=\"green\" for a category that sits near real status.",
			instead: "Another family (teal, blue, purple, pink, orange), and the status tones for status.",
			why: "Red and green carry meaning before the label is read.",
		},
		{
			never: "A pure black page, or pure grey neutrals under a saturated brand colour, in a preset.",
			inspect: ["black-page"],
			instead: "A dark grey page (the bundled themes sit at 14–22% lightness) and neutrals carrying a little of the brand hue.",
			why: "Black flattens the surface ladder; untinted grey makes the brand colour look pasted on.",
		},
		{
			never: "Lowering a tone's chroma in dark mode to calm it.",
			instead: "Keep the hue and chroma and move the lightness; use the -mark token on bars, dots and washes.",
			why: "A desaturated status colour on a dark surface turns to mud. The contrast gates already hold the pairs that carry text.",
		},
	],
	details: [
		{
			title: "A category tag beside status",
			before: '<Badge tone="red">Marketing</Badge>',
			after: '<Badge tone="purple">Marketing</Badge>',
			why: "Red beside a status column reads as a failure. Purple classifies without claiming an outcome.",
		},
		{
			title: "A section heading",
			before: '<h2 className="text-heading-2 text-primary">Usage</h2>',
			after: '<h2 className="text-heading-2 text-foreground">Usage</h2>',
			why: "Under a coloured primary the heading looked like a link. Ink is the heading colour in every theme.",
		},
	],
	related: ["token-intent", "surfaces", "accessibility", "color-mode", "sable token palette"],
}

export default color
