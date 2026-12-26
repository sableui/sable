import type { DesignNotes } from "."

export default {
	intro: "A slim column of dots beside a long page, one per section. It shows where people are and lets them jump to another section.",
	do: [
		"Keep it to the page's main sections, about ten at most.",
		"Hide it where it would overlap the text, and offer the same links another way on small screens.",
		"On the right edge of the page, open its labels toward the content.",
	],
	dont: [
		"Use it to move between pages. Use a side nav.",
		"Use it to show steps in a task. Use a stepper.",
		"Use it to switch views in one place. Use tabs.",
	],
} satisfies DesignNotes
