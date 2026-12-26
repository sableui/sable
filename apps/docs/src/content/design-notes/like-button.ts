import type { DesignNotes } from "."

export default {
	intro: "A like, star or save button with its count. Pressing it on plays a small burst, and pressing it again quietly takes it back.",
	do: [
		"Match the icon, color and name to the meaning, like a yellow star for \"Star\".",
		"Shorten counts past a few thousand, so buttons stay one width.",
		"Turn it back off if the save fails.",
	],
	dont: [
		"Use it for settings or view switches. Use a toggle.",
		"Use it to rate an answer. Use feedback.",
		"Press it for someone, or play the burst on load.",
	],
} satisfies DesignNotes
