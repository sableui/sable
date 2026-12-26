import type { DesignNotes } from "."

export default {
	intro: "The avatar for an AI agent in a conversation. It moves to show whether the agent is idle, thinking or speaking.",
	do: [
		"Animate only the newest agent message. Let earlier ones rest.",
		"Match its state to the reply: thinking before the first word, speaking while the text arrives, idle when it's done.",
		"Pair it with a short text status, so the wait is clear without the animation.",
	],
	dont: [
		"Use it for a person, a team or an account. Use an avatar.",
		"Use it as a loading indicator outside a conversation. Use a spinner or thinking orb.",
		"Add a spinner next to it. The thinking state already shows the wait.",
	],
} satisfies DesignNotes
