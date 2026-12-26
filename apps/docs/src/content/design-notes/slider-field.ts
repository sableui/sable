import type { DesignNotes } from "."

export default {
	intro: "A slider and a number field in one compact box. Use it in tool panels for values with a clear range, like opacity.",
	do: [
		"Set a range people recognize, like 0 to 100%.",
		"Show the unit after the number.",
		"Keep every field in a panel the same width, so the fills line up.",
	],
	dont: [
		"Use it for a number with no upper or lower limit. Use a scrub field.",
		"Add a number field beside it. People can already type in it.",
		"Use it to pick a range with two ends. Use a slider.",
	],
} satisfies DesignNotes
