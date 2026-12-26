import type { DesignNotes } from "."

export default {
	intro: "Compares the overall shape of a few profiles across five to eight measures, like skills or product scores. For exact values, use a bar chart.",
	do: [
		"Use the same scale for every measure, with more always meaning better.",
		"Show outlines only when two shapes overlap heavily.",
	],
	dont: [
		"Use it for fewer than five measures. Use a bar chart.",
		"Compare more than three series.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
