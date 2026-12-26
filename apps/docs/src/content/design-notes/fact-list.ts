import type { DesignNotes } from "."

export default {
	intro: "Read-only facts about one record: a label and its value, line by line. Use it for things like a deployment's branch and duration, or a contact's owner.",
	do: [
		"Add a copy button to values people paste elsewhere, like a commit hash or an address.",
		"Keep the list narrow, so each label and value read as a pair.",
		"Show \"Not set\" for a missing value, and leave out facts that don't apply.",
		"Use the large figures style for two to five headline numbers.",
	],
	dont: [
		"Use it for values people edit in place. Use a form field or a property row.",
		"Use it for the same facts about many records. Use a table.",
		"Put each fact in its own card or give it an icon.",
	],
} satisfies DesignNotes
