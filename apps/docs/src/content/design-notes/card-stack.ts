import type { DesignNotes } from "."

export default {
	intro: "A small pile of overlapping cards that opens to show them all. Good for a few documents, photos or project summaries.",
	do: [
		"Keep the collection small.",
		"Say what opening it shows, with the count: \"Show 4 documents\".",
		"Let people press the front card to open it when the cards hold nothing clickable.",
	],
	dont: [
		"Make the front card the trigger when it holds links or buttons. Keep the separate button.",
		"Put an essential action only on a covered card.",
		"Use it for a long feed or gallery. Use a grid or carousel.",
	],
} satisfies DesignNotes
