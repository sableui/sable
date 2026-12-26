import type { DesignNotes } from "."

export default {
	intro: "A small calendar page showing the month and day. Put it at the start of an event, booking or deadline when people scan by date.",
	do: [
		"Put the title and the full time in text beside it.",
		"Use it on every row of the list, so the dates line up.",
	],
	dont: [
		"Use it for timestamps like \"2 hours ago\". Use relative time.",
		"Stretch it or recolor it row by row.",
	],
} satisfies DesignNotes
