import type { DesignNotes } from "."

export default {
	intro: "A person's photo or a company's logo. Initials stand in when there's no picture.",
	do: [
		"Always give initials or a glyph, so a missing photo still says who.",
		"Use circles for people and squares for companies, teams and projects.",
		"Keep one size within a group, and save the large sizes for profile headers.",
		"Stack people with AvatarGroup, which folds the rest into a +N count and can show as many as fit.",
	],
	dont: [
		"Use avatars as decoration with no name nearby.",
		"Put large avatars in a dense table.",
		"Fake the overflow with a \"+4\" Avatar. Screen readers hear it without context.",
	],
} satisfies DesignNotes
