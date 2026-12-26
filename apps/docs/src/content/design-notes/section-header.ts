import type { DesignNotes } from "."

export default {
	intro: "The heading for one section of a page, with an optional description and actions like \"View all\". The page's main title is a page header.",
	do: [
		"Pick the heading level by the page's outline, and the size by how much weight it needs.",
		"Keep to one or two small actions.",
		"Say what \"View all\" opens, for screen readers, when it isn't clear alone.",
	],
	dont: [
		"Use a second page header for a section.",
		"Use it as the title of a card or tool panel. Those have their own.",
		"Add space under it by hand. Let the section's spacing do it.",
	],
} satisfies DesignNotes
