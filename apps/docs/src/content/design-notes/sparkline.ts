import type { DesignNotes } from "."

export default {
	intro: "A tiny chart with no axes that sits next to a number and shows where it has been. Use it in stat cards and table rows.",
	do: [
		"Pair it with the current value and its change in text.",
		"Name the measure and the period for screen readers.",
	],
	dont: [
		"Make it the only place a number appears.",
		"Compare two sparklines as if they shared a scale. Use a line chart.",
	],
} satisfies DesignNotes
