import type { PatternMeta } from "../lib/meta"

export const landingPageMeta: PatternMeta = {
	name: "LandingPage",
	summary:
		"Landing page for a developer product, built on one visual idea: a headline that takes a position over the product's own run trace at reading size, then a statement beside real code, a dark band with retries drawn to scale, a flat list of runs, a ruled index of one-line abilities, and a close that repeats the hero's two actions. A worked example of a direction, to learn the argument from rather than to copy.",
	intent:
		"Read this before building the marketing route of a developer product, library or tool. It shows how a page finds its idea in the product and lets each section answer the question the last one raised. Your product changes the headline, the device, the art and the order of the argument; if the page still works with your name in place of Holdfast, the direction is missing. For a brand-led page made of one document on colour, see BrandLandingPage. Not for product UI: display type stays out of the app.",
	notes: [
		"What leads, and why: the headline states the outcome (\"Your server died. The job finished.\") and the art under it proves it. Both fit in the first viewport at 1440 x 900.",
		"The device is a bar, an amber gap and a bar: work, outage, work. It is the wordmark, the hero, the retry band and every row in the runs list. `Track` is a small app-owned part, drawn from theme tokens. Yours should come from what your product does.",
		"The art is one moment of the product, enlarged, with words you can read. It is not a screenshot of a whole dashboard, and it is not in a browser frame. Amber is the only strong colour on the page, and it always means the outage.",
		"The argument, in order: does it work, what do I write, what happens when something fails, can I see it, what else does it do, how do I start. No two neighbouring sections share a layout, and the dark band is the second high point.",
		"The code section uses one sentence that starts in ink and carries on in muted ink, in place of a heading and a paragraph.",
		"Text is left-aligned throughout. Sections are divided by one steady gap (`gap-24 sm:gap-36` on main), with no rules between them, no overlines, no icon tiles and no feature cards.",
		"The hero h1 is `text-display-3xl` from lg, 2xl from sm and lg on phones. Its weight and tracking belong in the preset: many strong pages set display type at 400 to 600.",
		"The retry columns are sized in `fr` by the wait each one stands for, and turn into a vertical scale on phones. If a graphic claims to be to scale, make it so.",
		"The same two actions open and close the page. On phones the nav links move into a Menu; they do not disappear.",
		"Holdfast, its API and its free tier are sample content. The page has no customer logos and no testimonial, because there are none: show the product working until you have real proof.",
	],
	a11y: [
		"The hero headline is the page h1 and every section is labelled by its h2.",
		"The run trace and the runs list are pictures of the product: they are `inert`, and the caption or text beside each one says what it shows.",
		"The retry timeline is a real ordered list, with each attempt numbered for screen readers.",
		"Status dots sit beside a word, so colour is never the only signal.",
		"Reveal renders its content at once when reduced motion is on.",
		"Actions are real links with visible text; footer links keep a 36px minimum row height.",
	],
}
