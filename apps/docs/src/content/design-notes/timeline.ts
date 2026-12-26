import type { DesignNotes } from "."

export default {
	intro: "What happened to one thing, in order: the calls on a deal, the deploys of a project, the edits to a document.",
	do: [
		"Write each line as a sentence that starts with who did it.",
		"Use avatars when who matters, and icons when what matters.",
		"Put the newest event first, unless the order tells a story.",
		"Put notes and messages under the line, not in it.",
	],
	dont: [
		"Use it for a flow with steps still to come. Use a stepper.",
		"Use it for records people sort or filter. Use a table.",
		"Color every event. Save color for the outcome worth finding.",
	],
} satisfies DesignNotes
