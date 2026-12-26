import type { DesignNotes } from "."

export default {
	intro: "An image that fills its box and shows generated art when the picture is missing or broken. Use it for covers, thumbnails and product shots.",
	do: [
		"Set the shape and corners on the box around it.",
		"Describe the image when it stands alone. Leave the description empty when a title sits beside it.",
		"Set the focus point when cropping would cut off the subject.",
	],
	dont: [
		"Use it for a person's photo. Use an avatar.",
		"Use it for a whole tile with a title and a play button. Use a media tile.",
	],
} satisfies DesignNotes
