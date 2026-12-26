import type { DesignNotes } from "."

export default {
	intro: "Shows how one total divides into two to six parts, like traffic sources or a budget. To compare values closely, use a bar chart.",
	do: [
		"Put the total, or the headline slice, in the middle of a donut.",
		"Merge small slices into \"Other\".",
		"Give every slice a clear name.",
	],
	dont: [
		"Show more than six slices. Use a bar chart.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
