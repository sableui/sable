import type { DesignNotes } from "."

export default {
	intro: "Suggests choices as someone types a character in a text field, like @ for people or / for commands. The list opens at the cursor.",
	do: [
		"Add a space after a mention, so people can keep typing.",
		"Clear the typed command from the field once it runs.",
		"Say what's happening while results load or when nothing matches.",
	],
	dont: [
		"Expect chips inside the field. A mention is plain text.",
		"Use it when the whole field is a search for one value. Use a combobox.",
		"Move focus into the list. People keep typing in the field.",
	],
} satisfies DesignNotes
