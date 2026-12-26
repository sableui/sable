import type { DesignNotes } from "."

export default {
	intro: "A text field with something extra inside it: a unit, a fixed prefix like https://, an icon, or a small button such as copy.",
	do: [
		"Keep added text short and fixed, like \"kg\" or \"USD\".",
		"Use a borderless icon button, and give it a name for screen readers.",
		"Give the field a visible label.",
	],
	dont: [
		"Put the meaning only in the added text. Say \"Price (USD)\" in the label too.",
		"Use it for search, or for numbers with step buttons. Use a search input or a number field.",
	],
} satisfies DesignNotes
