import type { DesignNotes } from "."

export default {
	intro: "The main links in a marketing or docs site's header. Some of them can open a panel of related pages.",
	do: [
		"Keep the bar to a handful of entries.",
		"Add a short description to panel links when the title isn't clear alone.",
		"Mark the current page.",
		"On phones, hide the bar and offer the same links in a sheet.",
	],
	dont: [
		"Put actions like Sign in in it. Place those as buttons beside it.",
		"Use it for an app's main navigation. Use a sidebar or top bar.",
	],
} satisfies DesignNotes
