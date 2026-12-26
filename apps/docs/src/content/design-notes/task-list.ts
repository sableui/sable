import type { DesignNotes } from "."

export default {
	intro: "A page of things someone has to do, grouped by when they're due. People tick tasks off and add new ones in place.",
	do: [
		"Put overdue tasks first, and leave out empty groups.",
		"Link each task to the record it's about.",
		"Say how late a task is, like \"5 days late\".",
		"Offer Undo after a task is ticked off.",
	],
	dont: [
		"Use it for settings, or to select items for a bulk action. A tick here means done.",
		"Use it for rows people sort and filter by many facts. Use a data table.",
		"Make the group headings larger than the tasks.",
	],
} satisfies DesignNotes
