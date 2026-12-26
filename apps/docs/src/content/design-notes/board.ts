import type { DesignNotes } from "."

export default {
	intro: "Columns of cards people move from one stage to the next, like deals, issues or candidates. Use it when moving the cards is the work.",
	do: [
		"Show only what a card must answer at a glance, like the company, amount and next step.",
		"Give every card a menu that can move it, for people who can't drag.",
		"Give the board a set height, so each column scrolls and its header stays in view.",
		"Say why when a column won't take a card.",
	],
	dont: [
		"Use it to compare or sort by several fields. Use a table.",
		"Make the whole card a link. Link its title instead.",
		"Use it for steps one person completes in order. Use a stepper.",
	],
} satisfies DesignNotes
