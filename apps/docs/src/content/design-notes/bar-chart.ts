import type { DesignNotes } from "."

export default {
	intro: "Compares amounts across categories. It's the first chart to try for \"how much of each\".",
	do: [
		"Sort the bars by value, unless the categories have a natural order like months.",
		"Turn the bars sideways when names are long or there are many of them.",
		"Give negative values their own color, so a loss reads apart from a gain.",
	],
	dont: [
		"Put more than three series side by side. Stack them or split the chart.",
		"Use it to show a trend over time. Use a line or area chart.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
