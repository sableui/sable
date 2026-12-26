import type { DesignNotes } from "."

export default {
	intro: "Generated artwork for places where a real image is missing or only decorative, like a cover, a banner or an avatar. It takes its colors from the preset.",
	do: [
		"Give each item its own seed, like its title, so it always gets the same art.",
		"Use the linear style at avatar and icon sizes, and the default mesh for covers.",
		"Use the soft version behind floating chips, logo tiles or a card header.",
	],
	dont: [
		"Put body text on it. Contrast can't be guaranteed.",
		"Use it as a full page or hero background. It's made for covers, banners and tiles.",
		"Pick colors item by item. Change the art in the preset, so it changes everywhere.",
	],
} satisfies DesignNotes
