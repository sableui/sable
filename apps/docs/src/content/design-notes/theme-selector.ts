import type { DesignNotes } from "."

export default {
	intro: "A picker for presets, where each option is a miniature of the preset's own colors, type and corners. Show tiles on a settings page or rows in a panel.",
	do: [
		"Use the list layout in popovers, menus and docked panels.",
		"Preview presets in the light or dark mode actually in use.",
	],
	dont: [
		"Use it for light, dark or system mode. Use the theme switcher.",
		"Put the tiles in a narrow tool panel, where they clip. Use the list layout.",
	],
} satisfies DesignNotes
