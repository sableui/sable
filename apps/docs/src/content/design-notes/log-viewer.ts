import type { DesignNotes } from "."

export default {
	intro: "Shows a build, deploy or request log, with line numbers, times and errors easy to find. It opens at the first error.",
	do: [
		"Mark each line's level, so errors stand out and the log opens at the first one.",
		"Say what went wrong, and how to fix it, in a sentence above the log.",
		"Follow new lines only while the work is running.",
	],
	dont: [
		"Use it for source code or a command to copy. Use a code block.",
		"Use it for what people did to a record. Use a timeline.",
		"Mark routine lines as warnings to add color.",
	],
} satisfies DesignNotes
