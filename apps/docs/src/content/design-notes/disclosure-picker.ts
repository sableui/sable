import type { DesignNotes } from "."

export default {
	intro: "A row that shows the current choice and opens its list in place, underneath. Use it in a tool panel where a popup would cover the preview.",
	do: [
		"Show the choice itself where you can, like a font name in its own typeface.",
		"Turn on search only for long lists, about a dozen options or more.",
		"Keep one list open at a time when several rows share a panel.",
	],
	dont: [
		"Use it in a regular page form. Use a select.",
		"Use it when each option should apply as people arrow through. Use radio buttons.",
	],
} satisfies DesignNotes
