import type { DesignNotes } from "."

export default {
	intro: "The wrapper for form fields: each control gets its label, helper text and error message in one consistent layout.",
	do: [
		"Give every field a visible label.",
		"Show errors under the field they belong to.",
		"Let the form check fields on submit. It shows the message under the field and moves the cursor there.",
		"Put the control before the label only for a single checkbox, switch or radio.",
	],
	dont: [
		"Use placeholder text as the only label.",
		"Group several controls under one label.",
	],
} satisfies DesignNotes
