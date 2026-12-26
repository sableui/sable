import type { DesignNotes } from "."

export default {
	intro: "A button that asks once before it acts: the first press turns \"Delete\" into \"Confirm delete?\". Use it for small deletes that don't need a dialog.",
	do: [
		"Start with a plain verb, like \"Delete\" or \"Remove\".",
		"Leave room beside it. The button grows to fit the question.",
		"Keep it busy until the work finishes, so a slow network can't run it twice.",
	],
	dont: [
		"Use it for high-stakes deletes, like a project or an account. Use the destructive action modal.",
		"Use it when the action can be undone. Run it and offer Undo in a toast.",
		"Use it for harmless actions like Save or Send.",
	],
} satisfies DesignNotes
