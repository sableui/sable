import type { DesignNotes } from "."

export default {
	intro: "A cover with a title and subtitle underneath, for a grid or shelf of albums, videos, films or products. An action like play can sit over the cover.",
	do: [
		"Lay tiles out in a grid, or in a scroller for a shelf.",
		"Name the action for its item, like \"Play Low tide\", not only \"Play\".",
		"Link the subtitle to its own page when it has one, like the artist.",
	],
	dont: [
		"Wrap the tile in your own link. The title's link already covers it.",
		"Put more than one action on the cover. Use an overflow menu for the rest.",
		"Use it for a person. Use an avatar.",
	],
} satisfies DesignNotes
