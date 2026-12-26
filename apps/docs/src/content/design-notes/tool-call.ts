import type { DesignNotes } from "."

export default {
	intro: "One line for each tool an AI agent used, with the details tucked behind it. It lets people see what the agent did and check any step.",
	do: [
		"Write the title in plain words that match the status: \"Searching the docs\", then \"Searched the docs\".",
		"Show an error under the row, without making people open it.",
		"Show results people can look at, like a list of hits, instead of raw data.",
	],
	dont: [
		"Put approve and deny buttons in it. Use the approval block.",
		"Use it for the agent's thinking. Use a thinking orb or a spinner with a status line.",
		"Open every call by default. The answer gets buried.",
	],
} satisfies DesignNotes
