import type { DesignNotes } from "."

export default {
	intro: "A row of named menus, like File, Edit and View, for an editor or tool with more commands than a toolbar can hold.",
	do: [
		"Keep each menu title to one short word.",
		"Name the bar for screen readers, like \"Editor\".",
	],
	dont: [
		"Use it to move between pages. Use a navigation menu.",
		"Use it for a few direct actions. Use a toolbar.",
	],
} satisfies DesignNotes
