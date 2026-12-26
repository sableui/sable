import type { DesignNotes } from "."

export default {
	intro: "A bounded surface for one discrete thing: a product, a notification, a metric, a setting group.",
	do: [
		"Use a card when the item could be moved, removed or compared on its own.",
		"Keep sibling cards at the same density so grids scan cleanly.",
		"Let lists and tables run to the card's edges. Use a card list for rows and flush content for a table.",
		"Make the whole card the link when it goes one place and holds nothing else clickable.",
	],
	dont: [
		"Wrap every page section in a card. Spacing and headings often do it better.",
		"Nest cards inside cards.",
		"Make a card a link when it has its own buttons or links inside. Link the title instead.",
	],
} satisfies DesignNotes
