import type { DesignNotes } from "."

export default {
	intro: "Lets people choose a typeface from a list where each name is drawn in its own font. The list opens in place, so it doesn't cover the text it changes.",
	do: [
		"Load only the letters each name needs for the list, and the full font once it's chosen.",
		"Label each row with its role, like \"Body\" or \"Headings\".",
		"List choices that aren't fonts first, like \"Same as body\".",
	],
	dont: [
		"Keep search on for a short list of under a dozen fonts.",
		"Use a select of font names. It covers the text and doesn't show the typeface.",
	],
} satisfies DesignNotes
