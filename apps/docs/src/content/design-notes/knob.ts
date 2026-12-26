import type { DesignNotes } from "."

export default {
	intro: "A dial for values set by feel, like volume, gain or pan, when several sit close together. With more room, a slider is easier to discover.",
	do: [
		"Set a default value. Double-clicking goes back to it.",
		"Show the unit with the value.",
		"Keep a regular control nearby if you draw your own dial and it doesn't look like one.",
	],
	dont: [
		"Use it for a number people know, like a price or a quantity. Use a number field.",
		"Use it for a reading no one can change. Use a meter.",
		"Use it to seek through audio or video. Use a media scrubber.",
	],
} satisfies DesignNotes
