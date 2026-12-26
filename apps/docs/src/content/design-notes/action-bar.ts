import type { DesignNotes } from "."

export default {
	intro: "Keeps the buttons that finish a page or a step in reach while the content scrolls, like Back and Continue in a flow or Save on a long form.",
	do: [
		"Put one primary button last and keep the others quieter.",
		"Label it with what happens, number included: \"Approve $22,480.00\".",
		"Add a one-line note when it makes the button safe to press, or says why it's off.",
		"On a desktop, put a decision beside its evidence and pin it only on phones.",
	],
	dont: [
		"Cover the facts someone needs to make the decision.",
		"Use it for moving around the app, or for tools that act on a selection. Use a bottom nav or a toolbar.",
		"Add it to a dialog or sheet that already has footer buttons.",
	],
} satisfies DesignNotes
