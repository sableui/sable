import type { DesignNotes } from "."

export default {
	intro: "The row of controls above a table or list: saved views, search, filters and a result count. On narrow screens the filters move into a sheet.",
	do: [
		"Name views after the questions people ask, like \"Your turn\" or \"Gone quiet\".",
		"Label a filter with the property alone, like \"Type\". The chosen value is added after it.",
		"Show the result count in words, like \"12 stays\".",
		"Offer to clear the filters when nothing matches.",
	],
	dont: [
		"Use it when people only search by name. Use a search field.",
		"Use views to switch between different content. Use tabs.",
		"Repeat a filter's options as views.",
	],
} satisfies DesignNotes
