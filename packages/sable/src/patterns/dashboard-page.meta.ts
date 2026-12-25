import type { PatternMeta } from "../lib/meta"

export const dashboardPageMeta: PatternMeta = {
	name: "DashboardPage",
	summary:
		"App home that leads with an answer and the drawing it is read from: a sentence that changes with the selected record, a full-bleed picture of the day drawn to scale, a second drawing of the same place, then the working list, under a top bar with no sidebar (AppHeader and BottomNav below lg). A worked example of a direction for a harbour, to learn the order from rather than to copy.",
	intent:
		"Read this before building a home, overview or dashboard route. It shows how one direction becomes a screen: name the question the person opens the app to answer, say the answer in words, draw the evidence at a size nothing else competes with, then give them the list they act on. The domain is unusual on purpose. Your product has its own picture (a day of appointments, a floor of tables, a route, a kiln's temperature) and its own distinction to draw; take the reasoning and replace every shape. Not for reading routes (FeedPage), a dense records tool (TrackerPage) or one record (ListDetailPage).",
	notes: [
		"The sample. Leadline runs a small harbour, and the port of Harrowmouth uses it. Ships enter over a sand bar, so each can cross only while the tide gives its keel enough water. The duty controller has the page open for a whole watch.",
		"What leads, and why: the question is \"who has the water to cross, and until when?\", so the h1 is the answer (`text-num-2xl`, ink, then the qualification in muted ink at the same size) and the day's water runs edge to edge under it. There is no page title, because the person knows where they are, and no metric tiles, because four numbers would be four answers. Look for the sentence your own page is for; if you cannot write it, the page has no lead yet.",
		"The device: a ship hangs a lead line to the depth of its keel, and the gap under the lead is the answer. The section, every row of the list and the product's mark draw it. It is about 20 lines of SVG and spans in this file, and it only means something here. Find the distinction your product lives by and draw that.",
		"Colour has three jobs and no others: blue is water, sand is ground, red is a keel that would touch. The strong blue is kept for the water the picked ship can use, in the drawing and in its row; every other water is a tint of it. The action is the theme's `primary`. They come from `data-palette` scopes (`bg-palette-wash`, `stroke-palette-dot`), so every theme and mode supplies its own. Say what each colour means before using one; a colour with two meanings has none.",
		"Everything is to scale: time across, depth down, hull width by length, the quay by the metre. Hull heights are drawn half as tall again and the smallest hulls have a least width, so they still read. One `depthAt` function feeds the drawing, the windows, the sentence and the list, so no two numbers can disagree. Scale is what makes a drawing worth more than an icon, and it is what lets the reader check the answer by eye.",
		"The drawing is this product's own, so it is hand-built. A measure over time with no such picture is an AreaChart or a LineChart; do not draw one of those by hand.",
		"The list is a second drawing. The wide column holds each ship's line on one shared depth scale: a thin line to the keel, a bar for the water under it, and a tick at the least the port allows, with a key beside the heading. The figures stay in their own column on the right edge. It sits flat, with no card and no row rules; the one ink rule is the drawing's Now line, between the ships that have crossed and those still to come. The selected fill runs to the window's edge while the text stays on the page inset: DataTable's `bleed`, with `--table-edge-px` set to the inset.",
		"One selection runs the page. Picking a ship in the drawing or the list rewrites the sentence, moves the open window and changes the one filled button: `Give clearance` when there is water, `Move to 03:10` when there is not. The ship in trouble is red in the drawing, the quay and the list from the start, so the default view does not hide the problem, and its mark in the drawing is the way to it.",
		"On a phone the sentence still leads and the drawing keeps its scale: the day scrolls sideways inside its own frame, opened just before now. Picking a ship with no water tightens the scale until the refused crossing and the next window fit one screen. The list keeps its columns and puts the lead line under each name. It does not `stack`: three narrow columns fit, every line is still measured from one edge, and the time stays first in a list read by time.",
		"The sample has a ship that cannot sail, ships exempt from a pilot, a ferry that never waits for the tide and a day that runs past midnight. Every ship, port and person in it is fictional.",
	],
	a11y: [
		"AppShell provides the skip link and the <main id=\"main-content\"> landmark.",
		"The page has one h1, the answer, and an h2 for each section below the drawing.",
		"The section is an img whose name states high water and the selected ship's window. The list under it carries every value the drawing shows, as text.",
		"Each ship's name in the drawing is a button with aria-pressed; rows in the list are keyboard stops that do the same.",
		"Red never stands alone: the drawing says how many metres short, the quay says there is no water, and the list shows a minus sign.",
		"Clearing or moving a ship announces the outcome in a status region that is mounted before it has anything to say.",
		"The two scrolling drawings are focusable and named, so arrow keys reach what is off screen.",
	],
}
