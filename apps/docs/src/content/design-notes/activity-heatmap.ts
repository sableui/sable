import type { DesignNotes } from "."

export default {
	intro: "One square per day, darker on busier days, across weeks or months. Use it to show the rhythm of something daily, like commits, habits or orders.",
	do: [
		"Name what the number counts, like \"contributions\", so every day reads clearly.",
		"Leave the automatic levels on, so one exceptional day doesn't wash out the rest.",
		"Put any totals beside it, in the same card.",
	],
	dont: [
		"Use it when people must compare exact amounts. Use a bar chart.",
		"Use it for a single month of marked days. Use a calendar.",
	],
} satisfies DesignNotes
