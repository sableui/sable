import type { DesignNotes } from "."

export default {
	intro: "A Cmd+K palette for jumping to places and running actions by typing. It opens over the page or sits inside it, like a settings search.",
	do: [
		"Group commands by task, like Navigation or Create.",
		"Write labels as actions that are easy to search for.",
		"Show useful commands before anyone types.",
		"Keep unavailable commands listed, with the reason why.",
	],
	dont: [
		"Use it in place of an ordinary dropdown.",
		"Dump every route and action into one long list.",
		"Dress up a plain button as a search field to open it. Use the command menu trigger.",
	],
} satisfies DesignNotes
