import type { DesignNotes } from "."

export default {
	intro: "Changes a short label in place with a small animation. Use it when an action changes the words, like an invoice going from Draft to Sent.",
	do: [
		"Keep it beside the control that changed it.",
		"Announce the change to screen readers only when they would otherwise miss it.",
	],
	dont: [
		"Use it for numbers. Use a number ticker.",
		"Use it for text that arrives a word at a time. Use streaming text.",
		"Cycle through messages on a timer.",
	],
} satisfies DesignNotes
