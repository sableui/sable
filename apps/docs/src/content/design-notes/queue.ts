import type { DesignNotes } from "."

export default {
	intro: "What's playing and what comes next, in an order people can change. Use it for the tracks, episodes or videos a player works through.",
	do: [
		"Offer Undo after someone removes an item or clears the list.",
		"Dock it beside the page when there's room, and open it as a sheet when there isn't.",
		"Treat the same track queued twice as two separate items.",
	],
	dont: [
		"Use it to show an album or a saved playlist. Use a track list.",
		"Use it for work that moves through stages. Use a board.",
	],
} satisfies DesignNotes
