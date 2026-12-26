import type { DesignNotes } from "."

export default {
	intro: "The desktop bar for an app with its main navigation across the top: brand, links, search and account. With more than about seven areas, use a sidebar.",
	do: [
		"Repeat every destination in a bottom nav, because the links are hidden on small screens.",
		"Order the actions from general to personal, with the account last.",
		"Keep the actions to icons and at most one filled button.",
	],
	dont: [
		"Repeat the same destinations in a sidebar.",
		"Put a page's own title, filters or actions in it.",
		"Use its links to switch views inside a page. Use tabs.",
	],
} satisfies DesignNotes
