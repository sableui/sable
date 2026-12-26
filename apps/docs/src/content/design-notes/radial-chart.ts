import type { DesignNotes } from "."

export default {
	intro: "Shows progress or a share as rings, for a few goals, a single score or a gauge. For one small reading in a row or form, use a meter.",
	do: [
		"Set the maximum to the goal, so a full ring means done.",
		"State a gauge's value in the middle, with its unit.",
	],
	dont: [
		"Compare more than four rings. Use a bar chart.",
		"Use it for live data or thousands of points. Use a charting library.",
	],
} satisfies DesignNotes
