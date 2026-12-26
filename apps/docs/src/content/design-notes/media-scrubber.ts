import type { DesignNotes } from "."

export default {
	intro: "The seek bar for audio or video. It shows the time played, the time left and how much has loaded.",
	do: [
		"Move the media when the person lets go, not on every step of the drag.",
		"Pass the length you already know, so the times don't appear late.",
	],
	dont: [
		"Use it for volume, price or brightness. Use a slider.",
		"Use it for an upload or export. Use a progress bar.",
		"Add it to a video that already shows its own controls.",
	],
} satisfies DesignNotes
