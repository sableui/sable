import type { DesignNotes } from "."

export default {
	intro: "Joins a few related buttons into one control, like zoom out, reset and zoom in. It also makes a split button, where a chevron opens more options.",
	do: [
		"Keep every button in the group the same height.",
		"In a split button, put the main action first and the chevron second.",
		"Name the group for screen readers when the buttons alone don't say what they act on.",
	],
	dont: [
		"Use it for a choice that stays selected. Use a toggle group.",
		"Round or border the buttons yourself to make them meet. The group does that.",
	],
} satisfies DesignNotes
