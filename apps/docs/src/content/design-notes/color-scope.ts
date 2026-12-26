import type { DesignNotes } from "."

export default {
	intro: "Recolors everything inside it from one color that comes with the content, like an album cover. Text and controls stay readable whatever the color is.",
	do: [
		"Wrap the whole region that shares the color, controls and menus included.",
		"Use the lightest strength for a subtle lean, and the strongest for a single view like now playing.",
		"Use the color your data already sends with the image, so it's there on first load.",
	],
	dont: [
		"Use it for a product's brand color. Make a preset.",
		"Put a photo or another color behind the text. Contrast is only checked against its own background.",
		"Wrap every tile in a long grid. It slows the page.",
	],
} satisfies DesignNotes
