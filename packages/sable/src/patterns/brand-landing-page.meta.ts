import type { PatternMeta } from "../lib/meta"

export const brandLandingPageMeta: PatternMeta = {
	name: "BrandLandingPage",
	summary:
		"Brand-led landing page: a four-word headline over one document lifted off a field of generated colour, a statement in two inks, an uneven pair of product moments captioned in the open, a dark band where decisions are set as large sentences, three plain steps, and a close. A worked example of a direction, to learn from rather than to copy.",
	intent:
		"Read this for a product marketing route sold on trust and tone rather than on code. It is warmer than LandingPage: centred hero, colour, people and their words. Your brand changes the headline, the device and the material (photography or illustration can take the colour's place). For a developer product whose UI or code is the argument, start from LandingPage.",
	notes: [
		"What leads, and why: \"Know who said yes\" is the whole promise, and the document under it is that promise kept. The hero is centred; everything after it is left-aligned.",
		"The device is a decision written as a sentence, the person in ink and the rest in muted ink: \"Maya Okafor said yes, Tuesday, 14:08.\" It appears small in the record and very large in the dark band, where the type is the art.",
		"The material is one `GradientArt` field, used once. It follows the preset's art direction, so it changes with the theme. The document sits in front of it at reading size and runs off the frame.",
		"The statement under the hero replaces an overline, a heading and a paragraph.",
		"Product moments are real components on a muted ground, in a 7 to 5 split, with the title and two lines under each one. Subgrid keeps the two captions level.",
		"The dark band is a `dark` wrapper, which re-scopes every semantic token to the theme's own dark values. Use one such band, not alternating stripes.",
		"The band tells a different story from the hero's record (a yes that was taken back), so no section repeats another.",
		"Names, amounts and decisions are fictional product content. The page has no testimonial and no outcome statistics; add them when they are real.",
	],
	a11y: [
		"The brand nav is a labelled nav landmark with real links; below lg the same links are in a Menu.",
		"The hero document is aria-hidden and inert, and the two product moments are inert with visible captions, so no sample control takes focus.",
		"The decisions in the dark band are a real ordered list with full contrast in both modes.",
		"TextReveal keeps the headline as one accessible label and honours the reduced-motion policy; Reveal shows its content at once when motion is off.",
		"Status dots are paired with text, so colour is never the only signal.",
	],
}
