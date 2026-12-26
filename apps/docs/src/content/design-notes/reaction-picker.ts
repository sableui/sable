import type { DesignNotes } from "."

export default {
	intro: "The quick row of emoji for reacting to a message. It works in a popover, as a bar over the message, or at the top of its right-click menu.",
	do: [
		"Keep the set to six to eight. Put the full emoji list behind a \"more\" button.",
		"Show which reactions the person already gave, and let them take one back.",
		"Offer a visible way to react as well as the right-click menu.",
	],
	dont: [
		"Use it to rate an answer. Use feedback.",
		"Put this row inside a menu. Use the menu's own reactions row.",
	],
} satisfies DesignNotes
