import type { DesignNotes } from "."

export default {
	intro: "Tips a card or image slightly toward the mouse, for a little depth. It's decoration, so the content must work without it.",
	do: [
		"Use it on one illustrative card or image.",
		"Keep the angle small, and check that it doesn't run into its neighbors.",
		"Put the action in a button or link inside it.",
	],
	dont: [
		"Use it on text people need to read closely.",
		"Expect it on touch screens or with reduced motion. It stays still there.",
	],
} satisfies DesignNotes
