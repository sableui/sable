import type { DesignNotes } from "."

export default {
	intro: "A number that rolls to its new value, digit by digit. Use it for a figure that changes while someone is looking, like a total after a filter.",
	do: [
		"Use it for a headline number that a control on the same screen changes.",
		"Set the currency, percent or compact format on the ticker, so only the digits roll.",
	],
	dont: [
		"Use it for values that change many times a second, like a stopwatch.",
		"Use it for numbers that aren't amounts, like an order ID or a year.",
		"Roll a number on page load to make the page feel alive.",
	],
} satisfies DesignNotes
