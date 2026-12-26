import type { DesignNotes } from "."

export default {
	intro: "For actions: save, submit, confirm, open. The variant sets how loud it is.",
	do: [
		"Use one primary button per area so the main action is obvious.",
		"Label with a verb: \"Save changes\", not \"OK\".",
		"Show the loading state while work is in progress.",
		"On a solid colored band, use the on-color variants. On a light tint, use outline or ghost.",
	],
	dont: [
		"Use destructive for anything easy to undo.",
		"Use a button just to go to another page. Use a link.",
		"Restyle a button with your own colors, corners or shadows. Use a variant, like floating over a photo.",
	],
} satisfies DesignNotes
