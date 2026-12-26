import type { DesignNotes } from "."

export default {
	intro: "The now-playing bar at the bottom of a media app. Use it when music, a podcast or a recording keeps playing while people do something else.",
	do: [
		"Keep it outside the page, so playback survives moving around the app.",
		"Offer a larger view with the controls a narrow bar drops, like shuffle, repeat and volume.",
		"Support the keyboard's media keys, headsets and the lock screen.",
	],
	dont: [
		"Use it for one clip that ends when people leave the page.",
		"Fill the end of the bar with every action. Keep two or three.",
		"Use it for other status, like an upload.",
	],
} satisfies DesignNotes
