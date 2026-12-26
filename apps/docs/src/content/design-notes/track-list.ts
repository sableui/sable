import type { DesignNotes } from "."

export default {
	intro: "The tracks of an album, playlist or podcast, in playing order. Each row can play, show its length, be saved and open a menu.",
	do: [
		"Keep the current track marked while it's paused.",
		"Show numbers when the order matters, and covers when they differ from row to row.",
		"Name each row's menu for its track, like \"Actions for Low tide\".",
	],
	dont: [
		"Use it for what plays next. Use a queue.",
		"Use it for records people sort and compare. Use a data table.",
		"Use it for albums or playlists to choose from. Use media tiles.",
	],
} satisfies DesignNotes
