import type { DesignNotes } from "."

export default {
	intro: "Shows how one or more measures change over time or another sequence. The vertical axis fits the data and may not start at zero, so small changes stay visible.",
	do: [
		"Keep the straight line when people read exact values. Set the curve to smooth for an average or a general trend.",
		"Show dots and values when there are six points or fewer.",
		"Use the step curve for values that hold until they change, like prices.",
	],
	dont: [
		"Draw a line between unordered categories, like products. Use a bar chart.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
