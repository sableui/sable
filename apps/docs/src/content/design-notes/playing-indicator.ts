import type { DesignNotes } from "."

export default {
	intro: "Three small bars that mark the item playing now in a list, a grid or a set of tabs. They move while it plays and rest while it's paused.",
	do: [
		"Keep it on the current item while paused, so people can see where they were.",
		"Give it a label when nothing else says the item is playing.",
	],
	dont: [
		"Use it for loading. Use a spinner.",
		"Present it as a level meter. The bars don't follow the sound.",
	],
} satisfies DesignNotes
