import type { DesignNotes } from "."

export default {
	intro: "A three-way switch for light, dark or system appearance.",
	do: [
		"Put it where people expect appearance controls, like settings or the top bar.",
		"Start from the person's saved or system preference.",
	],
	dont: [
		"Drop the system option or force a fixed mode.",
		"Use it to pick a preset. Use the theme selector.",
	],
} satisfies DesignNotes
