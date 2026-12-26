import type { DesignNotes } from "."

export default {
	intro: "One bar split into the parts of a total, like storage by type or revenue by product. It's light enough for a card or a row.",
	do: [
		"Keep it to two to six parts.",
		"Add a legend with each part's name and share, like \"Photos 42%\".",
		"Give a category the same color everywhere it appears.",
	],
	dont: [
		"Use it for one value against a limit. Use a meter.",
		"Count on color alone to tell the parts apart.",
	],
} satisfies DesignNotes
