import type { DesignNotes } from "."

export default {
	intro: "Shows volume over time, like visitors, revenue or usage, with the area under the line filled in. To compare how measures move, use a line chart.",
	do: [
		"Keep the straight line when people read exact values. Set the curve to smooth for an average or a general trend.",
		"Stack the series to show a total and its parts.",
		"Leave a gap where data is missing. A zero says the value was zero.",
	],
	dont: [
		"Overlap more than two series. Stack them, or use a line chart.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
