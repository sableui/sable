#!/usr/bin/env node
/**
 * sable inspect — measure a rendered page against the foundation rules lint
 * cannot see.
 *
 * sable-lint reads source, so it can ban a class and never know how a screen
 * came out: how long a line of prose runs, whether a paragraph is centred,
 * whether a heading leaves one word alone on its last line, how many font
 * sizes and control heights one screen ended up with, whether a label runs out
 * of its box. Those are facts about a rendered page, and this reads them from
 * one.
 *
 * Every finding is a SUGGESTION. A check names the foundation rule it comes
 * from (src/foundations, `inspect: "<id>"`), and build-registry fails when a
 * rule names a check that does not exist here. Nothing here exits non-zero for
 * a finding: a brief or a user's direction may call for exactly what a rule
 * advises against, and `--accept` records that so it is not raised again.
 *
 * The probe is one self-contained function evaluated in the page. With
 * Puppeteer or Playwright installed in the project, `sable inspect <url>`
 * drives it. Without either, `--probe` prints it for any browser tool to
 * evaluate, and `--report` formats what came back.
 */
import { CONTROL_CHECKS, inspectControls } from "./control-review.mjs"
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { delimiter, dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { detectPackageManager, installCommand } from "./wiring.mjs"
import { parseArgs } from "./cli-args.mjs"

/** The checks. `foundation` is the `sable docs <slug>` that holds the rule. */
export const INSPECT_CHECKS = [
	{ id: "measure", foundation: "typography", title: "Long lines of reading text", suggestion: "Cap the column: max-w-(--measure-prose), <Region max=\"prose\"> or <Center max=\"prose\">." },
	{ id: "small-reading-text", foundation: "typography", title: "Reading text below body-sm", suggestion: "Set wrapping prose in text-body-md (text-body-sm at the smallest); keep 12px and under for labels and dense data." },
	{ id: "centred-paragraph", foundation: "typography", title: "A centered paragraph", suggestion: "Align it to the start (text-start). Center only a short heading and a lede of up to four lines." },
	{ id: "justified-text", foundation: "typography", title: "Justified text", suggestion: "Align it to the start and leave the right edge ragged." },
	{ id: "orphaned-heading", foundation: "typography", title: "A heading that ends on one word", suggestion: "Add text-balance to the heading, or change the measure it wraps in." },
	{ id: "hanging-quote", foundation: "typography", title: "A quotation whose opening mark is not hung", suggestion: "Put sable-quote on the element that holds the text and remove the typed quote marks; the utility draws them and hangs the first." },
	{ id: "inline-list-marker", foundation: "typography", title: "List markers set inside the text column", suggestion: "Use sable-list or sable-list-numbered, whose markers hang outside the column; drop list-inside." },
	{ id: "shared-baseline", foundation: "typography", title: "Mixed type sizes on one line without a shared baseline", suggestion: "Align the row on the baseline: <Row align=\"baseline\">, or items-baseline." },
	{ id: "type-size-count", foundation: "typography", title: "More type sizes on one screen than a scale holds", suggestion: "Set each text by role in a paired tier (text-heading-2, text-title-lg, text-body-md, text-caption) and drop the sizes in between; to make everything larger or smaller, set --type-base once." },
	{ id: "control-height-count", foundation: "spacing", title: "Controls at more heights than the ladder has", suggestion: "Give each control a size from the ladder (Button size, or h-(--control-sm|md|cta|lg)) so buttons, fields and toggles that sit together share a height." },
	{ id: "text-overflow", foundation: "spacing", title: "Text that runs outside its box", suggestion: "Let the box follow the text: padding-inline instead of a fixed width, a wrap or truncate on the label, and min-w-0 on the flex child that holds it." },
	{ id: "faint-structure", foundation: "shape", title: "A frame or divider too faint to see", suggestion: "Draw it at full strength (border-border, or border-border-strong for a dense screen's frames and rules) with no opacity on it, or remove it and separate with space or a tonal step." },
	{ id: "side-stripe", foundation: "shape", title: "A thick stripe down one side of a rounded box", suggestion: "Use Note or Banner for a message, or a tonal fill, a leading icon or a Badge. If the rule belongs there, as beside a quotation, square the corners." },
	{ id: "quiet-ink-on-fill", foundation: "color", title: "Quiet text that fades out on its fill", suggestion: "Give it the fill's own ink (text-primary-foreground on bg-primary) at full strength and rank it by size or weight. For a large colored area, wrap it in ColorScope, whose secondary ink holds 4.5:1." },
	{ id: "saturated-share", foundation: "color", title: "Saturated color over much of the first screen", suggestion: "Right when the direction spends its color here on purpose (a brand moment, a hero band): record that with --accept. Otherwise keep surfaces neutral and put the color on the one element the view is for." },
	{ id: "hue-only-action", foundation: "color", title: "A colored action that differs from its background by hue only", suggestion: "Give the fill a lightness step away from its backdrop so it survives grayscale: a different surface behind it, or the action's own token pair." },
	{ id: "action-colour-heading", foundation: "color", title: "A heading painted in the action color", suggestion: "Use text-foreground for the heading; keep the primary color for things a person can act on." },
	{ id: "black-page", foundation: "color", title: "A pure black page", suggestion: "Use a dark gray page (the bundled themes sit at 14 to 22% lightness) so surfaces can step lighter above it." },
]

/**
 * Breakage, not taste: something a person cannot read or reach. Listed first in
 * the report. `fit-overflow` runs only on a screen that says it fits: put
 * `data-sable-fits` on an element of that screen (`data-sable-fits="1024"` when
 * it fits from 1024px wide and scrolls below), or pass --fits.
 */
export const INSPECT_BREAKAGE = [
	{ id: "empty-page", title: "The page drew nothing to inspect", suggestion: "Open it in a browser and read the console. Every other result below is about an empty page.", docs: "sable doctor" },
	{ id: "page-overflow", title: "The page scrolls sideways", suggestion: "Find what sets the width: a fixed width, a long unbroken string, or a flex child without min-w-0. Let a wide table or board scroll inside its own container.", docs: "sable docs testing-with-real-data" },
	{ id: "fit-overflow", title: "A screen that says it fits the window does not", suggestion: "Size the main object, its type and its gaps from one length that follows the window's height, so they shrink together. If this screen is a document after all, remove data-sable-fits.", docs: "sable docs building-a-page" },
	{ id: "clipped-type", title: "Large letters cut by their own box", suggestion: "Give the letters room: a taller line height, or padding-block: 0.15em with the same negative margin on the element that clips. A gradient-filled word (background-clip: text) is painted only inside its box.", docs: "sable docs typography" },
]

/**
 * Composition, as far as a rendered page can show it. Every baseline app graded
 * "tidy, legible, generic" by blind reviewers passed the checks above with
 * nothing raised, and each agent read that silence as approval. These name the
 * arrangements the reviewers kept finding. They are observations: a reason and a
 * question to answer, never a rule the page broke. Each is tuned to stay quiet
 * when in doubt, so one that fires is worth an answer.
 */
export const INSPECT_OBSERVATIONS = [
	{ id: "no-lead", title: "Nothing on the first screen clearly leads", why: "When the largest things are about the same size, the eye has nowhere to start.", question: "What is this screen for, and does that thing lead? An instrument strip of equal readings, as on an operator console, is a legitimate answer: keep it and record why with --accept no-lead --reason." },
	{ id: "boxed-everything", title: "Almost everything sits in a box", why: "Equal boxes give everything equal weight, so grouping stops saying what matters. Space, alignment or one hairline often groups as well.", question: "Which of these borders would the grouping survive without?" },
	{ id: "metric-card-row", title: "A row of matching metric cards", why: "Equal cards give every number the same weight. Finished products lead with one figure, or fuse the numbers into one divided strip tied to a chart.", question: "Which one number did the person open this screen for?" },
	{ id: "uniform-sections", title: "Consecutive sections with the same layout", why: "Repeating one arrangement makes different content read as filler, and it is the clearest sign of a template.", question: "Does the content really have the same job each time?" },
	{ id: "filled-actions", title: "More than one filled primary button on the first screen", why: "The filled button marks the main action. Two of them leave the person to work out which it is.", question: "Which one is the main action, and can the others be outline, gray or text?" },
	{ id: "mono-figures", title: "Amounts set in a monospace font", why: "Monospace says code. Money and percentages line up just as well in the text font with tabular figures.", question: "Is this a machine value? If not, set it in a text-num-* tier. An instrument strip of equal readings, as on an operator console, is a legitimate answer: keep it and record why with --accept mono-figures --reason." },
	{ id: "flat-ink", title: "Rows where every cell looks the same", why: "With one ink and one weight, no column stands out, so the list has to be read rather than scanned.", question: "Which cell names the row, and can the rest step back to text-muted-foreground?" },
].map((entry) => ({ ...entry, docs: "sable docs design-critique" }))

/**
 * Finish: small decisions that disagree with each other. Same contract as the
 * composition observations, a measurement with a reason and a question. The
 * patterns come from a study of Linear, Vercel, Stripe, Mercury, Attio and
 * Notion, which all break them somewhere for a reason they could name.
 */
export const INSPECT_FINISH = [
	...CONTROL_CHECKS,
	{ id: "near-miss-baseline", title: "Text side by side that nearly lines up", why: "A reader compares neighbors along a line, so a small step looks like a slip where a shared baseline or a clear offset looks chosen.", question: "Is this intended? If the two belong together, can they share a first baseline?" },
	{ id: "uneven-heading-gap", title: "Headings of one level with several slightly different gaps below", why: "The first section teaches the spacing, and values this close do not read as separate levels.", question: "Is this intended? If the content below changes kind, which gap goes with which kind?" },
	{ id: "near-edge", title: "Text that starts a few pixels off a shared edge", why: "The eye follows a long edge and notices a small step on it.", question: "Is this intended? If not, can the text sit on the edge and any highlight or padding hang outside it?" },
	{ id: "no-dominant-size", title: "No text size does most of the talking", why: "One common size makes every other size a signal; sizes a pixel apart signal nothing.", question: "Is this intended? What job does each of these sizes have that its neighbor does not?" },
	{ id: "mixed-heading-sizes", title: "Headings of one level in several sizes", why: "A change of size claims a change of rank, so sections that are equals stop looking like equals.", question: "Is this intended? If not, set these headings in one size and keep at most one exception, such as the close. It is fine to keep when each size marks a rank a reader could name, or the brief records it as the page's typographic move." },
	{ id: "faces-share-size", title: "Two typefaces at the same display size", why: "A second typeface works when it has one job. At the same large size as the first, the two compete and neither reads as the voice of the page.", question: "Is this intended? If not, give the second face one job at a size the first never uses, or set this text in the first face. It is fine to keep for one deliberate moment, such as a single quotation or an accent phrase the brief records." },
	{ id: "one-off-sizes", title: "Several text sizes used only once", why: "A size becomes part of a system when it repeats. Used once, it reads as a separate decision, and several of them read as none.", question: "Is this intended? If not, move each one to the nearest size the page already uses. It is fine to keep a size with a job of its own, such as the hero, one price or an outsized line the brief records." },
	{ id: "heavy-small-text", title: "A lot of small text is heavy", why: "Small bold text is dark and dense, so it pulls the eye away from a larger, lighter heading.", question: "Is this intended? Which of these labels would still work at a regular or medium weight?" },
	{ id: "short-last-line", title: "Text blocks that end on a very short line", why: "A word or two alone at the end looks like overflow and adds a line for nothing.", question: "Is this intended? If this is written copy, would text-pretty, text-balance or a different width settle it?" },
	{ id: "ragged-figures", title: "Stacked figures whose digits differ in width", why: "Proportional digits make a column wobble by a pixel or two, which makes the values harder to compare.", question: "Is this intended? If the values are compared down the column, can they take tabular-nums or a text-num-* tier?" },
	{ id: "uneven-row-pitch", title: "Row spacing that nearly matches, or barely groups", why: "Rows are read by their rhythm, so near-equal spacing blurs which lines and lists belong together.", question: "Is this intended? Could the lists share one row height, and could each row's lines sit closer together than the rows do?" },
	{ id: "inconsistent-focus", title: "Focus rings that do not match", why: "Someone moving by keyboard looks for the same mark at every stop, so a different one is easier to lose.", question: "Is this intended? If not, can these stops use the same ring as the rest?" },
	{ id: "round-end-padding", title: "Text tight against a fully rounded end", why: "A round end curves away from the corners, so text at a square control's padding looks pushed into the curve.", question: "Is this intended? If not, can the padding grow to about half the control's height?" },
	{ id: "repeated-name", title: "A heading that repeats the largest text on the screen", why: "Once the subject's name leads, a second heading with the same words takes room and tells the reader nothing new.", question: "Is this intended? What would this heading say if it could not use the name?" },
	{ id: "wrapped-row-label", title: "A short label that wraps beside its number", why: "In a list of labels and values the lines are read across, and one label on two lines breaks the rhythm and the line to its value.", question: "Is this intended? If not, can the label column be sized from the longest label?" },
	{ id: "fit-scroll-region", title: "A region scrolls on a screen that says it fits", why: "A panel that scrolls inside a fitted screen hides content without the page showing that there is more.", question: "Is this intended? A list that can grow may scroll: does it show an edge fade or a cut row, so a person knows?" },
].map((entry) => ({ ...entry, docs: "sable docs design-critique" }))

/**
 * App-owned materials and artwork (app-extensions.mjs). Sable has tested none of
 * their colours, so these measure what a theme's own checks would have held:
 * text on a background painted with an `--app-*` token or inside
 * `data-sable-art`, and whatever can take focus in a drawing. They report only
 * on a page that has one.
 */
export const INSPECT_ART = [
	{ id: "material-contrast", title: "Text that is hard to read on an app material or in artwork", suggestion: "Move the material's ink further from its ground, or flatten the ground under the text. The ratio is the lowest over the gradient's own colors." },
	{ id: "art-target", title: "A control in artwork smaller than 24px", suggestion: "Give the control a transparent hit area of 24px or more (44px on touch); the drawing can stay the size it is." },
	{ id: "art-focus", title: "A control in artwork with no visible focus", suggestion: "Show focus on the drawing: an outline in var(--ring) on the art when the Sable control inside it matches :focus-visible." },
].map((entry) => ({ ...entry, docs: "sable docs building-an-expressive-surface" }))

/**
 * Every finish threshold. The ranges in the comments are what the study
 * measured on the six reference products; each limit sits outside its range.
 */
export const FINISH_LIMITS = {
	// Compared columns share a baseline to 0-1px (Mercury's plans: identical y). 2-30px is worth a look; more is clearly apart.
	baselineMin: 2,
	baselineMax: 30,
	// Two blocks centred on each other, such as a two-line row beside a one-line cell, are aligned another way.
	centreSlack: 2,
	// One gap repeats exactly (Linear's changelog 12px every time; its home page 109 three times in five, with a 144 for a different kind of content).
	headingGapValues: 3,
	headingGapSpread: 2, // largest over smallest: beyond this the gaps are separate levels
	headingGapStep: 4, // px between smallest and largest
	headingGapRepeat: 0.5, // a value used by more than this share is the rule, and the rest are exceptions
	// Content sits exactly on its edge (Linear: 183 texts on x=408); deliberate offsets are about 16px.
	edgeMin: 1,
	edgeMax: 10,
	edgeLines: 5, // lines that make an edge a column
	edgeShare: 1 / 3, // a stray edge holds at most this share of the column's lines
	edgeDisplay: 40, // from this size, text left of the edge is optical alignment
	// One size carries 40-78% of text on five of six home pages, 52-68% on reading pages.
	dominantShare: 0.4,
	sizeStep: 1,
	sizeUse: 0.2, // share each of two neighbouring sizes needs, in one weight and colour, before they compete
	sizeChars: 200, // less text than this has no distribution to speak of
	// Peers match (Vercel 56 five times, Linear 32 five times); a second size marks one moment, often the close.
	headingSizes: 2,
	// No reference home page mixes faces above 24px; one that uses two gives each its own sizes.
	faceSize: 20,
	// A hero, a price and one exception can each be alone at their size.
	oneOffSizes: 3,
	oneOffMin: 11, // smaller text belongs to product pictures and legal marks
	// Text at weight 580 or more is 0-9% of the home pages; navigation is 400-500.
	heavyWeight: 580,
	heavySize: 16,
	heavyShare: 0.15,
	// Last lines under 20% of the block: 0-7% of blocks on the six home pages.
	lastLine: 0.2,
	lastLineShare: 0.07,
	lastLineCount: 2,
	lastLineBlocks: 4, // fewer wrapped blocks than this is not a pattern
	lastLineChars: 600, // longer is prose, where Linear's changelog has 12 of 86
	// Aligned figures are tabular; large display numbers look better proportional.
	figureCount: 3,
	figureSize: 24,
	// Adjacent lists share a pitch or are clearly different objects. 53 beside 60 is neither.
	pitchMin: 2,
	pitchMax: 12,
	// Between-row distance is about 2.2 times the distance inside a two-line row (Stripe, 43 to 20).
	rowLine: 32, // further apart than this, the two texts are not a name and its detail
	rowGrouping: 0.55, // inside over between; 0.5 is the ratio of 2, with room for rounding
	// Focus is one 2-3px ring everywhere.
	focusStops: 12,
	// How many examples one observation lists.
	examples: 5,
}

/** Measured only on a screen that declares it. */
const FIT_CHECKS = ["fit-overflow", "fit-scroll-region"]

export const INSPECT_IDS = [...INSPECT_CHECKS, ...INSPECT_BREAKAGE, ...INSPECT_OBSERVATIONS, ...INSPECT_FINISH, ...INSPECT_ART].map((check) => check.id)

/**
 * The finish observations, from plain measurements the probe collected. No DOM,
 * so it can be tested on numbers; it is passed into the page as source, so like
 * the probe it must not reach outside its own arguments.
 *
 *   rows      groups of neighbours: [{ left, right, top, bottom, boxed, level, size, weight, baseline, text }]
 *   headings  { level, text, gap }
 *   lines     { left, text, size, box } in the main content, start-aligned; box is -1 outside any panel
 *   runs      { size, weight, color, chars, text, name, nav, compact }
 *   titles    { text, size, weight }
 *   peers     { level, size, text }, one for each heading in the page's own content
 *   faces     { size, family, text }, one for each run in the page's own content; no monospace or icon fonts
 *   sized     { text, sizes }, one for each text block that is not a control
 *   blocks    { text, lines: [{ left, right, text }] }
 *   figures   { text, left, right, top, bottom, size, tabular, mono, ragged }
 *   lists     { name, left, right, top, bottom, rows: [{ top, first?, second? }] }
 */
export function measureFinish(data, limits) {
	const out = []
	const px = (value) => `${Math.round(value * 10) / 10}px`
	const percent = (value) => `${Math.round(value * 100)}%`
	const quote = (text, max = 28) => `"${text.length > max ? `${text.slice(0, max - 1).trim()}…` : text}"`
	const some = (items, format) => `${items.slice(0, limits.examples).map(format).join("; ")}${items.length > limits.examples ? `; and ${items.length - limits.examples} more` : ""}`
	const say = (check, detail, name = "") => out.push({ check, selector: name, detail })

	/* near-miss-baseline */
	const misses = []
	for (const row of data.rows ?? []) {
		const cells = [...row].sort((a, b) => a.left - b.left)
		// Cards in several rows are a gallery of separate objects, not columns to compare across.
		const stacked = cells.some((a) => cells.some((b) => b.top >= a.bottom))
		for (let i = 0; i < cells.length; i++) {
			const a = cells[i]
			// The next cell along that shares the row: what the reader compares it with.
			const b = cells.slice(i + 1).find((other) => other.left >= a.right - 1 && Math.min(a.bottom, other.bottom) - Math.max(a.top, other.top) >= Math.min(a.bottom - a.top, other.bottom - other.top) / 2)
			if (!b) continue
			const off = Math.abs(a.baseline - b.baseline)
			if (off < limits.baselineMin || Math.round(off) > limits.baselineMax) continue
			if (Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= limits.centreSlack) continue
			// A card's padding moves its text on purpose, unless the two are the same kind of text.
			const peers = (a.level > 0 && a.level === b.level) || (Math.abs(a.size - b.size) < 0.5 && a.weight === b.weight)
			if ((a.boxed || b.boxed) && (!peers || stacked)) continue
			misses.push({ a, b, off })
		}
	}
	if (misses.length) {
		misses.sort((x, y) => y.off - x.off)
		say("near-miss-baseline", `${misses.length} ${misses.length === 1 ? "pair" : "pairs"} of neighbors with first baselines ${limits.baselineMin} to ${limits.baselineMax}px apart: ${some(misses, ({ a, b, off }) => `${quote(a.text)} at y ${Math.round(a.baseline)} beside ${quote(b.text)} at y ${Math.round(b.baseline)} (${px(off)})`)}`)
	}

	/* uneven-heading-gap */
	for (const level of [...new Set((data.headings ?? []).map((item) => item.level))].sort()) {
		const all = data.headings.filter((item) => item.level === level).map((item) => ({ ...item, gap: Math.round(item.gap) }))
		const values = [...new Set(all.map((item) => item.gap))].sort((a, b) => a - b)
		// The largest set of values close enough to be mistaken for each other.
		let close = []
		for (const low of values) {
			const near = values.filter((value) => value >= low && value <= low * limits.headingGapSpread)
			if (near.length > close.length) close = near
		}
		// 1px apart is rounding, not a second value.
		const distinct = close.filter((value, i) => i === 0 || value - close[i - 1] > 1)
		if (distinct.length < limits.headingGapValues || close[close.length - 1] - close[0] < limits.headingGapStep) continue
		const most = Math.max(...values.map((value) => all.filter((item) => Math.abs(item.gap - value) <= 1).length))
		if (most / all.length > limits.headingGapRepeat) continue
		say("uneven-heading-gap", `the gap below ${all.length} h${level} headings takes ${values.length} values: ${all.slice(0, 8).map((item) => `${item.gap}px under ${quote(item.text)}`).join(", ")}${all.length > 8 ? `, and ${all.length - 8} more` : ""}`)
		break
	}

	/* near-edge */
	{
		const edges = new Map()
		// Padding inside a panel is that panel's own column, so lines are only held against others in the same one.
		const home = (line) => line.box ?? -1
		for (const line of data.lines ?? []) {
			const x = Math.round(line.left * 2) / 2
			edges.set(x, [...(edges.get(x) ?? []), line])
		}
		const strays = []
		for (const [x, lines] of edges) {
			for (const box of new Set(lines.map(home))) {
				const mine = lines.filter((line) => home(line) === box)
				const column = [...edges]
					.map(([other, on]) => [other, on.filter((line) => home(line) === box).length])
					.filter(([other, on]) => Math.abs(other - x) >= limits.edgeMin && Math.abs(other - x) <= limits.edgeMax && on >= limits.edgeLines && mine.length <= on * limits.edgeShare)
					.sort((a, b) => b[1] - a[1])[0]
				if (!column) continue
				const off = mine.filter((line) => !(x < column[0] && line.size >= limits.edgeDisplay))
				if (off.length) strays.push({ x, edge: column[0], on: column[1], off })
			}
		}
		strays.sort((a, b) => b.on - a.on || b.off.length - a.off.length)
		if (strays.length) say("near-edge", some(strays, ({ x, edge, on, off }) => `${on} lines start at x ${edge}, but ${off.length === 1 ? quote(off[0].text) : `${off.length} lines (${quote(off[0].text)}, …)`} ${off.length === 1 ? "starts" : "start"} at ${x} (${px(Math.abs(x - edge))} ${x > edge ? "right" : "left"})`))
	}

	const runs = data.runs ?? []
	const total = runs.reduce((sum, run) => sum + run.chars, 0)

	/* no-dominant-size */
	if (total >= limits.sizeChars) {
		const sizes = new Map()
		for (const run of runs) sizes.set(run.size, (sizes.get(run.size) ?? 0) + run.chars)
		const shares = [...sizes].map(([size, chars]) => ({ size, share: chars / total })).sort((a, b) => b.share - a.share)
		const styles = new Map()
		for (const run of runs) {
			const key = `${run.weight} ${run.color}`
			if (!styles.has(key)) styles.set(key, new Map())
			styles.get(key).set(run.size, (styles.get(key).get(run.size) ?? 0) + run.chars)
		}
		const rivals = new Set()
		for (const used of styles.values()) {
			const often = [...used].filter(([, chars]) => chars / total >= limits.sizeUse).map(([size]) => size).sort((a, b) => a - b)
			for (let i = 1; i < often.length; i++) if (often[i] - often[i - 1] <= limits.sizeStep) rivals.add(`${often[i - 1]} and ${often[i]}px`)
		}
		const spread = shares.length > 1 && shares[0].share < limits.dominantShare
		if (spread || rivals.size) {
			const reasons = []
			if (spread) reasons.push(`the most used size, ${shares[0].size}px, carries ${percent(shares[0].share)} of the text`)
			if (rivals.size) reasons.push(`${[...rivals].join(", ")} are both used in the same weight and color`)
			say("no-dominant-size", `${reasons.join("; ")}. Shares: ${shares.slice(0, 8).map((item) => `${item.size}px ${item.share < 0.01 ? "under 1%" : percent(item.share)}`).join(", ")}${shares.length > 8 ? `, and ${shares.length - 8} more sizes` : ""}`)
		}
	}

	/* mixed-heading-sizes */
	{
		const reasons = []
		for (const level of [...new Set((data.peers ?? []).map((item) => item.level))].sort()) {
			const sizes = new Map()
			for (const item of data.peers) if (item.level === level) sizes.set(item.size, [...(sizes.get(item.size) ?? []), item.text])
			if (sizes.size <= limits.headingSizes) continue
			const used = [...sizes].sort((a, b) => b[1].length - a[1].length || b[0] - a[0])
			reasons.push(`${used.reduce((sum, [, texts]) => sum + texts.length, 0)} h${level} headings use ${used.length} sizes: ${used.map(([size, texts]) => `${size}px on ${texts.length} (${quote(texts[0])}${texts.length > 1 ? ", …" : ""})`).join(", ")}`)
		}
		if (reasons.length) say("mixed-heading-sizes", reasons.join("; "))
	}

	/* faces-share-size */
	{
		const sizes = new Map()
		for (const run of data.faces ?? []) {
			if (run.size < limits.faceSize) continue
			if (!sizes.has(run.size)) sizes.set(run.size, new Map())
			if (!sizes.get(run.size).has(run.family)) sizes.get(run.size).set(run.family, run.text)
		}
		const shared = [...sizes].filter(([, families]) => families.size > 1).sort((a, b) => b[0] - a[0])
		if (shared.length) say("faces-share-size", some(shared, ([size, families]) => `${size}px is set in ${[...families].map(([family, text]) => `${family} (${quote(text)})`).join(" and ")}`))
	}

	/* one-off-sizes */
	{
		const uses = new Map()
		for (const block of data.sized ?? []) for (const size of new Set(block.sizes)) if (size >= limits.oneOffMin) uses.set(size, [...(uses.get(size) ?? []), block.text])
		const once = [...uses].filter(([, texts]) => texts.length === 1).sort((a, b) => b[0] - a[0])
		if (once.length > limits.oneOffSizes) say("one-off-sizes", `${once.length} of ${uses.size} text sizes are used by one text block each: ${once.map(([size, [text]]) => `${size}px (${quote(text)})`).join(", ")}`)
	}

	/* heavy-small-text */
	{
		// A dense tool sets its labels small and firm on purpose, so the share leaves it out.
		const page = runs.filter((run) => !run.compact)
		const total = page.reduce((sum, run) => sum + run.chars, 0)
		const heavy = page.filter((run) => run.weight >= limits.heavyWeight && run.size <= limits.heavySize)
		const chars = heavy.reduce((sum, run) => sum + run.chars, 0)
		const reasons = []
		if (total >= limits.sizeChars && chars / total > limits.heavyShare) {
			const kinds = new Map()
			for (const run of heavy) {
				const key = `${run.name} ${run.size}/${run.weight}`
				const kind = kinds.get(key) ?? { key, chars: 0, text: run.text }
				kind.chars += run.chars
				kinds.set(key, kind)
			}
			const worst = [...kinds.values()].sort((a, b) => b.chars - a.chars).slice(0, 3)
			reasons.push(`${percent(chars / total)} of the text is ${limits.heavySize}px or smaller at weight ${limits.heavyWeight} or more, mostly ${worst.map((kind) => `${kind.key} ${quote(kind.text)}`).join(", ")}`)
		}
		const nav = runs.filter((run) => run.nav)
		const heading = [...(data.titles ?? [])].sort((a, b) => b.size - a.size)[0]
		if (nav.length >= 2 && heading) {
			// The weight most links share: the current page may be set heavier on purpose.
			const weights = nav.map((run) => run.weight).sort((a, b) => a - b)
			const usual = weights[Math.floor((weights.length - 1) / 2)]
			if (usual > heading.weight) reasons.push(`navigation links are weight ${usual} (${quote(nav.find((run) => run.weight === usual).text)}) and the largest heading is weight ${heading.weight} (${quote(heading.text)})`)
		}
		if (reasons.length) say("heavy-small-text", reasons.join("; "))
	}

	/* short-last-line */
	{
		const wrapped = (data.blocks ?? []).filter((block) => block.lines.length > 1 && block.text.length <= limits.lastLineChars)
		const short = wrapped.filter((block) => {
			const width = Math.max(...block.lines.map((line) => line.right)) - Math.min(...block.lines.map((line) => line.left))
			const last = block.lines[block.lines.length - 1]
			return last.right - last.left < width * limits.lastLine
		})
		if (short.length >= limits.lastLineCount && wrapped.length >= limits.lastLineBlocks && short.length / wrapped.length > limits.lastLineShare) say("short-last-line", `${short.length} of ${wrapped.length} wrapped text blocks end on a line under ${percent(limits.lastLine)} of their width: ${some(short, (block) => quote(block.lines[block.lines.length - 1].text))}`)
	}

	/* ragged-figures */
	{
		const left = (data.figures ?? []).filter((item) => !item.tabular && !item.mono && item.ragged && item.size < limits.figureSize && (item.text.match(/\d/g) ?? []).length >= 2).sort((a, b) => a.top - b.top)
		const columns = []
		for (const item of left) {
			const column = columns.find((other) => {
				const last = other[other.length - 1]
				return last.size === item.size && item.top >= last.bottom - 1 && item.top - last.top < 160 && (Math.abs(last.left - item.left) < 2 || Math.abs(last.right - item.right) < 2)
			})
			if (column) column.push(item)
			else columns.push([item])
		}
		const ragged = columns.filter((column) => column.length >= limits.figureCount && new Set(column.map((item) => item.text)).size > 1)
		if (ragged.length) say("ragged-figures", some(ragged, (column) => `${column.length} stacked values without tabular figures (${column.slice(0, 4).map((item) => item.text).join(", ")}) at x ${Math.round(column[0].left)}`))
	}

	/* uneven-row-pitch */
	{
		const reasons = []
		const lists = (data.lists ?? []).map((list) => {
			const steps = list.rows.slice(1).map((row, i) => row.top - list.rows[i].top)
			const counts = steps.map((step) => steps.filter((other) => Math.abs(other - step) <= 1).length)
			const pitch = steps[counts.indexOf(Math.max(...counts))]
			return { ...list, pitch, steady: Math.max(...counts) / steps.length >= 0.6 }
		}).filter((list) => list.rows.length >= 3 && list.steady)
		for (let i = 0; i < lists.length; i++) for (const b of lists.slice(i + 1)) {
			const a = lists[i]
			const off = Math.abs(a.pitch - b.pitch)
			const beside = a.right <= b.left + 1 || b.right <= a.left + 1
			const shared = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
			if (beside && shared >= Math.min(a.bottom - a.top, b.bottom - b.top) / 2 && off >= limits.pitchMin && off <= limits.pitchMax) reasons.push(`two lists side by side repeat every ${px(a.pitch)} (${quote(a.name)}) and every ${px(b.pitch)} (${quote(b.name)})`)
		}
		for (const list of lists) {
			const pairs = list.rows.slice(0, -1).map((row, i) => ({ inside: row.second - row.first, between: list.rows[i + 1].top - row.top - (row.second - row.first) })).filter((pair) => pair.inside > 0 && pair.inside <= limits.rowLine && pair.between > 0)
			if (pairs.length < 2 || pairs.length < (list.rows.length - 1) / 3) continue
			const middle = pairs.sort((a, b) => a.inside / a.between - b.inside / b.between)[Math.floor(pairs.length / 2)]
			if (middle.inside / middle.between > limits.rowGrouping) reasons.push(`in ${quote(list.name)}, a row's two lines are ${px(middle.inside)} apart and the next row starts ${px(middle.between)} below, ${Math.round((middle.between / middle.inside) * 10) / 10} times as far (about 2 groups clearly)`)
		}
		// The same table repeated down a page is one decision.
		const told = reasons.filter((reason, i) => reasons.findIndex((other) => other.replace(/"[^"]*"/g, "") === reason.replace(/"[^"]*"/g, "")) === i)
		if (told.length) say("uneven-row-pitch", some(told, (reason) => reason))
	}
	return out
}

/**
 * Focus stops, read after each press of Tab: { text, name, field, ring, art }. `ring`
 * is what changed on focus: "auto" for the browser's own outline, a description
 * of a designed one, or "none". A stop inside artwork (`art`) may draw focus its
 * own way, so it is not held to the page's usual ring, only to having one.
 * `mark` is the thickness of the line a person sees. Sable outlines a text link
 * and rings a button, some with a gap inside, and all are 2px: one mark drawn
 * three ways, so stops are compared by it.
 */
export function measureFocus(all, limits = FINISH_LIMITS) {
	const stops = all.filter((stop) => !stop.art)
	const label = (stop) => `"${stop.text}"${stop.name ? ` (${stop.name})` : ""}`
	const list = (items) => `${items.slice(0, limits.examples).map(label).join(", ")}${items.length > limits.examples ? ` and ${items.length - limits.examples} more` : ""}`
	const native = stops.filter((stop) => stop.ring === "auto")
	const own = stops.filter((stop) => stop.ring !== "auto" && !stop.field)
	const reasons = []
	if (native.length) reasons.push(`the browser's default ring on ${list(native)}`)
	const markOf = (stop) => stop.mark ?? stop.ring
	const counts = new Map()
	for (const stop of own) if (stop.ring !== "none") counts.set(markOf(stop), (counts.get(markOf(stop)) ?? 0) + 1)
	const [mark, uses] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? []
	const usual = own.find((stop) => mark && markOf(stop) === mark)?.ring
	// Without a clear majority there is nothing to differ from.
	if (usual && uses >= 3 && uses > own.length / 2) {
		const odd = own.filter((stop) => markOf(stop) !== mark)
		for (const ring of new Set(odd.map((stop) => stop.ring))) reasons.push(`${ring === "none" ? "no visible change" : ring} on ${list(odd.filter((stop) => stop.ring === ring))}`)
	}
	const lost = all.filter((stop) => stop.art && stop.ring === "none")
	const drawn = lost.length ? [{ check: "art-focus", selector: "", text: "", detail: `no visible change on ${list(lost)}` }] : []
	if (!reasons.length) return drawn
	return [...drawn, { check: "inconsistent-focus", selector: "", text: "", detail: `of the first ${stops.length} focus stops, ${reasons.join("; ")}${usual ? `. The usual ring is ${usual}, on ${uses}` : ""}` }]
}

/* ── The probe. Runs in the page; must stay self-contained: no closures, no
 * imports. It reads layout and computed style, and changes nothing. The finish
 * maths and its limits arrive as arguments (PROBE_SOURCE). ───────────────── */
export function probe(measureFinish, inspectControls, FINISH) {
	const LIMIT = 6
	const doc = document
	const view = { width: window.innerWidth, height: window.innerHeight }
	const findings = []
	const counts = {}
	const add = (check, el, detail) => {
		counts[check] = (counts[check] ?? 0) + 1
		if (counts[check] > LIMIT) return
		findings.push({ check, selector: describe(el), text: snippet(el), detail })
	}
	const snippet = (el) => {
		const text = (el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim()
		return text.length > 64 ? `${text.slice(0, 61)}…` : text
	}
	const describe = (el) => {
		if (el === doc.body) return "body"
		const classes = typeof el.className === "string" ? el.className.split(/\s+/).filter(Boolean).slice(0, 3) : []
		return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${classes.map((c) => `.${c}`).join("")}`
	}
	const visible = (el) => {
		const rect = el.getBoundingClientRect()
		if (rect.width < 1 || rect.height < 1) return false
		const style = getComputedStyle(el)
		return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.05 && !el.closest("[aria-hidden='true'], [hidden], [inert]")
	}
	const lineHeight = (style) => {
		const value = parseFloat(style.lineHeight)
		return Number.isFinite(value) ? value : parseFloat(style.fontSize) * 1.2
	}
	const lines = (el, style = getComputedStyle(el)) => {
		const inner = el.getBoundingClientRect().height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth)
		return Math.max(1, Math.round(inner / lineHeight(style)))
	}
	/** Text the element holds itself, not through block children. */
	const ownText = (el) => {
		let text = ""
		for (const node of el.childNodes) {
			if (node.nodeType === 3) text += node.nodeValue
			else if (node.nodeType === 1 && getComputedStyle(node).display.startsWith("inline")) text += node.textContent
		}
		return text.replace(/\s+/g, " ").trim()
	}

	/* Colour. Any CSS colour (oklch, color-mix, a named colour) goes through a
	 * 1px canvas, which hands back sRGB bytes. */
	const canvas = doc.createElement("canvas")
	canvas.width = canvas.height = 1
	const ctx = canvas.getContext("2d", { willReadFrequently: true })
	const cache = new Map()
	const rgba = (value) => {
		if (cache.has(value)) return cache.get(value)
		let out = [0, 0, 0, 0]
		if (ctx && value && value !== "transparent") {
			ctx.clearRect(0, 0, 1, 1)
			ctx.fillStyle = "#000"
			ctx.fillStyle = value
			ctx.fillRect(0, 0, 1, 1)
			const data = ctx.getImageData(0, 0, 1, 1).data
			out = [data[0], data[1], data[2], data[3] / 255]
		}
		cache.set(value, out)
		return out
	}
	const linear = (channel) => {
		const c = channel / 255
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
	}
	const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
	const contrast = (a, b) => {
		const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
		return (hi + 0.05) / (lo + 0.05)
	}
	/** OKLCH chroma of an sRGB colour: how far it is from grey. */
	const chroma = ([r, g, b]) => {
		const [lr, lg, lb] = [linear(r), linear(g), linear(b)]
		const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
		const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
		const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
		const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
		const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
		return Math.hypot(a, bb)
	}
	const pageColor = () => {
		for (const el of [doc.body, doc.documentElement]) {
			const color = rgba(getComputedStyle(el).backgroundColor)
			if (color[3] > 0.5) return color
		}
		return [255, 255, 255, 1]
	}
	/** The first opaque fill at or above `el`, and whether media sits in between. */
	const fillAt = (el) => {
		for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
			if (/^(img|video|canvas|svg|picture|iframe)$/i.test(node.tagName)) return { media: true }
			const style = getComputedStyle(node)
			if (style.backgroundImage && style.backgroundImage !== "none") return { media: true }
			const color = rgba(style.backgroundColor)
			if (color[3] > 0.5) return { color, owner: node }
		}
		return { color: pageColor(), owner: doc.body }
	}

	/* App-owned art is a drawing: the layout observations skip what is inside it.
	 * A region around the page's structure is not one, and is measured as usual. */
	const artRoots = [...doc.querySelectorAll("[data-sable-art]")].filter((el) => el !== doc.body && el !== doc.documentElement && !el.querySelector("main, nav, form, [role='main'], [role='navigation']") && !el.matches("main, nav, form, [role='main'], [role='navigation']"))
	const inArt = (el) => artRoots.some((root) => root.contains(el))

	/* ── Typography ──────────────────────────────────────────────────────── */
	const blocks = [...doc.querySelectorAll("p, li, blockquote, dd, figcaption")].filter(visible)
	for (const el of blocks) {
		const style = getComputedStyle(el)
		const text = ownText(el)
		if (text.length < 40) continue
		const count = lines(el, style)
		const align = style.textAlign
		if (align === "justify") add("justified-text", el, `${count} lines`)
		if (count < 3) continue
		const perLine = Math.round(text.length / count)
		if (perLine > 80) add("measure", el, `about ${perLine} characters a line; the measure is about 66`)
		// The floor follows --type-base: a product set on a 14px base has a smaller
		// body-sm on purpose, and that is the scale working, not a finding.
		const base = (parseFloat(style.getPropertyValue("--type-base")) || 16) * (parseFloat(style.getPropertyValue("--screen-scale")) || 1)
		if (parseFloat(style.fontSize) < 12.5 * (base / 16)) add("small-reading-text", el, `${count} lines at ${Math.round(parseFloat(style.fontSize) * 10) / 10}px`)
		if ((align === "center" || align === "-webkit-center") && count > 4) add("centred-paragraph", el, `${count} centered lines`)
	}

	for (const el of [...doc.querySelectorAll("h1, h2, h3, [role='heading']")].filter(visible)) {
		const style = getComputedStyle(el)
		if (lines(el, style) < 2) continue
		// The last word's line, against the word before it.
		const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT)
		const words = []
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			for (const match of node.nodeValue.matchAll(/\S+/g)) words.push({ node, start: match.index, end: match.index + match[0].length })
		}
		if (words.length < 4) continue
		const top = (word) => {
			const range = doc.createRange()
			range.setStart(word.node, word.start)
			range.setEnd(word.node, word.end)
			return range.getBoundingClientRect().top
		}
		const last = top(words[words.length - 1])
		const previous = top(words[words.length - 2])
		if (last - previous > lineHeight(style) / 2) add("orphaned-heading", el, `"${words[words.length - 1].node.nodeValue.slice(words[words.length - 1].start, words[words.length - 1].end)}" sits alone on the last line`)
	}

	const OPENING = /^[\u201C\u2018\u00AB\u201E\u201A\u2039"']/
	for (const el of [...doc.querySelectorAll("blockquote, blockquote p, q, p, figure > div")].filter(visible)) {
		const style = getComputedStyle(el)
		const quote = el.closest("blockquote, q")
		if (!quote && parseFloat(style.fontSize) < 20) continue
		const text = ownText(el)
		if (text.length < 20 || !OPENING.test(text)) continue
		if (style.textAlign === "center" || style.textAlign === "-webkit-center") continue
		const hung = (style.hangingPunctuation ?? "").includes("first") || parseFloat(style.textIndent) < 0
		if (!hung) add("hanging-quote", el, "the text starts with a typed quote mark set inside the column")
	}

	for (const el of [...doc.querySelectorAll("ul, ol")].filter(visible)) {
		const style = getComputedStyle(el)
		if (style.listStylePosition === "inside" && style.listStyleType !== "none") add("inline-list-marker", el, "list-style-position: inside")
	}

	const tile = (el) => {
		const style = getComputedStyle(el)
		const rect = el.getBoundingClientRect()
		const square = Math.abs(rect.width - rect.height) < 2 && (el.textContent ?? "").trim().length <= 3
		return square || rgba(style.backgroundColor)[3] > 0.1 || style.backgroundImage !== "none"
	}
	const textOnly = (el) => el.children.length === 0 || ![...el.querySelectorAll("*")].some((child) => /^(svg|img|button|input|select|textarea|canvas|video)$/i.test(child.tagName))
	/** The first text actually drawn inside `el`: its own size, not a wrapper's, and where its baseline falls. */
	const firstRun = (el) => {
		const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT)
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (!node.nodeValue.trim() || !visible(node.parentElement)) continue
			const style = getComputedStyle(node.parentElement)
			const range = doc.createRange()
			range.selectNodeContents(node)
			const rect = range.getBoundingClientRect()
			if (rect.width < 1 || !ctx) continue
			ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
			const metrics = ctx.measureText("x")
			const spare = rect.height - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent
			return { size: parseFloat(style.fontSize), leading: lineHeight(style), baseline: rect.top + spare / 2 + metrics.fontBoundingBoxAscent }
		}
		return { size: 0, baseline: 0 }
	}
	for (const el of [...doc.querySelectorAll("body *")].filter((node) => node.children.length >= 2 && node.children.length <= 4)) {
		const style = getComputedStyle(el)
		if (!style.display.includes("flex") || style.flexDirection.startsWith("column")) continue
		if (style.alignItems.includes("baseline")) continue
		if (!visible(el)) continue
		const marked = (child) => tile(child) || [...child.querySelectorAll("*")].some(tile)
		const runs = [...el.children]
			// A filled or square child is a tile or a badge holding a letter, not a run of text.
			.filter((child) => visible(child) && textOnly(child) && (child.textContent ?? "").trim().length > 0 && !marked(child))
			.map((child) => {
				const run = firstRun(child)
				// A small wrapper around large text is still one line of it.
				return { ...run, lines: Math.min(lines(child), run.leading ? Math.max(1, Math.round(child.getBoundingClientRect().height / run.leading)) : 1) }
			})
		if (runs.length < 2 || runs.length !== el.children.length || runs.some((item) => !item.size || item.lines > 1)) continue
		const all = runs.map((item) => item.size)
		if (Math.max(...all) / Math.min(...all) < 1.25) continue
		// Measured, not read from align-items: a centred row can still share a line.
		const off = Math.max(...runs.map((item) => item.baseline)) - Math.min(...runs.map((item) => item.baseline))
		if (off > 1.25) add("shared-baseline", el, `${Math.round(Math.max(...all))}px beside ${Math.round(Math.min(...all))}px, baselines ${Math.round(off * 10) / 10}px apart`)
	}

	/* ── Consistency: how many sizes the screen uses, and text that escapes ─
	 * A screen built from the type tiers and the control ladder lands on a
	 * handful of sizes. One assembled from hand-picked values does not, and it
	 * reads as cluttered before anyone can say which element is wrong. */
	const round = (value, step) => Math.round(value / step) * step
	const typeSizes = new Map()
	for (const el of doc.querySelectorAll("body *")) {
		if (el.closest("svg, pre, code, kbd, samp")) continue
		let own = false
		for (const node of el.childNodes) if (node.nodeType === 3 && node.nodeValue.trim().length > 1) own = true
		if (!own || !visible(el)) continue
		const size = round(parseFloat(getComputedStyle(el).fontSize), 0.5)
		if (!typeSizes.has(size)) typeSizes.set(size, el)
	}
	const TYPE_SIZES = 12
	if (typeSizes.size > TYPE_SIZES) {
		const sorted = [...typeSizes.keys()].sort((a, b) => a - b)
		add("type-size-count", doc.body, `${sorted.length} font sizes: ${sorted.map((size) => `${size}px`).join(", ")}`)
	}

	// Text controls only: one line of label in a box no taller than a large
	// control. A card that happens to be a button is not on the ladder.
	const controlHeights = new Map()
	for (const el of [...doc.querySelectorAll("button, [role='button'], a[data-slot='button'], input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='hidden']):not([type='file']):not([type='color']), select, [role='combobox'], [role='tab']")].filter(visible)) {
		const rect = el.getBoundingClientRect()
		if (rect.height < 20 || rect.height > 80) continue
		const field = /^(input|select)$/i.test(el.tagName)
		const label = (el.innerText ?? "").trim()
		// An icon button, a switch or a swatch is sized by its glyph, not the ladder's text sizes.
		if (!field && (label.length < 2 || rect.width < rect.height * 1.25)) continue
		if (!field && el.querySelector("p, h1, h2, h3, h4, img, video")) continue
		const height = Math.round(rect.height)
		// Within 1px is the same step, rounded differently.
		const near = [...controlHeights.keys()].find((known) => Math.abs(known - height) <= 1)
		if (near === undefined) controlHeights.set(height, el)
	}
	const CONTROL_HEIGHTS = 5
	if (controlHeights.size > CONTROL_HEIGHTS) {
		const sorted = [...controlHeights.keys()].sort((a, b) => a - b)
		add("control-height-count", doc.body, `${sorted.length} control heights: ${sorted.map((height) => `${height}px`).join(", ")}`)
	}

	// Text against the nearest box a person can see: a fill, an edge or a clip.
	// A label wider than its segment lands on the neighbour; a ghost button that
	// bleeds past an unpainted wrapper lands on nothing and is left alone.
	const bounded = (style) => {
		if (style.overflowX !== "visible") return true
		if (rgba(style.backgroundColor)[3] > 0.1) return true
		return ["Left", "Right"].some((side) => style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) >= 0.5 && rgba(style[`border${side}Color`])[3] > 0.1)
	}
	const SPILL = 8
	// Text for a screen reader, or the input behind a drawn checkbox or switch:
	// out of flow and clipped away, often parked at 0,0. It takes no room.
	const unseen = (node) => {
		const style = getComputedStyle(node)
		if (style.position !== "absolute" && style.position !== "fixed") return false
		const rect = node.getBoundingClientRect()
		return rect.width <= 1 || rect.height <= 1 || Number(style.opacity) === 0 || style.clipPath === "inset(50%)" || /^rect\((?:0px|1px)(?:,? (?:0px|1px)){3}\)$/.test(style.clip)
	}
	/** The left and right of what `el` draws inside itself. */
	const inkOf = (el) => {
		const ink = { left: Infinity, right: -Infinity }
		const take = (rect) => {
			if (rect.width < 1 && rect.height < 1) return
			ink.left = Math.min(ink.left, rect.left)
			ink.right = Math.max(ink.right, rect.right)
		}
		const walk = (parent) => {
			for (const node of parent.childNodes) {
				if (node.nodeType === 3 && node.nodeValue.trim()) {
					const range = doc.createRange()
					range.selectNodeContents(node)
					take(range.getBoundingClientRect())
				} else if (node.nodeType === 1 && !unseen(node)) {
					if (parent === el) take(node.getBoundingClientRect())
					walk(node)
				}
			}
		}
		walk(el)
		return ink
	}
	for (const el of doc.querySelectorAll("body *")) {
		let own = false
		for (const node of el.childNodes) if (node.nodeType === 3 && node.nodeValue.trim().length > 1) own = true
		if (!own || el.closest("svg, pre, code, [aria-hidden='true']") || !visible(el)) continue
		const ink = inkOf(el)
		if (ink.right - ink.left < 1) continue
		let box = null
		let moving = false
		for (let node = el, depth = 0; node && node !== doc.body && depth < 4; node = node.parentElement, depth++) {
			const style = getComputedStyle(node)
			// Placed or moving on purpose: a badge on a corner, a marquee, a text swap.
			if (style.position === "absolute" || style.position === "fixed" || style.position === "sticky" || node.getAnimations().length) moving = true
			if (moving) break
			if (bounded(style)) {
				box = { node, style }
				break
			}
		}
		if (!box || moving) continue
		const rect = box.node.getBoundingClientRect()
		if (rect.width < 16) continue
		const past = Math.max(ink.right - rect.right, rect.left - ink.left)
		if (past <= SPILL) continue
		const clips = box.style.overflowX !== "visible"
		// Truncated with an ellipsis, or scrolled, is a decision. Spilled or cut mid-word is not.
		if (clips && (box.style.overflowX === "auto" || box.style.overflowX === "scroll" || box.style.textOverflow === "ellipsis" || getComputedStyle(el).textOverflow === "ellipsis")) continue
		add("text-overflow", el, clips ? `cut off ${Math.round(past)}px short by ${describe(box.node)}, with no ellipsis` : `runs ${Math.round(past)}px past ${box.node === el ? "its own box" : describe(box.node)}`)
	}

	/* A page shell that clips sideways (AppShell does, so nothing can push the
	 * page wide) also hides the evidence: the page does not scroll, and text that
	 * is too wide is cut at the window's edge. Only the shell counts as the edge;
	 * a carousel or a table clips or scrolls its own overflow on purpose. */
	const windowWidth = doc.documentElement.clientWidth || view.width
	for (const el of doc.querySelectorAll("body *")) {
		if (![...el.childNodes].some((node) => node.nodeType === 3 && node.nodeValue.trim().length > 1)) continue
		if (el.closest("svg, [aria-hidden='true'], [aria-roledescription='carousel']") || !visible(el)) continue
		let edge = null
		for (let node = el; node && !edge; node = node.parentElement) {
			const style = getComputedStyle(node)
			if (style.position === "absolute" || style.position === "fixed" || node.getAnimations().length || style.textOverflow === "ellipsis") break
			if (style.overflowX !== "visible") edge = { node, style }
		}
		if (!edge || !/hidden|clip/.test(edge.style.overflowX) || !(edge.node === doc.body || edge.node === doc.documentElement || edge.node.querySelector("main, [role='main']"))) continue
		if (edge.node.getBoundingClientRect().right < windowWidth - 1) continue
		const ink = inkOf(el)
		const past = ink.right - windowWidth
		if (past > SPILL && ink.left < windowWidth) add("text-overflow", el, `cut off ${Math.round(past)}px short by the edge of the page, which clips instead of scrolling`)
	}

	/* ── Shape: lines that structure the screen ──────────────────────────── */
	const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]))
	const FAINT = 1.1 // the themes' own hairline floor (HAIRLINE_VISIBILITY_FLOOR)
	for (const el of [...doc.querySelectorAll("body *")]) {
		if (/^(button|input|select|textarea|a|svg|path|img|video|canvas)$/i.test(el.tagName) || inArt(el)) continue
		const rect = el.getBoundingClientRect()
		const rule = el.tagName === "HR" || el.getAttribute("role") === "separator"
		// A frame around a region, a rule between rows, or a separator; not a chip or a control.
		if (!rule && (rect.width < 120 || rect.height < 32)) continue
		if (!visible(el)) continue
		const style = getComputedStyle(el)
		// A shadowed surface floats: its edge is faint on purpose and the shadow carries it.
		if (style.boxShadow && style.boxShadow !== "none") continue
		let line = null
		for (const side of ["Top", "Right", "Bottom", "Left"]) {
			if (style[`border${side}Style`] === "none" || parseFloat(style[`border${side}Width`]) < 0.5) continue
			const color = rgba(style[`border${side}Color`])
			if (color[3] >= 0.02) line = color
		}
		// A 1px-tall separator drawn as a fill.
		if (!line && rule && rect.height <= 2) {
			const color = rgba(style.backgroundColor)
			if (color[3] >= 0.02) line = color
		}
		if (!line) continue
		const outside = fillAt(el.parentElement ?? doc.body)
		if (outside.media) continue
		const inside = rule ? outside : fillAt(el)
		if (inside.media) continue
		// A tonal step between the two sides already draws the edge.
		if (contrast(inside.color, outside.color) >= FAINT) continue
		const ratio = contrast(over(line, outside.color), outside.color)
		if (ratio < FAINT) add("faint-structure", el, `${Math.round(ratio * 100) / 100}:1 against the surface it sits on`)
	}

	for (const el of [...doc.querySelectorAll("body *")]) {
		if (/^(button|input|select|textarea|svg|path|img|video|canvas)$/i.test(el.tagName) || el.getAttribute("role") === "tab" || inArt(el)) continue
		const rect = el.getBoundingClientRect()
		if (rect.width < 80 || rect.height < 32 || !visible(el)) continue
		const style = getComputedStyle(el)
		const edge = (side) => (style[`border${side}Style`] === "none" ? 0 : parseFloat(style[`border${side}Width`]) || 0)
		const [left, right, top, bottom] = ["Left", "Right", "Top", "Bottom"].map(edge)
		const side = left >= right ? "Left" : "Right"
		if (Math.max(left, right) < 2 || Math.max(left, right) < Math.max(Math.min(left, right), top, bottom) + 1) continue
		if (rgba(style[`border${side}Color`])[3] < 0.1) continue
		if (Math.max(parseFloat(style[`borderTop${side}Radius`]) || 0, parseFloat(style[`borderBottom${side}Radius`]) || 0) < 3) continue
		add("side-stripe", el, `a ${Math.max(left, right)}px ${side.toLowerCase()} edge on a rounded box`)
	}

	/* ── Colour ──────────────────────────────────────────────────────────── */
	// Quiet ink is tested on the surfaces, not on fills. Read the token at the
	// element, so a dark panel or a ColorScope is held to its own value.
	for (const el of [...doc.querySelectorAll("body *")]) {
		if (!ownText(el) || inArt(el) || el.closest("svg, [disabled], [aria-disabled='true'], [data-disabled]") || !visible(el)) continue
		const style = getComputedStyle(el)
		const ink = rgba(style.color)
		const muted = rgba(style.getPropertyValue("--muted-foreground").trim())
		const quiet = muted[3] > 0 && [0, 1, 2].every((i) => Math.abs(ink[i] - muted[i]) <= 2)
		if (!quiet && ink[3] > 0.98) continue
		const ground = fillAt(el)
		if (ground.media || ground.color[3] < 0.98) continue
		const ratio = contrast(over(ink, ground.color), ground.color)
		// 4 and not 4.5: a selected row or a muted avatar is a step of the surface, sits
		// a hair under, and wants no fill ink. On the themes' real fills it is 3 or less.
		if (ratio < 4) add("quiet-ink-on-fill", el, `${Math.floor(ratio * 100) / 100}:1 on its fill; text needs 4.5:1`)
	}

	const page = pageColor()
	if (page[0] === 0 && page[1] === 0 && page[2] === 0) add("black-page", doc.body, "the page background is #000")

	// A grid of points over the first screen: what fills each one.
	let saturated = 0
	let flat = 0
	let media = 0
	const COLS = 24
	const ROWS = 16
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; col++) {
			const el = doc.elementFromPoint(((col + 0.5) * view.width) / COLS, ((row + 0.5) * view.height) / ROWS)
			if (!el) continue
			const fill = fillAt(el)
			if (fill.media) media++
			else if (chroma(fill.color) > 0.13) saturated++
			else flat++
		}
	}
	const share = saturated + flat ? saturated / (saturated + flat) : 0
	if (share > 0.3) add("saturated-share", doc.body, `${Math.round(share * 100)}% of the first screen's surface is a saturated color`)

	for (const el of [...doc.querySelectorAll("button, [role='button'], a[data-slot='button']")].filter(visible)) {
		const rect = el.getBoundingClientRect()
		if (rect.top > view.height || rect.bottom < 0) continue
		const fill = rgba(getComputedStyle(el).backgroundColor)
		if (fill[3] < 0.5 || chroma(fill) < 0.1) continue
		const behind = fillAt(el.parentElement ?? doc.body)
		if (behind.media) continue
		const ratio = contrast(fill, behind.color)
		if (ratio < 1.3) add("hue-only-action", el, `${Math.round(ratio * 100) / 100}:1 in lightness against its background`)
	}

	const swatch = doc.createElement("span")
	swatch.style.cssText = "position:absolute;visibility:hidden;color:var(--primary)"
	doc.body.appendChild(swatch)
	const primary = rgba(getComputedStyle(swatch).color)
	const hasPrimary = getComputedStyle(doc.documentElement).getPropertyValue("--primary").trim() !== ""
	swatch.remove()
	if (hasPrimary && chroma(primary) > 0.08) {
		for (const el of [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(visible)) {
			if (el.closest("a, button")) continue
			const color = rgba(getComputedStyle(el).color)
			if (Math.abs(color[0] - primary[0]) + Math.abs(color[1] - primary[1]) + Math.abs(color[2] - primary[2]) <= 6) add("action-colour-heading", el, "the heading takes --primary")
		}
	}

	/* ── The page fits. ──────────────────────────────────────────────────── */
	const scroller = doc.scrollingElement ?? doc.documentElement
	const room = doc.documentElement.clientWidth || view.width
	// An app shell scrolls <main>, not the document, and overflows there instead.
	const pane = doc.querySelector("main, [role='main']")
	const frames = [{ el: scroller, width: room }]
	for (let node = pane; node && node !== doc.body; node = node.parentElement) {
		const style = getComputedStyle(node)
		if (/auto|scroll/.test(style.overflowY) && /auto|scroll/.test(style.overflowX) && node.clientHeight > view.height * 0.5) frames.push({ el: node, width: node.clientWidth })
	}
	const contained = (el, frame) => {
		for (let node = el.parentElement; node && node !== frame && node !== doc.body && node !== doc.documentElement; node = node.parentElement) if (getComputedStyle(node).overflowX !== "visible") return true
		return false
	}
	for (const frame of frames) {
		if (frame.el.scrollWidth <= frame.width + 1) continue
		const edge = (frame.el === scroller ? 0 : frame.el.getBoundingClientRect().left) + frame.width - frame.el.scrollLeft
		// The outermost elements that reach past the edge are the page being pushed;
		// the deepest one is what pushes it.
		let cause = null
		for (const el of (frame.el === scroller ? doc.body : frame.el).querySelectorAll("*")) {
			const rect = el.getBoundingClientRect()
			if (rect.width < 1 || rect.right <= edge + 1 || contained(el, frame.el) || el.closest("svg svg, svg *")) continue
			if (!cause || cause.contains(el) || rect.right > cause.getBoundingClientRect().right + 1) cause = el
		}
		add("page-overflow", cause ?? frame.el, `${frame.el === scroller ? "the page is" : "the main area is"} ${frame.el.scrollWidth}px wide in ${frame.width}px`)
	}

	if (!doc.body.innerText.trim() && !doc.querySelector("img, video, canvas")) add("empty-page", doc.body, doc.querySelector("vite-error-overlay") ? "the dev server is showing a build error" : "no text, image or canvas")

	/* ── Composition. Observations, so every threshold leans towards silence. ─ */
	const composition = {}
	const note = (check, el, detail) => {
		counts[check] = (counts[check] ?? 0) + 1
		if (counts[check] === 1) findings.push({ check, selector: describe(el), text: "", detail })
	}
	const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
	const CHROME = "nav, aside, footer, [role='navigation'], [role='complementary'], [role='dialog'], [role='menu'], [role='tooltip'], [data-slot^='sidebar'], [data-slot^='side-nav']"
	const main = pane ?? doc.body
	const drawn = (el) => {
		const rect = el.getBoundingClientRect()
		// Under 2px is sr-only text.
		if (rect.width < 2 || rect.height < 2) return false
		// A visible child can sit inside a fully transparent carousel slide.
		if (el.checkVisibility?.({ opacityProperty: true }) === false) return false
		const style = getComputedStyle(el)
		return style.visibility !== "hidden" && Number(style.opacity) > 0.05
	}
	/** Every element holding text of its own, once, with how it is set. */
	const texts = []
	for (const el of doc.querySelectorAll("body *")) {
		if (/^(script|style|noscript|option|svg|path)$/i.test(el.tagName) || el.closest("svg, [inert], [hidden]")) continue
		let own = ""
		for (const node of el.childNodes) if (node.nodeType === 3) own += node.nodeValue
		own = own.replace(/\s+/g, " ").trim()
		if (!own || !drawn(el)) continue
		const style = getComputedStyle(el)
		const rect = el.getBoundingClientRect()
		texts.push({ el, text: own, rect, size: parseFloat(style.fontSize), weight: Number(style.fontWeight) || 400, color: style.color, family: style.fontFamily })
	}
	const inMain = (el) => main.contains(el) && !el.closest(CHROME)
	const onFirst = (rect) => rect.top < view.height && rect.bottom > 0 && rect.left < view.width && rect.right > 0

	const edged = (style) => {
		const sides = ["Top", "Right", "Bottom", "Left"].every((side) => style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) >= 0.5 && rgba(style[`border${side}Color`])[3] > 0.04)
		if (sides) return true
		// A ring or a resting shadow draws the same edge. Tailwind leaves transparent
		// layers in the value, and an offset with no blur or spread is one hairline
		// between rows, not a box.
		return [...(style.boxShadow ?? "").matchAll(/((?:rgba?|oklch|oklab|color|lab|lch)\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px/g)].some(([, color, , , blur, spread]) => (Number(blur) > 0 || Number(spread) > 0) && rgba(color)[3] > 0.03)
	}

	/* ── Large type cut by its own box. ──────────────────────────────────────
	 * Layout knows the line box and not the letters, so a tight line height with
	 * a clip slices the round of an O or the tail of a g and nothing overflows.
	 * Glyph extents come from the canvas, the clip from the element. */
	const single = (check, items, format, el) => {
		if (!items.length) return
		counts[check] = 1
		findings.push({ check, selector: el ? describe(el) : "", text: "", detail: `${items.slice(0, FINISH.examples).map(format).join("; ")}${items.length > FINISH.examples ? `; and ${items.length - FINISH.examples} more` : ""}` })
	}
	const quoted = (text, max = 28) => `"${text.length > max ? `${text.slice(0, max - 1).trim()}\u2026` : text}"`
	const cased = (text, style) => (style.textTransform === "uppercase" ? text.toUpperCase() : style.textTransform === "lowercase" ? text.toLowerCase() : text)
	/** The boxes that cut what `el` paints, nearest first, each with what does the cutting. */
	const clippersOf = (el) => {
		const out = []
		for (let node = el, depth = 0; node && node !== doc.body && depth < 6; node = node.parentElement, depth++) {
			const style = getComputedStyle(node)
			if (/auto|scroll/.test(`${style.overflowX} ${style.overflowY}`)) break
			const rect = node.getBoundingClientRect()
			const border = (side) => parseFloat(style[`border${side}Width`]) || 0
			if (/\btext\b/.test(style.backgroundClip || style.webkitBackgroundClip || "") && rgba(style.webkitTextFillColor || style.color)[3] < 0.1) out.push({ node, how: "background-clip: text", sides: true, boxes: style.display === "inline" ? [...node.getClientRects()] : [rect] })
			else if (/hidden|clip/.test(style.overflowY) && !(parseFloat(style.overflowClipMargin) > 0)) out.push({ node, how: `overflow: ${style.overflowY}`, boxes: [{ left: rect.left, right: rect.right, top: rect.top + border("Top"), bottom: rect.bottom - border("Bottom") }] })
			else if ((style.maskImage || style.webkitMaskImage || "none") !== "none") out.push({ node, how: "a mask", boxes: [rect] })
			// What leaves the flow is placed by hand, and its ancestors' boxes say nothing about its lines.
			if (style.position === "absolute" || style.position === "fixed") break
		}
		return out
	}
	for (const item of ctx ? texts : []) {
		if (item.size < 20 || /small-caps/.test(getComputedStyle(item.el).fontVariantCaps) || item.el.closest("pre, code, [contenteditable='true'], [aria-roledescription='carousel']")) continue
		const clippers = clippersOf(item.el)
		if (!clippers.length) continue
		const style = getComputedStyle(item.el)
		const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
		const slack = Math.max(1.5, item.size * 0.01)
		const spacing = parseFloat(style.letterSpacing) || 0
		let worst = null
		for (const node of item.el.childNodes) {
			if (node.nodeType !== 3) continue
			for (const match of node.nodeValue.matchAll(/\S+/g)) {
				const range = doc.createRange()
				range.setStart(node, match.index)
				range.setEnd(node, match.index + match[0].length)
				const rects = range.getClientRects()
				if (rects.length !== 1 || rects[0].width < 1) continue
				const [rect] = rects
				ctx.font = font
				const metrics = ctx.measureText(cased(match[0], style))
				const height = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent
				// Scaled, turned or drawn with a font the canvas does not have: these numbers would be about something else.
				if (Math.abs(rect.height / height - 1) > 0.04) continue
				const baseline = rect.top + (rect.height - height) / 2 + metrics.fontBoundingBoxAscent
				const ink = { top: baseline - metrics.actualBoundingBoxAscent, bottom: baseline + metrics.actualBoundingBoxDescent, left: rect.left - metrics.actualBoundingBoxLeft, right: rect.right - spacing + metrics.actualBoundingBoxRight - metrics.width }
				const middle = (rect.top + rect.bottom) / 2
				const half = lineHeight(style) / 2
				for (const clip of clippers) {
					const box = clip.boxes.find((each) => middle > each.top && middle < each.bottom)
					if (!box) continue
					// A box shorter than the line it holds is a crop someone chose, unless the text is all it holds.
					const only = clip.node.textContent.trim() === item.el.textContent.trim()
					const cuts = [
						["top", box.top - ink.top, only || box.top <= middle - half + 1],
						["bottom", ink.bottom - box.bottom, only || box.bottom >= middle + half - 1],
						...(clip.sides ? [["left", box.left - ink.left, true], ["right", ink.right - box.right, true]] : []),
					]
					for (const [side, by, own] of cuts) if (own && by > slack && by < (ink.bottom - ink.top) * 0.45 && by > (worst?.by ?? 0)) worst = { by, side, clip, word: match[0] }
				}
			}
		}
		if (worst) add("clipped-type", item.el, `${quoted(worst.word)} loses ${Math.round(worst.by * 10) / 10}px at the ${worst.side} to ${worst.clip.how}${worst.clip.node === item.el ? "" : ` on ${describe(worst.clip.node)}`}, at ${Math.round(item.size)}px type on a ${Math.round(lineHeight(style))}px line`)
	}

	/* ── Text against a round end. ───────────────────────────────────────── */
	{
		const tight = new Map()
		/** A second label that waits its turn (Confirm?) is in the layout and not on the screen. */
		const hiddenIn = (node, el) => {
			for (let each = node; each && each !== el; each = each.parentElement) if (unseen(each) || Number(getComputedStyle(each).opacity) === 0 || getComputedStyle(each).visibility === "hidden") return true
			return false
		}
		for (const el of doc.querySelectorAll("button, a, [role='button'], [role='combobox'], [role='tab'], select, input")) {
			if (!visible(el) || inArt(el)) continue
			const rect = el.getBoundingClientRect()
			const style = getComputedStyle(el)
			if (rect.height < 24 || rect.height > 80 || rect.width < rect.height * 1.6) continue
			// A squircle uses a longer CSS radius to draw the same visual corner.
			const scale = parseFloat(style.getPropertyValue("--sable-step-scale")) || 1
			if (parseFloat(style.borderTopLeftRadius) / scale < rect.height / 2 - 1 || parseFloat(style.borderBottomRightRadius) / scale < rect.height / 2 - 1) continue
			// Only an end a person can see: a fill, or an edge.
			if (rgba(style.backgroundColor)[3] < 0.06 && style.backgroundImage === "none" && !edged(style)) continue
			const parts = []
			if (/^(input|select)$/i.test(el.tagName)) {
				if (!/^(text|email|search|url|tel|password|number|select-one)$/.test(el.type)) continue
				parts.push({ text: true, left: rect.left + parseFloat(style.paddingLeft), right: rect.right - parseFloat(style.paddingRight) })
			} else {
				const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					if (node.nodeType === 1) {
						// An icon, a picture, an avatar or a badge fills the round end by itself.
						if (/^(svg|img|canvas|video)$/i.test(node.tagName) || (rgba(getComputedStyle(node).backgroundColor)[3] > 0.1 && node.getBoundingClientRect().width < rect.width * 0.8)) parts.push(node.getBoundingClientRect())
						continue
					}
					if (!node.nodeValue.trim() || hiddenIn(node.parentElement, el) || node.parentElement.closest("svg")) continue
					const range = doc.createRange()
					range.selectNodeContents(node)
					const box = range.getBoundingClientRect()
					// An emoji is a picture set as type.
					if (box.width > 1) parts.push({ text: !/^\s*[\p{Extended_Pictographic}\uFE0F\u200D]+\s*$/u.test(node.nodeValue), left: box.left, right: box.right, top: box.top, bottom: box.bottom, height: box.height })
				}
			}
			const shown = parts.filter((part) => part.right > part.left)
			if (!shown.some((part) => part.text)) continue
			const first = shown.reduce((a, b) => (b.left < a.left ? b : a))
			const last = shown.reduce((a, b) => (b.right > a.right ? b : a))
			const inset = Math.min(first.text ? first.left - rect.left : Infinity, last.text ? rect.right - last.right : Infinity)
			// Sable's own pills sit at 0.33 to 0.4 of their height. Small type needs less room than its box suggests.
			if (inset >= rect.height * 0.3 || inset >= parseFloat(style.fontSize) * 0.85) continue
			const key = `${Math.round(inset)} ${Math.round(rect.height)}`
			const label = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.tagName.toLowerCase()).replace(/\s+/g, " ").trim()
			if (!tight.has(key)) tight.set(key, { el, inset, height: rect.height, size: parseFloat(style.fontSize), labels: [] })
			if (!tight.get(key).labels.includes(label)) tight.get(key).labels.push(label)
		}
		const items = [...tight.values()].sort((a, b) => a.inset / a.height - b.inset / b.height)
		single("round-end-padding", items, (item) => `${quoted(item.labels[0])}${item.labels.length > 1 ? ` and ${item.labels.length - 1} more` : ""} starts ${Math.round(item.inset)}px from the round end of a ${Math.round(item.height)}px control`, items[0]?.el)
	}

	/* ── The subject's name, large, twice. ───────────────────────────────── */
	{
		const words = (text) => text.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim()
		const first = texts.filter((item) => onFirst(item.rect) && !unseen(item.el) && !item.el.closest(CHROME) && !item.el.closest("table, [role='table'], [role='grid'], [aria-roledescription='carousel']"))
		const largest = Math.max(0, ...first.map((item) => item.size))
		const lead = largest >= 40 ? first.filter((item) => item.size >= largest * 0.98 && words(item.text).length > 2 && !/^[\d\s]+$/.test(words(item.text))) : []
		const again = []
		for (const top of lead.slice(0, 2)) {
			// The whole name, when a brand and a model are set as two lines of one heading.
			const whole = top.el.closest("h1, h2, h3, [role='heading']") ?? top.el
			const names = [...new Set([words(top.text), words(whole.innerText || whole.textContent)])].filter(Boolean)
			for (const heading of doc.querySelectorAll("h1, h2, h3, h4, [role='heading']")) {
				if (heading.contains(top.el) || whole.contains(heading) || heading.closest(`a, button, ${CHROME}, [aria-hidden='true'], [inert], [data-sable-art]`) || unseen(heading) || !drawn(heading)) continue
				const at = heading.getBoundingClientRect()
				if (!onFirst(at) || parseFloat(getComputedStyle(heading).fontSize) < 16) continue
				const said = words(heading.innerText)
				if (!names.includes(said) || parseFloat(getComputedStyle(heading).fontSize) > top.size * 0.75) continue
				// One over the other is an animation or a shadow of the same word.
				if (Math.min(at.right, top.rect.right) - Math.max(at.left, top.rect.left) > 0 && Math.min(at.bottom, top.rect.bottom) - Math.max(at.top, top.rect.top) > 0) continue
				if (!again.some((item) => item.heading === heading)) again.push({ heading, top })
			}
		}
		single("repeated-name", again, ({ heading, top }) => `${quoted(heading.innerText.replace(/\s+/g, " ").trim())} is a ${Math.round(parseFloat(getComputedStyle(heading).fontSize))}px heading on a screen that already says it at ${Math.round(top.size)}px`, again[0]?.heading)
	}

	/* ── A screen that says it fits. ─────────────────────────────────────── */
	const fitted = [...doc.querySelectorAll("[data-sable-fits]")].some((el) => el.dataset.sableFits !== "false" && view.width >= (parseInt(el.dataset.sableFits, 10) || 0) && drawn(el))
	const fits = fitted || window[Symbol.for("sable.inspect.fits")] === true
	if (fits) {
		const tall = scroller.scrollHeight - view.height
		if (tall > 1 && !/hidden|clip/.test(getComputedStyle(doc.documentElement).overflowY)) add("fit-overflow", doc.body, `the page is ${scroller.scrollHeight}px tall in a ${view.height}px window`)
		const lost = []
		for (const el of new Set([...texts.map((item) => item.el), ...[...doc.querySelectorAll("button, input, select, textarea, a[href], [role='slider']")].filter(drawn)])) {
			if (el.closest("[aria-hidden='true'], [inert], [aria-roledescription='carousel'], svg") || unseen(el) || lost.some((item) => item.el.contains(el))) continue
			const rect = el.getBoundingClientRect()
			let by = Math.max(rect.bottom - view.height, -rect.top)
			let edge = "the window"
			for (let node = el.parentElement; node && node !== doc.documentElement; node = node.parentElement) {
				const style = getComputedStyle(node)
				if (/auto|scroll/.test(style.overflowY) || (style.webkitLineClamp && style.webkitLineClamp !== "none") || unseen(node)) {
					by = 0
					break
				}
				if (!/hidden|clip/.test(style.overflowY) || node === doc.body) continue
				const box = node.getBoundingClientRect()
				const cut = Math.max(rect.bottom - box.bottom, box.top - rect.top)
				if (cut > by) {
					by = cut
					edge = describe(node)
				}
			}
			// The page's own scroll is already reported once.
			if (by > 2 && !(tall > 1 && edge === "the window")) lost.push({ el, by, edge })
		}
		for (const { el, by, edge } of lost) add("fit-overflow", el, `${Math.round(by)}px of it is cut by ${edge}`)
		const regions = [...doc.querySelectorAll("body *")].filter((el) => !/^textarea$/i.test(el.tagName) && /auto|scroll/.test(getComputedStyle(el).overflowY) && el.clientHeight > 40 && el.scrollHeight > el.clientHeight + 1 && drawn(el) && !el.closest("[inert], [aria-hidden='true']"))
		single("fit-scroll-region", regions, (el) => `${el.getAttribute("aria-label") ? quoted(el.getAttribute("aria-label")) : describe(el)} shows ${el.clientHeight} of ${el.scrollHeight}px`, regions[0])
	}

	/* no-lead. A list, a table or an editor leads by being the screen, with its
	 * name set at interface size, so those are left alone. */
	{
		const area = main.getBoundingClientRect()
		const visibleArea = Math.max(1, (Math.min(area.right, view.width) - Math.max(area.left, 0)) * (Math.min(area.bottom, view.height) - Math.max(area.top, 0)))
		const clipped = (el) => {
			const rect = el.getBoundingClientRect()
			return Math.max(0, Math.min(rect.right, view.width) - Math.max(rect.left, 0)) * Math.max(0, Math.min(rect.bottom, view.height) - Math.max(rect.top, 0))
		}
		const object = [...main.querySelectorAll("[data-sable-art], table, [role='grid'], [role='table'], [role='tree'], [role='log'], canvas, img, video, iframe, textarea, pre, figure, [contenteditable='true']")].some((el) => drawn(el) && clipped(el) / visibleArea > 0.4)
		const first = texts.filter((item) => item.text.length > 1 && !inArt(item.el) && onFirst(item.rect) && !item.el.closest(CHROME) && !item.el.closest("[aria-hidden='true'] [aria-hidden='true']"))
		const sizes = [...new Set(first.map((item) => round(item.size, 0.5)))].sort((a, b) => b - a)
		if (!object && sizes.length > 1 && sizes[0] >= 18) {
			const top = first.filter((item) => round(item.size, 0.5) === sizes[0])
			const second = first.filter((item) => round(item.size, 0.5) === sizes[1])
			// One figure split into spans is one thing, not several.
			const apart = top.filter((item, i) => !top.slice(0, i).some((other) => other.el.parentElement === item.el.parentElement))
			const quote = (item) => `"${item.text.slice(0, 32)}"`
			composition.lead = { largest: sizes[0], next: sizes[1], shared: apart.length }
			if (apart.length >= 3) note("no-lead", apart[0].el, `${apart.length} things share the largest size, ${sizes[0]}px: ${apart.slice(0, 3).map(quote).join(", ")}`)
			else if (sizes[0] / sizes[1] < 1.25) note("no-lead", top[0].el, `the largest text is ${sizes[0]}px (${quote(top[0])}) and the next is ${sizes[1]}px (${quote(second[0])})`)
		}
	}

	/* Boxes: a region with its own edge or fill. */
	const mainRect = main.getBoundingClientRect()
	const boxes = new Map()
	for (const el of main.querySelectorAll("*")) {
		if (/^(input|select|textarea|svg|path|img|video|canvas|picture|iframe|pre|code|kbd|table|thead|tbody|tr|td|th|hr)$/i.test(el.tagName) || el.closest(`svg, pre, ${CHROME}`)) continue
		const rect = el.getBoundingClientRect()
		if (rect.width < 120 || rect.height < 56 || !visible(el)) continue
		// The shell's own frame around the whole page is not a card.
		if (rect.width * rect.height > mainRect.width * Math.max(mainRect.height, main.scrollHeight) * 0.85) continue
		const style = getComputedStyle(el)
		if (style.position === "fixed" || style.position === "sticky") continue
		const edge = edged(style)
		const fill = rgba(style.backgroundColor)
		const behind = fillAt(el.parentElement ?? doc.body)
		const tint = fill[3] > 0.5 && !behind.media && parseFloat(style.borderTopLeftRadius) > 0 && contrast(fill, behind.color) >= 1.03
		if (edge || tint) boxes.set(el, { rect, edge })
	}
	const boxAbove = (el) => {
		for (let node = el.parentElement; node && node !== main; node = node.parentElement) if (boxes.has(node)) return node
		return null
	}

	/* metric-card-row: three or more matching cards in a row, each a figure and a label. */
	const FIGURE = /^[+\-\u2212\u2013~<>]?\s?[$€£¥₹]?\s?\d[\d,.\s]*\s?(?:%|[a-zA-Z]{1,3}|[$€£¥₹])?(?:\s?\/\s?\d[\d,.]*)?$/
	const metric = (el) => {
		const own = texts.filter((item) => el.contains(item.el))
		if (own.length < 2 || own.length > 9 || own.reduce((n, item) => n + item.text.length, 0) > 140) return false
		const biggest = Math.max(...own.map((item) => item.size))
		const rest = own.filter((item) => item.size < biggest)
		if (!rest.length || biggest / Math.max(...rest.map((item) => item.size)) < 1.2) return false
		return FIGURE.test(own.filter((item) => item.size === biggest).map((item) => item.text).join(""))
	}
	const cardIn = (child) => {
		if (boxes.has(child)) return child
		const inner = [...boxes.keys()].filter((box) => child.contains(box) && !child.contains(boxAbove(box)))
		return inner.length === 1 && Math.abs(boxes.get(inner[0]).rect.width - child.getBoundingClientRect().width) < 4 ? inner[0] : null
	}
	let metricRow = null
	for (const parent of new Set([...boxes.keys()].flatMap((el) => [el.parentElement, el.parentElement?.parentElement]))) {
		if (!parent || metricRow || parent.children.length < 3) continue
		const cards = [...parent.children].map(cardIn).filter(Boolean)
		for (const card of cards) {
			const at = boxes.get(card).rect
			const row = cards.filter((other) => {
				const rect = boxes.get(other).rect
				return Math.abs(rect.top - at.top) < 4 && Math.abs(rect.width - at.width) < at.width * 0.05 && Math.abs(rect.height - at.height) < at.height * 0.1
			})
			if (row.length >= 3 && at.height < 260 && row.every(metric)) {
				metricRow = { parent, row }
				break
			}
		}
	}
	if (metricRow) {
		const labels = metricRow.row.map((el) => texts.find((item) => el.contains(item.el) && !FIGURE.test(item.text))?.text ?? "").filter(Boolean)
		note("metric-card-row", metricRow.parent, `${metricRow.row.length} cards of the same size in one row, each a label and a number: ${labels.slice(0, 4).join(", ")}`)
	}

	/* boxed-everything. Both the area and the text have to be mostly inside boxes,
	 * so a page of open text with a few cards stays quiet. A box holding a picture
	 * is an object (a product, a photo), not a frame around a group. */
	{
		const pictured = (el, rect) => [...el.querySelectorAll("img, video, picture, canvas")].some((node) => {
			const at = node.getBoundingClientRect()
			return at.width * at.height > rect.width * rect.height * 0.25
		})
		const top = [...boxes].filter(([el]) => !boxAbove(el))
		// The columns of a board are the object itself: tall, equal, side by side, holding cards.
		const columns = top.filter(([el, box]) => box.rect.height > view.height * 0.5 && top.filter(([other, at]) => other.parentElement === el.parentElement && Math.abs(at.rect.top - box.rect.top) < 4 && Math.abs(at.rect.width - box.rect.width) < 4).length >= 3)
		const board = columns.length >= 3 && columns.filter(([el]) => [...boxes.keys()].filter((inner) => boxAbove(inner) === el).length >= 2).length >= 2
		const outer = top.filter((entry) => !(board && columns.includes(entry)) && !pictured(entry[0], entry[1].rect))
		const content = texts.filter((item) => inMain(item.el))
		if (content.length > 5) {
			const all = [...content.map((item) => item.rect), ...outer.map(([, box]) => box.rect)]
			const span = (Math.max(...all.map((r) => r.right)) - Math.min(...all.map((r) => r.left))) * (Math.max(...all.map((r) => r.bottom)) - Math.min(...all.map((r) => r.top)))
			const area = outer.reduce((sum, [, box]) => sum + box.rect.width * box.rect.height, 0) / Math.max(1, span)
			const inside = content.filter((item) => outer.some(([el]) => el.contains(item.el))).length / content.length
			// Borders only: cards on a tinted board column are how a board reads.
			const nested = [...boxes].filter(([el, box]) => {
				if (!box.edge || /^(button|a|label)$/i.test(el.tagName) || el.closest("[role='radiogroup'], [role='group'], form")) return false
				const above = boxAbove(el)
				return above && boxes.get(above).edge && texts.filter((item) => el.contains(item.el)).length >= 3
			})
			composition.boxes = { count: outer.length, areaShare: Math.round(area * 100) / 100, textShare: Math.round(inside * 100) / 100, nested: nested.length }
			if (outer.length >= 4 && area > 0.7 && inside > 0.75) note("boxed-everything", outer[0][0], `${outer.length} boxes cover ${Math.round(Math.min(area, 1) * 100)}% of the content and hold ${Math.round(inside * 100)}% of its text`)
			else if (nested.length >= 2) note("boxed-everything", nested[0][0], `${nested.length} bordered boxes sit inside another bordered box, the first in ${describe(boxAbove(nested[0][0]))}`)
		}
	}

	/* uniform-sections: on a long page, how each section places its heading against
	 * the rest. Beside it (either side: a zigzag is one idea mirrored), or above it
	 * over so many columns. A section with no heading, such as a quote, breaks the run. */
	if (scroller.scrollHeight > view.height * 2.5 && view.width >= 900) {
		const blocksOf = (el) => [...el.children].filter((child) => {
			const rect = child.getBoundingClientRect()
			return rect.height >= 140 && rect.width >= view.width * 0.5 && !/^(nav|footer|header|aside)$/i.test(child.tagName) && drawn(child)
		})
		let holder = main
		for (let depth = 0; depth < 6 && blocksOf(holder).length === 1; depth++) holder = blocksOf(holder)[0]
		const shape = (section) => {
			const outer = section.getBoundingClientRect()
			const heading = [...section.querySelectorAll("h1, h2, h3, [role='heading']")].filter(drawn).sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0]
			// Code and tables mean reference pages, which repeat one layout on purpose.
			if (!heading || heading.tagName === "H1" || section.querySelector("pre, table")) return null
			const range = doc.createRange()
			range.selectNodeContents(heading)
			const at = range.getBoundingClientRect()
			const others = texts.filter((item) => section.contains(item.el) && !heading.contains(item.el))
			if (others.length < 2) return null
			// Level with the heading and clear of it to one side, and a real column rather than one link.
			const side = others.filter((item) => item.rect.left >= at.right + 8 || item.rect.right <= at.left - 8)
			const starts = side.filter((item) => item.rect.top < at.bottom + 24)
			if (starts.length) {
				const wide = Math.max(...side.map((item) => item.rect.right)) - Math.min(...side.map((item) => item.rect.left))
				const tall = Math.max(...side.map((item) => item.rect.bottom)) - Math.min(...side.map((item) => item.rect.top))
				if (wide > outer.width * 0.25 && tall > 100) return "the heading on one side and the content on the other"
			}
			const below = others.filter((item) => item.rect.top >= at.bottom - 4).map((item) => item.rect.left).sort((a, b) => a - b)
			const columns = below.filter((left, i) => i === 0 || left - below[i - 1] > outer.width * 0.12).length
			if (columns < 2) return null
			const centred = Math.abs((at.left + at.right) / 2 - (outer.left + outer.right) / 2) < 24
			return `a ${centred ? "centered " : ""}heading over ${columns} columns`
		}
		const shapes = blocksOf(holder).map((el) => ({ el, shape: shape(el) }))
		composition.sections = shapes.map((item) => item.shape ?? "other")
		let best = []
		let run = []
		for (const item of shapes) {
			run = item.shape && run[0]?.shape === item.shape ? [...run, item] : item.shape ? [item] : []
			if (run.length > best.length) best = run
		}
		if (best.length >= 3) note("uniform-sections", best[0].el, `${best.length} sections in a row put ${best[0].shape}`)
	}

	/* filled-actions. The same action offered twice (a header and a hero) is one action. */
	if (hasPrimary) {
		const filled = [...doc.querySelectorAll("button, [role='button'], a")].filter((el) => {
			if (!visible(el) || el.disabled || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("aria-pressed") || el.hasAttribute("aria-checked") || el.closest("[role='dialog'], [role='tablist'], [role='radiogroup'], [role='grid'], nav ul, nav ol")) return false
			const rect = el.getBoundingClientRect()
			if (!onFirst(rect) || rect.height < 24 || rect.height > 72 || rect.width < rect.height * 1.25 || (el.innerText ?? "").trim().length < 2) return false
			const fill = rgba(getComputedStyle(el).backgroundColor)
			return fill[3] > 0.9 && Math.abs(fill[0] - primary[0]) + Math.abs(fill[1] - primary[1]) + Math.abs(fill[2] - primary[2]) <= 9
		})
		const labels = [...new Set(filled.map((el) => el.innerText.replace(/\s+/g, " ").trim()))]
		composition.filledActions = filled.length
		if (labels.length >= 2) note("filled-actions", filled[0], `${plural(labels.length, "different action")} filled in the primary color: ${labels.slice(0, 4).map((label) => `"${label.slice(0, 24)}"`).join(", ")}`)
		else if (filled.length >= 4) note("filled-actions", filled[0], `"${labels[0].slice(0, 24)}" is filled ${filled.length} times`)
	}

	/* mono-figures: amounts people read, not codes, times or ids. */
	{
		const AMOUNT = /^[+\-\u2212\u2013]?\s?(?:[$€£¥₹]\s?\d[\d,.]*\s?[kKmMbB]?|\d[\d,.]*\s?(?:%|[$€£¥₹]))$|^[+\-\u2212\u2013]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/
		// A bare count only reads as a figure when it is set large; small, it may be an id or a line number.
		const mono = texts.filter((item) => (AMOUNT.test(item.text) || (item.size >= 20 && /^\d+\s?[a-z]{0,3}$/i.test(item.text))) && /^["']?[^,]*(?:mono|courier|consolas|menlo|monaco)/i.test(item.family) && !item.el.closest("pre, code, kbd, samp, input, textarea, [contenteditable='true']") && !inArt(item.el))
		composition.monoFigures = mono.length
		if (mono.length >= 2) note("mono-figures", mono[0].el, `${mono.length} amounts in ${mono[0].family.split(",")[0].replace(/["']/g, "")}: ${mono.slice(0, 3).map((item) => item.text).join(", ")}`)
	}

	/* ── App materials and artwork. ──────────────────────────────────────── */
	const surfaces = []
	{
		/* Which elements an --app-* token paints: only the stylesheet knows, since a
		 * computed background is already resolved. */
		const painters = []
		const collect = (rules, parent) => {
			for (const rule of rules) {
				const own = rule.selectorText
				const selector = own && parent ? (own.includes("&") ? own.replaceAll("&", `:is(${parent})`) : `:is(${parent}) ${own}`) : (own ?? parent)
				if (rule.style && selector && /(?:^|[;\s])background(?:-image|-color)?\s*:[^;]*var\(\s*--app-/.test(rule.style.cssText)) painters.push(selector)
				if (rule.cssRules) collect(rule.cssRules, selector)
			}
		}
		for (const sheet of doc.styleSheets) {
			try {
				collect(sheet.cssRules)
			} catch {
				/* Another origin's stylesheet cannot be read, and is not the app's. */
			}
		}
		const isMaterial = (el) => painters.some((selector) => {
			try {
				return el.matches(selector)
			} catch {
				return false
			}
		})
		const mix = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]))
		/** Split computed background-image into layers, and each gradient into its colours. */
		const layersOf = (value) => {
			const layers = []
			let depth = 0
			let from = 0
			let quote = null
			for (let i = 0; i <= value.length; i++) {
				const c = value[i]
				if (quote) {
					if (c === "\\") i++
					else if (c === quote) quote = null
				} else if (c === '"' || c === "'") quote = c
				else if (c === "(") depth++
				else if (c === ")") depth--
				else if (c === undefined || (c === "," && depth === 0)) {
					layers.push(value.slice(from, i).trim())
					from = i + 1
				}
			}
			return layers.filter((layer) => layer && layer !== "none")
		}
		const stopsOf = (layer) => (layer.match(/(?:rgba?|hsla?|oklch|oklab|color|lab|lch)\([^()]*\)|\btransparent\b/g) ?? []).map(rgba)
		/** Every colour the ground under `el` can be, at its extremes. Null when a photo or an unknown sits in it. */
		const groundsOf = (el) => {
			const above = []
			let material = false
			let base = null
			for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
				if (/^(img|video|canvas|picture|iframe)$/i.test(node.tagName)) return null
				const style = getComputedStyle(node)
				const color = rgba(style.backgroundColor)
				const layers = layersOf(style.backgroundImage)
				if (layers.length || color[3] > 0.01) material ||= isMaterial(node)
				for (const layer of layers) {
					// A texture written into the stylesheet is grain over the ground; a fetched image could be anything.
					if (/^url\(/.test(layer)) {
						if (!/^url\(["']?data:/.test(layer)) return null
						continue
					}
					const stops = stopsOf(layer)
					if (stops.length) above.push(stops)
				}
				if (color[3] > 0.99) {
					base = color
					break
				}
				if (color[3] > 0.01) above.push([color])
			}
			let grounds = [base ?? pageColor()]
			for (const stops of above.reverse()) {
				const next = grounds.flatMap((ground) => stops.map((stop) => mix(stop, ground))).sort((a, b) => luminance(a) - luminance(b))
				// The lightest and darkest decide the lowest contrast against either kind of ink, and the middle keeps a mid ink honest.
				grounds = next.length > 3 ? [next[0], next[Math.floor(next.length / 2)], next[next.length - 1]] : next
			}
			return { grounds, material }
		}
		if (painters.length || artRoots.length) {
			for (const item of texts) {
				// Hidden lettering is part of the drawing.
				if (!/[\p{L}\d]/u.test(item.text) || item.el.closest("[aria-hidden='true'], :disabled, [aria-disabled='true']")) continue
				const ground = groundsOf(item.el)
				if (!ground || !(ground.material || inArt(item.el))) continue
				const ink = rgba(item.color)
				const ratio = Math.min(...ground.grounds.map((color) => contrast(mix(ink, color), color)))
				const floor = item.size >= 24 || (item.size >= 18.66 && item.weight >= 700) ? 3 : 4.5
				surfaces.push(ratio)
				if (ratio < floor) add("material-contrast", item.el, `as low as ${Math.round(ratio * 100) / 100}:1; ${floor}:1 is the floor at ${Math.round(item.size)}px`)
			}
		}
		for (const root of doc.querySelectorAll("[data-sable-art]")) for (const el of [root, ...root.querySelectorAll("*")]) {
			if (!el.matches("a[href], button, input, select, textarea, summary, [tabindex]") || el.disabled || el.type === "hidden" || el.closest("[inert], [hidden]")) continue
			// A slider's own input is clipped away inside its thumb, which is what a finger meets.
			const rect = (unseen(el) && el.parentElement ? el.parentElement : el).getBoundingClientRect()
			if (rect.width < 1 && rect.height < 1) continue
			if (el.parentElement?.closest("[data-sable-art]") !== root && el !== root) continue
			if (rect.width < 23.5 || rect.height < 23.5) add("art-target", el, `${Math.round(rect.width)} by ${Math.round(rect.height)}px`)
		}
	}

	/* flat-ink: rows of three or more texts, all one colour and weight. */
	for (const list of main.querySelectorAll("table, ul, ol, [role='table'], [role='grid'], [role='list']")) {
		if (list.closest(CHROME) || list.closest("header") || !drawn(list)) continue
		const rows = list.tagName === "TABLE" ? [...list.querySelectorAll("tbody tr")] : /^(UL|OL)$/.test(list.tagName) ? [...list.children] : [...list.querySelectorAll("[role='row'], [role='listitem']")]
		const cells = rows.map((row) => texts.filter((item) => row.contains(item.el) && item.text.length > 1)).filter((items) => items.length >= 3)
		if (cells.length < 4) continue
		const inks = new Set(cells.flat().map((item) => `${rgba(item.color).join()} ${item.weight}`))
		if (inks.size === 1) note("flat-ink", list, `${cells.length} rows, every cell in the same color and weight`)
	}

	/* ── Finish. Collect plain numbers here; measureFinish decides. ───────── */
	{
		const CONTROL = "button, input, select, textarea, summary, label, [role='button'], [role='tab'], [role='option'], [role='switch'], [role='checkbox'], [role='radio'], [role='combobox'], [role^='menuitem']"
		const CODE = "pre, code, kbd, samp, [contenteditable='true']"
		const styles = new Map()
		const styleOf = (el) => {
			if (!styles.has(el)) styles.set(el, getComputedStyle(el))
			return styles.get(el)
		}
		const painted = (el) => {
			const style = styleOf(el)
			return rgba(style.backgroundColor)[3] > 0.04 || style.backgroundImage !== "none" || edged(style)
		}
		/** Text is laid out by its nearest box that is not inline. A word wrapped for animation is still inline. */
		const holderOf = (el) => {
			let node = el
			while (node.parentElement && node !== doc.body) {
				const display = styleOf(node).display
				const loose = display === "inline" || display === "contents" || ((display === "inline-block" || display === "inline-flex") && !painted(node) && !node.matches(CONTROL) && node.tagName !== "A" && [...node.parentElement.childNodes].some((other) => other !== node && (other.textContent ?? "").trim() && (other.nodeType === 3 || (other.nodeType === 1 && styleOf(other).display.startsWith("inline")))))
				if (!loose) break
				node = node.parentElement
			}
			return node
		}
		const clippedAway = (el, rect) => {
			for (let node = el; node && node !== doc.body; node = node.parentElement) {
				const style = styleOf(node)
				if (!/hidden|clip/.test(`${style.overflowX} ${style.overflowY}`)) continue
				const at = node.getBoundingClientRect()
				if (rect.bottom <= at.top + 1 || rect.top >= at.bottom - 1 || rect.right <= at.left + 1 || rect.left >= at.right - 1) return true
			}
			return false
		}
		const held = new Map()
		const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const el = node.parentElement
			if (!node.nodeValue.trim() || !el || /^(script|style|noscript|option|title)$/i.test(el.tagName) || el.closest("svg, [inert], [hidden], [aria-hidden='true']")) continue
			if (!drawn(el)) continue
			const holder = holderOf(el)
			if (!held.has(holder)) held.set(holder, [])
			held.get(holder).push(node)
		}
		const blocks = []
		for (const [el, nodes] of held) {
			const lines = []
			const runs = []
			for (const node of nodes) {
				const style = styleOf(node.parentElement)
				const range = doc.createRange()
				range.selectNodeContents(node)
				const rects = [...range.getClientRects()].filter((rect) => rect.width > 0.5 && rect.right > 0 && !clippedAway(node.parentElement, rect))
				if (!rects.length) continue
				const text = node.nodeValue.replace(/\s+/g, " ")
				runs.push({ el: node.parentElement, text: text.trim(), chars: text.trim().length, size: round(parseFloat(style.fontSize), 0.5), weight: Number(style.fontWeight) || 400, color: rgba(style.color).join(), style, rect: rects[0] })
				// Words by line, so each line knows its own text and its trailing words.
				for (const rect of rects) {
					const line = lines.find((other) => Math.min(other.bottom, rect.bottom) - Math.max(other.top, rect.top) > Math.min(other.bottom - other.top, rect.bottom - rect.top) / 2)
					if (!line) lines.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, start: node, text: "" })
					else {
						if (rect.left < line.left) line.start = node
						Object.assign(line, { left: Math.min(line.left, rect.left), right: Math.max(line.right, rect.right), top: Math.min(line.top, rect.top), bottom: Math.max(line.bottom, rect.bottom) })
					}
				}
			}
			if (!runs.length) continue
			lines.sort((a, b) => a.top - b.top)
			if (lines.length === 1) lines[0].text = runs.map((run) => run.text).join(" ")
			else if (lines.length < 40) {
				for (const node of nodes) for (const match of node.nodeValue.matchAll(/\S+/g)) {
					const range = doc.createRange()
					range.setStart(node, match.index)
					range.setEnd(node, match.index + match[0].length)
					const rect = range.getClientRects()[0]
					if (!rect) continue
					const middle = (rect.top + rect.bottom) / 2
					const line = lines.find((other) => middle >= other.top && middle <= other.bottom)
					if (line) line.text += `${line.text ? " " : ""}${match[0]}`
				}
			}
			const main = [...runs].sort((a, b) => b.chars - a.chars)[0]
			const first = runs[0]
			let baseline = lines[0].bottom
			if (ctx) {
				ctx.font = `${first.style.fontStyle} ${first.style.fontWeight} ${first.style.fontSize} ${first.style.fontFamily}`
				const metrics = ctx.measureText("x")
				baseline = first.rect.top + (first.rect.height - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2 + metrics.fontBoundingBoxAscent
			}
			// A small filled box around the text is a badge, an avatar or a button.
			let chip = false
			for (let node = el; node && node !== doc.body; node = node.parentElement) {
				const rect = node.getBoundingClientRect()
				if (rect.height > 44) break
				if (rect.width < 400 && painted(node)) chip = true
			}
			const link = el.closest("a")
			const control = Boolean(el.closest(CONTROL)) || (link !== null && (painted(link) || (parseFloat(styleOf(link).paddingLeft) > 0 && link.getBoundingClientRect().height <= 64)))
			const style = styleOf(el)
			const rect = el.getBoundingClientRect()
			blocks.push({ el, runs, lines, baseline, chip, control, chrome: Boolean(el.closest(CHROME)), code: Boolean(el.closest(CODE)), align: style.textAlign, text: main ? runs.map((run) => run.text).join(" ") : "", size: main.size, weight: main.weight, first, left: Math.min(...lines.map((line) => line.left)), right: Math.max(...lines.map((line) => line.right)), top: lines[0].top, bottom: lines[lines.length - 1].bottom, boxTop: rect.top + parseFloat(style.paddingTop) })
		}
		const plain = blocks.filter((block) => !block.control && !block.chip && !block.code)
		// Some pages keep whole sections outside <main>, so this reads everything but the page's own bars.
		const bar = (el) => {
			const header = el.closest("header")
			return header !== null && !main.contains(header) && (header.querySelector("nav") !== null || header.getBoundingClientRect().height < 100)
		}
		const body = plain.filter((block) => !block.chrome && !bar(block.el) && !inArt(block.el))
		const panels = new Map()
		const isPanel = (el) => {
			if (!panels.has(el)) {
				const rect = el.getBoundingClientRect()
				const style = styleOf(el)
				const fill = rgba(style.backgroundColor)
				const behind = fill[3] > 0.5 && el.parentElement ? fillAt(el.parentElement) : null
				panels.set(el, rect.width >= 120 && rect.height >= 56 && rect.width < view.width * 0.95 && style.display !== "inline" && (edged(style) || (behind !== null && !behind.media && contrast(fill, behind.color) >= 1.03)))
			}
			return panels.get(el)
		}
		const nearestBox = (el) => {
			for (let node = el; node && node !== doc.body; node = node.parentElement) if (isPanel(node)) return node
			return null
		}

		// Every container's children, each reduced to the text a reader meets first in it.
		const within = new Map()
		for (const block of body) for (let node = block.el; node && node !== doc.body; node = node.parentElement) {
			if (!within.has(node)) within.set(node, [])
			within.get(node).push(block)
		}
		const rows = []
		for (const [el, inside] of within) {
			if (inside.length < 2) continue
			// Centred on purpose; mixed sizes on one such line are shared-baseline's to raise.
			if (/center/.test(styleOf(el).alignItems)) continue
			const cells = [...el.children].filter((child) => within.has(child) && !(child.tagName === "TD" && styleOf(child).verticalAlign === "middle")).map((child) => {
				const own = within.get(child)
				const top = Math.min(...own.map((block) => block.top))
				const first = own.filter((block) => block.top < top + 4).sort((a, b) => a.left - b.left)[0]
				// A date tile or an avatar places its letters by its own shape.
				for (let node = first.el; node && node !== el; node = node.parentElement) if (painted(node) && node.getBoundingClientRect().width < 120) return null
				const box = nearestBox(first.el)
				return { left: Math.min(...own.map((block) => block.left)), right: Math.max(...own.map((block) => block.right)), top, bottom: Math.max(...own.map((block) => block.bottom)), boxed: box !== null && !box.contains(el), level: Number(first.el.closest("h1, h2, h3, h4")?.tagName[1] ?? 0), size: first.first.size, weight: first.first.weight, baseline: first.baseline, text: first.text }
			}).filter(Boolean)
			if (cells.length > 1) rows.push(cells)
		}

		// What follows a heading: the next text, control, picture or framed box that starts below it, in its own column.
		const edgesOf = (el) => {
			const { left, right, top } = el.getBoundingClientRect()
			return { left, right, top }
		}
		const follow = [
			...blocks.filter((block) => !block.control && !block.chip).map((block) => ({ el: block.el, left: block.left, right: block.right, top: block.boxTop })),
			...[...doc.querySelectorAll("button, input, select, textarea, a, img, video, canvas, svg, iframe")].filter((el) => drawn(el) && (!/^a$/i.test(el.tagName) || painted(el))).map((el) => ({ el, ...edgesOf(el) })),
			...[...within.keys()].filter(isPanel).map((el) => ({ el, ...edgesOf(el) })),
		]
		const headings = []
		for (const block of body) {
			const heading = block.el.closest("h1, h2, h3, h4")
			if (!heading || heading.closest("[aria-hidden='true']") || headings.some((item) => item.el === heading)) continue
			const at = heading.getBoundingClientRect()
			const next = follow.filter((item) => !heading.contains(item.el) && !item.el.contains(heading) && heading.compareDocumentPosition(item.el) & 4 && item.top >= at.bottom - 2 && item.left < at.right && item.right > at.left).sort((a, b) => a.top - b.top)[0]
			// Another heading next means this one titles a group, not content.
			if (!next || next.el.closest("h1, h2, h3, h4")) continue
			const gap = next.top - at.bottom
			if (gap <= 200) headings.push({ el: heading, level: Number(heading.tagName[1]), text: block.text, gap })
		}

		const boxIds = [...within.keys()].filter(isPanel)
		const starts = []
		for (const block of body) {
			if (/center|right|end/.test(block.align) || block.el.closest("table, [role='table'], [role='grid']")) continue
			if (/center|end/.test(styleOf(block.el).justifyContent) && /flex|grid/.test(styleOf(block.el).display)) continue
			for (const line of block.lines) {
				if (line.start.parentElement.closest(CODE)) continue
				// After an icon, a bullet or another text in the same row, the start is set by its neighbour.
				const led = blocks.some((other) => other !== block && other.right <= line.left + 0.5 && line.left - other.right < 48 && Math.min(other.bottom, line.bottom) - Math.max(other.top, line.top) > 4)
				if (!led) starts.push({ block, line })
			}
		}
		const marks = [...doc.querySelectorAll("svg, img, canvas, [aria-hidden='true'], input")].filter(drawn).map((el) => el.getBoundingClientRect()).filter((rect) => rect.width <= 64)
		const lines = starts.filter(({ line }) => !marks.some((rect) => rect.right <= line.left + 0.5 && line.left - rect.right < 48 && Math.min(rect.bottom, line.bottom) - Math.max(rect.top, line.top) > 4)).map(({ block, line }) => ({ left: line.left, box: boxIds.indexOf(nearestBox(block.el)), text: line.text || block.text, size: parseFloat(styleOf(line.start.parentElement).fontSize) }))

		const counted = blocks.filter((block) => !block.code)
		const nameOf = (el) => {
			const node = el.closest("a, button, label, th, dt, dd, h1, h2, h3, h4, h5, h6, p, li, td") ?? el
			return node.closest("nav") ? "nav link" : node.tagName.toLowerCase()
		}
		const runs = counted.flatMap((block) => block.runs.map((run) => ({ size: run.size, weight: run.weight, color: run.color, chars: run.chars, text: run.text, name: nameOf(run.el), compact: run.el.closest("[data-density]")?.getAttribute("data-density") === "compact", nav: Boolean(run.el.closest("nav, [role='navigation']") && run.el.closest("a") && !run.el.closest("footer") && !painted(run.el.closest("a"))) })))
		const titles = body.filter((block) => block.el.closest("h1, h2, h3, [role='heading']")).map((block) => ({ text: block.text, size: block.size, weight: block.weight }))

		const peers = []
		const peerOf = new Map()
		for (const block of body) {
			const heading = block.el.closest("h2, h3, h4, h5, h6, [role='heading'][aria-level]")
			if (!heading) continue
			// A heading in several pieces is one heading, at the size of its longest piece.
			const known = peerOf.get(heading)
			if (known && known.text.length >= block.text.length) continue
			const peer = known ?? { level: Number(heading.getAttribute("aria-level") ?? heading.tagName[1]) }
			Object.assign(peer, { size: block.size, text: block.text })
			if (!known) peers.push(peer)
			peerOf.set(heading, peer)
		}

		/** The first family in the stack this browser has: a missing one measures the same as the fallback behind it. */
		const resolved = new Map()
		const faceOf = (style) => {
			const key = `${style.fontStyle} ${style.fontWeight} ${style.fontFamily}`
			if (resolved.has(key)) return resolved.get(key)
			const wide = (family, text) => {
				ctx.font = `${style.fontStyle} ${style.fontWeight} 100px ${family}`
				return ctx.measureText(text).width
			}
			const sample = "Hamburgefonstiv 0123 mwil"
			const stack = style.fontFamily.match(/"[^"]*"|'[^']*'|[^,]+/g).map((name) => name.trim()).filter(Boolean)
			const generic = /^(serif|sans-serif|monospace|system-ui|cursive|fantasy|math)$/
			const found = stack.find((name) => generic.test(name) || ["monospace", "serif"].some((fallback) => wide(`${name}, ${fallback}`, sample) !== wide(fallback, sample))) ?? stack[0]
			const name = found.replace(/["']/g, "")
			const skip = /icon|symbol|glyph|awesome|emoji/i.test(name) || Math.abs(wide(found, "iiii") - wide(found, "MMMM")) < 0.5
			resolved.set(key, skip ? null : name.replace(/\s+(?:variable|vf)$/i, ""))
			return resolved.get(key)
		}
		// A lone quotation mark or arrow is a drawing, whatever font it comes from.
		const faces = !ctx ? [] : body.flatMap((block) => block.runs).filter((run) => run.size >= FINISH.faceSize && /[\p{L}\d]/u.test(run.text)).map((run) => ({ size: run.size, family: faceOf(run.style), text: run.text })).filter((run) => run.family)
		const sized = counted.filter((block) => !block.control).map((block) => ({ text: block.text, sizes: block.runs.map((run) => run.size) }))

		const FIGURES = /^[+\-\u2212\u2013~<>]?\s?[$€£¥₹]?\s?\d[\d,.:\s]*\s?(?:%|[a-zA-Z]{1,3}|[$€£¥₹])?$/
		const digits = new Map()
		const raggedDigits = (style) => {
			const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
			if (!digits.has(font)) {
				ctx.font = font
				const widths = [..."0123456789"].map((digit) => ctx.measureText(digit.repeat(10)).width / 10)
				digits.set(font, Math.max(...widths) - Math.min(...widths) > 0.1)
			}
			return digits.get(font)
		}
		const figures = !ctx ? [] : blocks.filter((block) => !block.code && !block.control && !block.chip && block.lines.length === 1).flatMap((block) => (FIGURES.test(block.runs.map((run) => run.text).join("")) ? [{ block, run: block.first, text: block.runs.map((run) => run.text).join("") }] : [])).map(({ block, run, text }) => ({
			text,
			left: block.left,
			right: block.right,
			top: block.top,
			bottom: block.bottom,
			size: run.size,
			tabular: run.style.fontVariantNumeric.includes("tabular-nums") || /["']tnum["'](?!\s*(?:0|off))/.test(run.style.fontFeatureSettings),
			mono: /^["']?[^,]*(?:mono|courier|consolas|menlo|monaco)/i.test(run.style.fontFamily),
			ragged: raggedDigits(run.style),
		}))

		const lists = []
		for (const [el, inside] of within) {
			if (inside.length < 3 || el.closest(CODE) || /^(tr|p)$/i.test(el.tagName)) continue
			const children = [...el.children].filter((child) => within.has(child))
			if (children.length < 3) continue
			const at = children.map((child) => child.getBoundingClientRect())
			if (at.some((rect, i) => rect.height > 120 || Math.abs(rect.left - at[0].left) > 2 || Math.abs(rect.width - at[0].width) > 2 || (i > 0 && rect.top < at[i - 1].bottom - 2))) continue
			lists.push({
				name: inside[0].text,
				left: at[0].left,
				right: at[0].right,
				top: at[0].top,
				bottom: at[at.length - 1].bottom,
				rows: children.map((child, i) => {
					const own = within.get(child)
					const left = Math.min(...own.map((block) => block.left))
					const stack = own.filter((block) => block.left - left < 2).sort((a, b) => a.top - b.top)
					// Cards already have an edge between them, so the lines inside need no help.
					const two = stack.length === 2 && stack.every((block) => block.lines.length === 1) && !isPanel(child)
					return { top: at[i].top, ...(two ? { first: stack[0].baseline, second: stack[1].baseline } : {}) }
				}),
			})
		}

		// A name on two lines beside a one-line number, in a list where the other rows keep to one.
		// A table's cells hold data, which wraps when it is long; its row headings are labels.
		const wrappedLabels = []
		const figure = (block) => block.lines.length === 1 && /\d/.test(block.text) && FIGURES.test(block.text.replace(/\s+/g, " "))
		for (const block of plain) {
			if (block.lines.length < 2 || block.chrome || block.text.length > 32 || block.text.split(" ").length > 4 || block.size > 22 || figure(block) || block.el.closest("h1, h2, h3, a, button, td, [role='cell'], [role='gridcell']")) continue
			for (let row = block.el.parentElement, depth = 0; row && row !== doc.body && depth < 3; row = row.parentElement, depth++) {
				const height = row.getBoundingClientRect().height
				if (height > 120) break
				const beside = blocks.filter((other) => row.contains(other.el) && figure(other) && Math.min(other.bottom, block.bottom) - Math.max(other.top, block.top) > 4 && (other.left >= block.right || other.right <= block.left))
				if (!beside.length) continue
				const rows = [...(row.parentElement?.children ?? [])].filter((other) => other !== row && blocks.some((each) => other.contains(each.el) && figure(each)))
				const steady = rows.filter((other) => blocks.some((each) => other.contains(each.el) && !figure(each) && each.lines.length === 1 && Math.abs(each.left - block.left) < 2))
				if (steady.length) wrappedLabels.push({ block, value: beside[0] })
				break
			}
		}
		single("wrapped-row-label", wrappedLabels, ({ block, value }) => `${quoted(block.text)} takes ${block.lines.length} lines beside ${quoted(value.text)}`, wrappedLabels[0]?.block.el)

		const measured = measureFinish(
			{
				rows,
				headings: headings.map(({ level, text, gap }) => ({ level, text, gap })),
				lines,
				runs,
				titles,
				peers,
				faces,
				sized,
				blocks: plain.filter((block) => !block.el.querySelector("br")).map((block) => ({ text: block.text, lines: block.lines.map(({ left, right, text }) => ({ left, right, text })) })),
				figures,
				lists,
			},
			FINISH,
		)
		for (const item of measured) {
			counts[item.check] = 1
			findings.push({ text: "", ...item })
		}
	}

	for (const finding of inspectControls()) add(finding.check, finding.el, finding.detail)
	return {
		url: location.href,
		controls: true,
		viewport: view,
		mode: doc.documentElement.classList.contains("dark") ? "dark" : "light",
		findings,
		counts,
		composition,
		finish: true,
		fits,
		...(artRoots.length || surfaces.length ? { art: { regions: artRoots.length, texts: surfaces.length } } : {}),
		stats: {
			saturatedShare: Math.round(share * 100) / 100,
			pageWidth: scroller.scrollWidth,
			mediaShare: Math.round((media / (COLS * ROWS)) * 100) / 100,
			typeSizes: [...typeSizes.keys()].sort((a, b) => a - b),
			controlHeights: [...controlHeights.keys()].sort((a, b) => a - b),
		},
	}
}

/** The probe as an expression any browser tool can evaluate. */
export const PROBE_SOURCE = `(${probe.toString()})(${measureFinish.toString()}, ${inspectControls.toString()}, ${JSON.stringify(FINISH_LIMITS)})`

/* ── Accepted findings: what the brief or the user asked for on purpose. ──── */
const ACCEPT_FILE = join(".sable", "inspect.json")
function readConfig(root) {
	const file = join(root, ACCEPT_FILE)
	if (!existsSync(file)) return {}
	let parsed
	try {
		parsed = JSON.parse(readFileSync(file, "utf8"))
	} catch (error) {
		throw Object.assign(new Error(`.sable/inspect.json is not valid JSON: ${error.message}`), { code: "ERR_INSPECT_CONFIG" })
	}
	return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}
}

/**
 * The sizes measured when a product declares none: a laptop, a phone, a large
 * monitor and a very large one. A layout can hold at 1280 and fall apart at
 * 2560, where nobody looked.
 */
export const DEFAULT_WIDTHS = [1280, 390, 1920, 2560]
/** The window height that goes with a width when none is given. */
export const heightFor = (width) => (width < 600 ? 844 : width >= 2400 ? 1440 : width >= 1800 ? 1080 : 800)

export const isSize = (value) => Number.isInteger(value) && value >= 240 && value <= 4000

// Read only the rules available to the page. Follow local imports and nested
// layers (including Tailwind utilities) without fetching other stylesheets.
function widthQueries() {
	const queries = new Set()
	const visited = new Set()
	let unreadable = 0
	function visit(group) {
		if (visited.has(group)) return
		visited.add(group)
		if (group.media?.mediaText) queries.add(group.media.mediaText)
		let rules
		try { rules = group.cssRules } catch { unreadable++; return }
		for (const rule of rules ?? []) {
			if (rule.media?.mediaText) queries.add(rule.media.mediaText)
			if (rule.styleSheet) visit(rule.styleSheet)
			if (rule.cssRules?.length) visit(rule)
		}
	}
	for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) if (!sheet.disabled) visit(sheet)
	return { queries: [...queries], unreadable }
}

/** Both integer widths around a change. The first width on the new side of
 * max-width: 700px is 701, while for width >= 700px it is 700. Media queries
 * use the browser's initial font size (16px in our clean browser contexts). */
export function planEdges({ queries, unreadable }, widths) {
	const min = Math.min(...widths), max = Math.max(...widths)
	const changes = new Set()
	for (const query of queries) {
		for (const [, legacy, range, value, unit] of query.matchAll(/\(\s*(?:(min|max)-width\s*:|width\s*(>=?|<=?))\s*(\d*\.?\d+)(px|r?em)\s*\)/gi)) {
			const px = Number(value) * (unit.toLowerCase() === "px" ? 1 : 16)
			const first = legacy?.toLowerCase() === "max" || range === ">" || range === "<=" ? Math.floor(px) + 1 : Math.ceil(px)
			if (first > min && first <= max && (!widths.includes(first - 1) || !widths.includes(first))) changes.add(first)
		}
	}
	// Cover both ends, then fill the widest gaps in CSS pixels. Taking the
	// first six changes can spend the entire budget on phone layouts.
	const sorted = [...changes].sort((a, b) => a - b)
	const chosen = sorted.length <= 6 ? sorted : [sorted[0], sorted.at(-1)]
	while (chosen.length < Math.min(6, sorted.length)) {
		let best, gap = 0
		for (const width of sorted) {
			const distance = Math.min(...chosen.map((other) => Math.abs(other - width)))
			if (distance > gap) { best = width; gap = distance }
		}
		chosen.push(best)
	}
	const added = [...new Set(chosen.sort((a, b) => a - b).flatMap((w) => [w - 1, w]))].filter((w) => !widths.includes(w))
	const covered = new Set([...widths, ...added])
	return { added, skipped: sorted.filter((w) => !covered.has(w - 1) || !covered.has(w)), unreadable }
}

/**
 * The window sizes this product runs at, from `widths` and optional `heights`
 * in .sable/inspect.json, or null when it declares none. A desktop app has no
 * 390px window, and a TV has nothing else than its own size.
 */
export function readSizes(root) {
	const { widths, heights = [] } = readConfig(root)
	if (widths === undefined) return null
	if (!Array.isArray(widths) || !widths.length || !widths.every(isSize) || !Array.isArray(heights) || heights.length > widths.length || !heights.every(isSize))
		throw Object.assign(new Error("widths and heights in .sable/inspect.json are lists of whole px from 240 to 4000, with no more heights than widths."), { code: "ERR_INSPECT_CONFIG", suggestions: ['{ "widths": [1440, 1024], "heights": [900, 700] }'] })
	return { widths, heights }
}
export function readAccepted(root) {
	const parsed = readConfig(root)
	return Array.isArray(parsed.accepted) ? parsed.accepted.filter((entry) => INSPECT_IDS.includes(entry?.check) && typeof entry.reason === "string") : []
}
export function accept(root, check, reason) {
	if (!INSPECT_IDS.includes(check)) throw new Error(`No check "${check}". Checks: ${INSPECT_IDS.join(", ")}.`)
	if (typeof reason !== "string" || reason.trim().length < 8) throw new Error("--reason must say whose direction this follows, in a sentence.")
	const accepted = readAccepted(root).filter((entry) => entry.check !== check)
	accepted.push({ check, reason: reason.trim(), date: new Date().toISOString().slice(0, 10) })
	const file = join(root, ACCEPT_FILE)
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(file, `${JSON.stringify({ schemaVersion: 1, ...readConfig(root), accepted }, null, "\t")}\n`)
	return accepted
}

/** Fold one or more probe results into suggestions, grouped by check. */
export function summarize(results, accepted = []) {
	const byCheck = new Map()
	for (const result of results) {
		for (const finding of result.findings ?? []) {
			if (!INSPECT_IDS.includes(finding.check)) continue
			const entry = byCheck.get(finding.check) ?? { count: 0, items: [] }
			entry.items.push({ ...finding, width: result.viewport?.width, mode: result.mode })
			byCheck.set(finding.check, entry)
		}
		for (const [check, count] of Object.entries(result.counts ?? {})) {
			if (byCheck.has(check)) byCheck.get(check).count += count
		}
	}
	const acceptedIds = new Map(accepted.map((entry) => [entry.check, entry]))
	const kept = []
	const collect = (checks) => {
		const open = []
		for (const check of checks) {
			const entry = byCheck.get(check.id)
			if (!entry) continue
			const record = { ...check, docs: check.docs ?? `sable docs ${check.foundation}`, count: Math.max(entry.count, entry.items.length), items: entry.items }
			if (acceptedIds.has(check.id)) kept.push({ ...record, reason: acceptedIds.get(check.id).reason })
			else open.push(record)
		}
		return open
	}
	// The probe alone cannot press Tab, and a report from an older probe has no finish pass.
	const unmeasured = [
		...(results.some((result) => result.finish) && !results.some((result) => result.controls) ? CONTROL_CHECKS.map((check) => check.id) : []),
		...(results.some((result) => result.finish) ? [] : INSPECT_FINISH.map((check) => check.id).filter((id) => id !== "inconsistent-focus")),
		...(results.some((result) => result.focus) ? [] : ["inconsistent-focus"]),
	].filter((id) => !byCheck.has(id))
	// Said to be clear only where there was a material or a drawing to measure.
	const absent = INSPECT_ART.map((check) => check.id).filter((id) => !results.some((result) => (id === "art-focus" ? result.artFocus : result.art)))
	if (!results.some((result) => result.fits)) absent.push(...FIT_CHECKS)
	return {
		pages: results.map((result) => ({ url: result.url, viewport: result.viewport, mode: result.mode, stats: result.stats, ...(result.fits ? { fits: true } : {}), ...(result.composition ? { composition: result.composition } : {}), ...(result.focus ? { focus: result.focus } : {}) })),
		broken: collect(INSPECT_BREAKAGE),
		suggestions: collect(INSPECT_CHECKS),
		observations: collect(INSPECT_OBSERVATIONS),
		accepted: kept,
		finish: collect(INSPECT_FINISH),
		art: collect(INSPECT_ART),
		clear: INSPECT_IDS.filter((id) => !byCheck.has(id) && !unmeasured.includes(id) && !absent.includes(id)),
		unmeasured,
	}
}

/** The same finding in light and dark is one line that names both modes. */
function mergeModes(items) {
	const merged = new Map()
	for (const { mode, ...item } of items) {
		const key = JSON.stringify([item.width, item.selector, item.text, item.detail])
		if (!merged.has(key)) merged.set(key, { ...item, modes: [] })
		if (mode && !merged.get(key).modes.includes(mode)) merged.get(key).modes.push(mode)
	}
	return [...merged.values()]
}

/** The same finding at several widths is one line that names them, so four sizes read no longer than two. */
function mergeWidths(items) {
	const merged = new Map()
	for (const { width, ...item } of items) {
		const key = JSON.stringify([item.selector, item.text, item.detail, item.modes])
		if (!merged.has(key)) merged.set(key, { ...item, widths: [] })
		if (width && !merged.get(key).widths.includes(width)) merged.get(key).widths.push(width)
	}
	return [...merged.values()]
}

/** One item per width: an observation is about the page. A mode that measured differently is its own line. */
function perWidth(items) {
	const seen = new Set()
	return mergeModes(items).filter((item) => {
		const keys = (item.modes.length ? item.modes : [""]).map((mode) => `${item.width} ${mode}`)
		const fresh = keys.some((key) => !seen.has(key))
		for (const key of keys) seen.add(key)
		return fresh
	})
}

export function render(summary) {
	const out = []
	const pages = summary.pages.map((page) => `${page.viewport?.width ?? "?"}px ${page.mode ?? ""}`.trim()).join(", ")
	out.push(`sable inspect — ${summary.pages[0]?.url ?? "no page"}${pages ? ` (${pages})` : ""}`)
	// With both modes measured, a finding that does not say which one sends the reader to the wrong theme.
	const both = new Set(summary.pages.map((page) => page.mode).filter(Boolean)).size > 1
	const at = (item) => [item.widths.length ? `${item.widths.join(", ")}px` : "", both ? item.modes.join(" + ") : ""].filter(Boolean).join(" ")
	const prefix = (item) => (at(item) ? `${at(item)}  ` : "")
	const where = (item) => `      ${prefix(item)}${item.selector}${item.text ? `  "${item.text}"` : ""}${item.detail ? ` — ${item.detail}` : ""}`
	const broken = summary.broken ?? []
	if (broken.length) {
		out.push("", `Broken — ${broken.length}. Fix before anything else.`)
		for (const item of broken) {
			out.push("", `  ${item.id} — ${item.title}`, ...mergeWidths(mergeModes(item.items)).slice(0, 4).map(where), `      → ${item.suggestion} (${item.docs})`)
		}
	}
	if (summary.suggestions.length) {
		out.push(
			"",
			`Suggestions — ${summary.suggestions.length}. Not failures: each is a foundation rule this screen departs from.`,
			"Fix what the brief did not ask for. Where the user's direction or a reference calls for it, keep it,",
			"record it with --accept, and tell the user what the rule would have done instead.",
		)
		for (const suggestion of summary.suggestions) {
			out.push("", `  ${suggestion.foundation} · ${suggestion.id} — ${suggestion.title}${suggestion.count > 1 ? ` (${suggestion.count})` : ""}`)
			const items = mergeWidths(mergeModes(suggestion.items))
			for (const item of items.slice(0, 4)) out.push(where(item))
			const more = items.slice(4)
			if (more.length) out.push(`      … ${more.length} more${both ? ` (${[...new Set(more.flatMap((item) => item.modes))].join(" + ")})` : ""}: --json`)
			out.push(`      → ${suggestion.suggestion} (${suggestion.docs})`)
		}
	}
	const art = summary.art ?? []
	if (art.length) {
		out.push("", `Materials and artwork — ${art.length}. The look is yours; reading it and reaching it are not optional.`)
		for (const item of art) {
			const items = mergeWidths(mergeModes(item.items))
			out.push("", `  ${item.id} — ${item.title}${item.count > 1 ? ` (${item.count})` : ""}`, ...items.slice(0, 4).map(where), ...(items.length > 4 ? [`      … ${items.length - 4} more: --json`] : []), `      → ${item.suggestion} (${item.docs})`)
		}
	}
	const finish = summary.finish ?? []
	for (const [observations, heading, advice] of [
		[summary.observations ?? [], "Composition", "Change the layout, or keep it and record why with --accept <name> --reason \"…\"."],
		[finish, "Finish", "Small measurements that disagree with each other. Fix them, or keep them and record why with --accept <name> --reason \"…\"."],
	]) {
		if (!observations.length) continue
		out.push("", `${heading} — ${observations.length} observation(s). Not rules: each is something to answer before you call the design done.`, advice)
		for (const item of observations) {
			out.push("", `  ${item.id} — ${item.title}`)
			for (const each of mergeWidths(perWidth(item.items)).slice(0, 4)) out.push(`      ${prefix(each)}${each.detail}`)
			out.push(`      Why it matters: ${item.why}`, `      Ask: ${item.question}`)
		}
	}
	if (summary.sizes) out.push("", summary.sizes)
	if (summary.browser) out.push(...(summary.sizes ? [] : [""]), summary.browser)
	if (summary.accepted.length) {
		out.push("", `Kept by direction — ${summary.accepted.length}. Recorded in .sable/inspect.json; not raised again.`)
		for (const kept of summary.accepted) out.push(`  ${kept.id} (${kept.count}): ${kept.reason}`)
	}
	const percent = (value) => `${value > 0 && value < 0.1 ? (value * 100).toFixed(1) : Math.round(value * 100)}%`
	const accents = summary.pages.filter((page) => typeof page.stats?.accentShare === "number")
	const share = summary.pages[0]?.stats?.saturatedShare
	if (accents.length) out.push("", `Accent coverage, first screen: ${accents.map((page) => `${percent(page.stats.accentShare)} of pixels at ${page.viewport?.width}px ${page.mode}`).join(", ")}. Images count. Working screens of the strongest tools sit under 1%; a marketing page carries more, mostly in its imagery. Near 0%, check that the main action still stands out.`)
	if (typeof share === "number") out.push(...(accents.length ? [] : [""]), `Saturated surfaces on the first screen: ${Math.round(share * 100)}%.`)
	// The widest page: the most a single screen asks a reader to tell apart.
	const most = (key) => Math.max(0, ...summary.pages.map((page) => page.stats?.[key]?.length ?? 0))
	if (summary.pages.some((page) => Array.isArray(page.stats?.typeSizes))) out.push(`Sizes in use on one screen: ${most("typeSizes")} font sizes, ${most("controlHeights")} control heights. Fewer reads as more ordered; --json lists them.`)
	const unmeasured = summary.unmeasured ?? []
	const raised = broken.length + summary.suggestions.length + (summary.observations ?? []).length + finish.length + art.length + summary.accepted.length
	out.push(
		"",
		`Measured: type, spacing, color, a few layout shapes, and finish (${INSPECT_FINISH.map((check) => check.id).filter((id) => !unmeasured.includes(id)).join(", ") || "none of it"}). ${raised ? `${summary.clear.length} of ${INSPECT_IDS.length} checks had nothing to raise` : `None of the ${INSPECT_IDS.length} checks had anything to raise`}. That is not design approval.`,
		...(unmeasured.length ? [`Not measured this time: ${unmeasured.join(", ")}.${unmeasured.includes("inconsistent-focus") ? " Focus needs a browser that can press Tab: run sable inspect <url>." : ""}`] : []),
		"Not measured: whether the composition fits the job, whether the right thing leads, and whether the screen has a character of its own.",
		"Those need a judged review of the rendered page: sable docs design-critique.",
	)
	return out.join("\n")
}

/* ── Driving a browser. Puppeteer or Playwright, whichever the project has. ── */

/** Chrome or Edge already on this machine: PUPPETEER_EXECUTABLE_PATH, then Puppeteer's own cache first (newest), then the installed ones. */
export function installedBrowsers({ env = process.env, platform = process.platform, home = homedir(), exists = existsSync, list = readdirSync } = {}) {
	const found = []
	const add = (name, path) => {
		if (path && exists(path) && !found.some((entry) => entry.path === path)) found.push({ name, path })
	}
	// The one the user named comes first: puppeteer reads this variable, puppeteer-core does not.
	add("the one PUPPETEER_EXECUTABLE_PATH names", env.PUPPETEER_EXECUTABLE_PATH)
	const cache = join(env.PUPPETEER_CACHE_DIR ?? join(home, ".cache", "puppeteer"), "chrome")
	let versions = []
	try {
		versions = list(cache)
	} catch {
		/* Puppeteer has never downloaded one here. */
	}
	const number = (dir) => dir.replace(/^[^-]*-/, "").split(/[-.]/).map(Number)
	const newest = (a, b) => {
		const [x, y] = [number(a), number(b)]
		for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0)
		return 0
	}
	for (const dir of versions.map(String).sort(newest))
		for (const tail of [["chrome-win64", "chrome.exe"], ["chrome-win32", "chrome.exe"], ["chrome-linux64", "chrome"], ["chrome-mac-arm64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"], ["chrome-mac-x64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"]])
			add("Chrome from Puppeteer's cache", join(cache, dir, ...tail))
	if (platform === "win32") {
		const roots = [env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA].filter(Boolean)
		for (const root of roots) add("Google Chrome", join(root, "Google", "Chrome", "Application", "chrome.exe"))
		for (const root of roots) add("Microsoft Edge", join(root, "Microsoft", "Edge", "Application", "msedge.exe"))
	} else if (platform === "darwin") {
		add("Google Chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
		add("Microsoft Edge", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge")
	} else {
		for (const [name, command] of [["Google Chrome", "google-chrome"], ["Google Chrome", "google-chrome-stable"], ["Chromium", "chromium"], ["Chromium", "chromium-browser"], ["Microsoft Edge", "microsoft-edge"]])
			for (const dir of (env.PATH ?? "").split(delimiter).filter(Boolean)) add(name, join(dir, command))
	}
	return found
}

/** The library is installed but the browser it drives is not. */
const NO_EXECUTABLE = /could not find (?:chrome|browser)|executable doesn't exist|no executable was found|browser was not found|executablePath.*must be specified|channel.*must be specified/i

/** Launch, and when the library's own browser is missing, launch one that is installed. */
export async function launchWithFallback(library, launch, find = installedBrowsers) {
	try {
		return { browser: await launch({}), note: null }
	} catch (error) {
		if (!NO_EXECUTABLE.test(String(error?.message))) throw error
		const from = library.startsWith("puppeteer") ? "Puppeteer" : "Playwright"
		for (const { name, path } of find()) {
			try {
				return { browser: await launch({ executablePath: path }), note: `Browser: ${name} (${path}), because ${from}'s own is not installed.` }
			} catch {
				/* Present but unusable; try the next one. */
			}
		}
		throw Object.assign(new Error(`${from} is installed, but the browser it drives is not, and no Chrome or Edge was found on this machine.`), {
			code: "ERR_INSPECT_BROWSER_MISSING",
			suggestions: [
				library.startsWith("puppeteer") ? "Download it: npx puppeteer browsers install chrome" : "Download it: npx playwright install chromium",
				...(library.startsWith("puppeteer") ? ["Or point at one you have: set PUPPETEER_EXECUTABLE_PATH to the full path of a Chrome or Edge executable"] : []),
				"Or evaluate `sable inspect --probe` in the browser tool you have, save the JSON it returns, and run sable inspect --report <file.json>",
			],
		})
	}
}

/** A machine with no GPU still draws WebGL, slowly. Chrome no longer does that unasked, and the canvas came out blank. */
const LAUNCH_ARGS = ["--enable-unsafe-swiftshader"]

const LIBRARIES = ["puppeteer", "puppeteer-core", "playwright", "playwright-core"]
const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")

/** The browser library to drive: the app's own, else one beside the installed Sable. Null when there is none. */
export function resolveLibrary(root, find = (base, name) => createRequire(join(base, "package.json")).resolve(name)) {
	for (const base of [root, PKG_ROOT])
		for (const name of LIBRARIES)
			try {
				return { name, path: find(base, name) }
			} catch {
				/* Not there; try the next one. */
			}
	return null
}

/** The one command that makes `sable inspect` work here: the small package when there is a browser to drive, else the one that brings its own. */
export function browserCommand(root, browsers = installedBrowsers()) {
	return installCommand(detectPackageManager(root), [browsers.length ? "puppeteer-core" : "puppeteer"], { dev: true }).join(" ")
}

/**
 * One driver over whichever library the project has. `sable capture` asks for
 * more than a measurement does: `isolated` gives the page storage of its own,
 * `touch` makes it a phone, `reduced` asks for reduced motion, and `raw` is the
 * library's own page.
 */
export async function openBrowser(root) {
	const library = resolveLibrary(root)
	if (library) {
		const { name, path } = library
		const { pathname } = pathToFileURL(path)
		// Written this way because Vite rewrites any other form when the tests load this file.
		const module = await import(`file://${pathname}`)
		const api = module.default ?? module
		if (name.startsWith("puppeteer")) {
			const { browser, note } = await launchWithFallback(name, (options) => api.launch({ headless: process.env.SABLE_HEADLESS === "shell" ? "shell" : true, args: LAUNCH_ARGS, ...options }))
			return {
				name,
				note,
				close: () => browser.close(),
				async page({ width, height, mode, isolated = false, touch = false, reduced = false, scale = 1 }) {
					// Puppeteer before 22 calls it an incognito context.
					const context = isolated ? await (browser.createBrowserContext ?? browser.createIncognitoBrowserContext).call(browser) : null
					const page = await (context ?? browser).newPage()
					const viewport = (size) => page.setViewport({ ...size, ...(touch ? { isMobile: true, hasTouch: true } : {}), ...(scale !== 1 ? { deviceScaleFactor: scale } : {}) })
					await viewport({ width, height })
					const media = [...(mode ? [{ name: "prefers-color-scheme", value: mode }] : []), ...(reduced ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [])]
					if (media.length) await page.emulateMediaFeatures(media)
					return {
						raw: page,
						cdp: () => page.createCDPSession(),
						resize: viewport,
						before: (source) => page.evaluateOnNewDocument(source),
						load: (url, timeout = 45000) => page.goto(url, { waitUntil: "load", timeout }),
						// Pages side by side each believe they have focus, as the one in front does.
						focus: async () => (await page.createCDPSession()).send("Emulation.setFocusEmulationEnabled", { enabled: true }),
						goto: (url) => page.goto(url, { waitUntil: "networkidle2", timeout: 45000 }),
						evaluate: (source) => page.evaluate(source),
						screenshot: (path, fullPage = true) => page.screenshot({ path, fullPage }),
						frame: () => page.screenshot({ fullPage: false }),
						press: (key) => page.keyboard.press(key),
						front: () => page.bringToFront(),
						close: () => (context ? context.close() : page.close()),
					}
				},
			}
		}
		const { browser, note } = await launchWithFallback(name, (options) => api.chromium.launch({ args: LAUNCH_ARGS, ...options }))
		return {
			name,
			note,
			close: () => browser.close(),
			async page({ width, height, mode, touch = false, reduced = false, scale = 1 }) {
				const context = await browser.newContext({ viewport: { width, height }, ...(mode ? { colorScheme: mode } : {}), ...(touch ? { isMobile: true, hasTouch: true } : {}), ...(reduced ? { reducedMotion: "reduce" } : {}), ...(scale !== 1 ? { deviceScaleFactor: scale } : {}) })
				const page = await context.newPage()
				return {
					raw: page,
					cdp: () => context.newCDPSession(page),
					resize: (size) => page.setViewportSize(size),
					before: (source) => page.addInitScript({ content: source }),
					load: (url, timeout = 45000) => page.goto(url, { waitUntil: "load", timeout }),
					focus: async () => {}, // Playwright does this for every page.
					goto: (url) => page.goto(url, { waitUntil: "networkidle", timeout: 45000 }),
					evaluate: (source) => page.evaluate(source),
					screenshot: (path, fullPage = true) => page.screenshot({ path, fullPage }),
					frame: () => page.screenshot({ fullPage: false }),
					press: (key) => page.keyboard.press(key),
					front: () => page.bringToFront(),
					close: () => context.close(),
				}
			},
		}
	}
	throw Object.assign(new Error(`No browser library found in this project or beside Sable (tried ${LIBRARIES.join(", ")}). PUPPETEER_EXECUTABLE_PATH names a browser, and one of these still has to drive it.`), {
		code: "ERR_INSPECT_NO_BROWSER",
		suggestions: [`Run: ${browserCommand(root)}`, "Or evaluate `sable inspect --probe` in the browser tool you have, save the JSON it returns, and run sable inspect --report <file.json>"],
	})
}

/** Apply a colour mode the way Sable does: the class on <html>. */
export const MODE_SOURCE = (mode) => `(() => { const root = document.documentElement; root.classList.toggle("dark", ${JSON.stringify(mode)} === "dark"); root.classList.toggle("light", ${JSON.stringify(mode)} === "light"); return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))) })()`
const GREY_SOURCE = `(() => { document.documentElement.style.filter = "grayscale(1)"; return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))) })()`

const UNGREY_SOURCE = `(() => { document.documentElement.style.filter = ""; return true })()`

/** Pass every part of the page through the viewport once, then return to the top. */
export const WALK_SOURCE = `(async () => {
	const pause = (ms) => new Promise((done) => setTimeout(done, ms))
	const step = Math.max(200, innerHeight * 0.75)
	for (let y = step, n = 0; y < document.documentElement.scrollHeight && n < 40; y += step, n++) { scrollTo({ top: y, behavior: "instant" }); await pause(60) }
	scrollTo({ top: 0, behavior: "instant" })
	await pause(60)
	return true
})()`

/** Fonts loaded, and every animation that ends has ended. A spinner or a marquee never does, so it is not waited for. */
export const SETTLE_SOURCE = `(async () => {
	const limit = new Promise((done) => setTimeout(done, 3000))
	const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
	const quiet = async () => {
		await document.fonts.ready
		for (let round = 0; round < 8; round++) {
			await frame()
			const ending = document.getAnimations().filter((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime))
			if (!ending.length) return
			await Promise.allSettled(ending.map((a) => a.finished))
		}
	}
	await Promise.race([quiet(), limit])
	return true
})()`

const PICTURE_LIMIT = 8000

/**
 * The window as it looks now, or null when the browser does not hand it over.
 * Now and then Chrome never answers a capture of a page that keeps moving, and
 * the driver then waits three minutes and fails the run. After one refusal the
 * page is not asked again.
 */
async function picture(page) {
	if (page.stuck) return null
	let timer
	const late = new Promise((done) => {
		timer = setTimeout(done, PICTURE_LIMIT, null)
	})
	const shot = await Promise.race([page.frame(), late]).finally(() => clearTimeout(timer))
	if (!shot) page.stuck = true
	return shot && Buffer.from(shot)
}

/** Then two identical frames in a row, for charts and counters drawn from JavaScript. Gives up after about 2s. */
async function settle(page) {
	await page.evaluate(SETTLE_SOURCE)
	let last = null
	for (let i = 0; i < 12; i++) {
		const next = await picture(page)
		if (!next || last?.equals(next)) return
		last = next
		await new Promise((done) => setTimeout(done, 80))
	}
}

/** What holds focus, named the way a person would find it. */
const FOCUS_SOURCE = `(() => { const el = document.activeElement; if (!el || el === document.body) return ""; const name = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || el.tagName.toLowerCase()).replace(/\\s+/g, " ").trim(); return '"' + name.slice(0, 40) + '"' })()`

/** Before the first Tab: how every element looks without focus, and focus back at the start. */
const REST_SOURCE = `(() => {
	document.activeElement?.blur?.()
	const rest = new Map()
	for (const el of document.querySelectorAll("body, body *")) {
		const s = getComputedStyle(el)
		rest.set(el, [s.boxShadow, s.outlineStyle + s.outlineWidth, s.backgroundColor, s.borderTopColor, s.color, s.textDecorationLine].join("|"))
	}
	Object.defineProperty(window, Symbol.for("sable.inspect.rest"), { value: rest, configurable: true })
	return true
})()`

/** The stop that holds focus and what focus changed about it, or about a wrapper that draws the ring for it. */
const RING_SOURCE = `(() => {
	const el = document.activeElement
	const rest = window[Symbol.for("sable.inspect.rest")]
	if (!el || el === document.body || !rest) return null
	const seen = window[Symbol.for("sable.inspect.seen")] ?? new Set()
	Object.defineProperty(window, Symbol.for("sable.inspect.seen"), { value: seen, configurable: true })
	if (seen.has(el)) return null
	seen.add(el)
	const settle = (node) => { for (const a of node.getAnimations()) if (Number.isFinite(a.effect?.getComputedTiming().endTime)) try { a.finish() } catch {} }
	const text = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || el.tagName.toLowerCase()).replace(/\\s+/g, " ").trim().slice(0, 28)
	const name = el.tagName.toLowerCase() + (el.dataset.slot ? "[" + el.dataset.slot + "]" : "")
	let mark
	const ringOf = (node) => {
		settle(node)
		const s = getComputedStyle(node)
		const before = (rest.get(node) ?? "").split("|")
		if (s.outlineStyle === "auto" && parseFloat(s.outlineWidth) > 0) return "auto"
		if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !/, 0\\)$|\\/ 0\\)$|^transparent$/.test(s.outlineColor)) { mark = parseFloat(s.outlineWidth) + "px"; return s.outlineWidth + " outline at offset " + s.outlineOffset }
		if (s.boxShadow !== before[0] && s.boxShadow !== "none") {
			const spreads = [...s.boxShadow.matchAll(/((?:rgba?|oklch|oklab|color|lab|lch)\\([^)]*\\)) (-?[\\d.]+)px (-?[\\d.]+)px (-?[\\d.]+)px (-?[\\d.]+)px( inset)?/g)].filter((m) => !/, 0\\)$|\\/ 0\\)$/.test(m[1]) && m[2] === "0" && m[3] === "0" && m[4] === "0" && m[5] !== "0").map((m) => [Number(m[5]), m[1]]).sort((a, b) => b[0] - a[0])
			// A second layer that focus added is the gap between the control and its ring.
			const gap = spreads.slice(1).find((layer) => !before[0].includes(layer[1] + " 0px 0px 0px " + layer[0] + "px"))
			if (spreads.length) mark = spreads[0][0] - (gap?.[0] ?? 0) + "px"
			return spreads.length ? spreads[0][0] + "px ring" : "a shadow"
		}
		return null
	}
	let ring = ringOf(el)
	const near = [el.parentElement, el.parentElement?.parentElement, ...[...el.querySelectorAll("*")].slice(0, 12)].filter((node) => node && node !== document.body)
	for (const node of near) if (!ring) ring = ringOf(node)
	if (!ring) for (const pseudo of ["::before", "::after"]) {
		const s = getComputedStyle(el, pseudo)
		if (s.content !== "none" && s.content !== "normal" && (s.boxShadow !== "none" || (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0))) ring = "a ring on " + pseudo
	}
	if (!ring) {
		const s = getComputedStyle(el)
		const before = (rest.get(el) ?? "").split("|")
		if (s.backgroundColor !== before[2] || s.borderTopColor !== before[3] || s.color !== before[4] || s.textDecorationLine !== before[5]) ring = "a color change only"
	}
	return { text, name, field: /^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable, ring: ring ?? "none", ...(mark ? { mark } : {}), ...(el.closest("[data-sable-art]") ? { art: true } : {}) }
})()`

/**
 * The share of first-screen pixels in a saturated colour. Read from a capture,
 * so an icon, a chart line and a button all count for what they paint; the
 * probe's grid of surfaces rounds all three to 0%. Decoded in a blank page,
 * where the app's content policy cannot refuse the image.
 */
async function accentShare(browser, page) {
	let blank
	try {
		const shot = (await picture(page))?.toString("base64")
		if (!shot) return null
		blank = await browser.page({ width: 200, height: 200 })
		return await blank.evaluate(`(async () => {
			const image = new Image()
			image.src = "data:image/png;base64,${shot}"
			await image.decode()
			const canvas = document.createElement("canvas")
			canvas.width = image.width
			canvas.height = image.height
			const ctx = canvas.getContext("2d", { willReadFrequently: true })
			ctx.drawImage(image, 0, 0)
			const { data } = ctx.getImageData(0, 0, image.width, image.height)
			const linear = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
			const seen = new Map()
			let accent = 0
			for (let i = 0; i < data.length; i += 4) {
				const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]
				let hit = seen.get(key)
				if (hit === undefined) {
					const [r, g, b] = [linear[data[i]], linear[data[i + 1]], linear[data[i + 2]]]
					const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
					const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
					const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
					hit = Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s) > 0.1
					seen.set(key, hit)
				}
				if (hit) accent++
			}
			return Math.round((accent / (data.length / 4)) * 10000) / 10000
		})()`)
	} catch {
		return null // The report falls back to the probe's surface share.
	} finally {
		await blank?.close()
	}
}

/**
 * Probe a page at each width and mode. With `captures`, also save the set a
 * visual review needs: every width and mode full page, the first width in
 * greyscale, and the first width after three presses of Tab (the focus ring).
 * A `browser` from openBrowser is used and left open, for a caller with many pages.
 */
export async function inspectUrl(root, url, { widths = DEFAULT_WIDTHS, heights = [], mode, grayscale, captures, fits = false, edges = false, browser: open } = {}) {
	let browser = open ?? (await openBrowser(root))
	const results = []
	const saved = []
	const planned = [...widths]
	let edgePlan
	const modes = mode === "both" ? ["light", "dark"] : [mode]
	const dir = captures ? resolve(root, captures) : null
	if (dir) mkdirSync(dir, { recursive: true })
	const save = async (page, name, what, fullPage = true) => {
		await page.screenshot(join(dir, name), fullPage)
		saved.push({ file: join(captures, name).split("\\").join("/"), what })
	}
	try {
		for (const each of modes) {
			for (const [i, width] of planned.entries()) {
				const page = await browser.page({ width, height: heights[i] ?? heightFor(width), mode: each })
				if (fits) await page.before(`Object.defineProperty(window, Symbol.for("sable.inspect.fits"), { value: true })`)
				await page.goto(url)
				if (each) await page.evaluate(MODE_SOURCE(each))
				// Scroll-in content is only drawn once it has been on screen, and a mode
				// switch eases every colour, so nothing is read or shot until both are done.
				await page.evaluate(WALK_SOURCE)
				await settle(page)
				if (edges && !edgePlan) {
					edgePlan = planEdges(await page.evaluate(`(${widthQueries.toString()})()`), widths)
					planned.push(...edgePlan.added)
				}
				const result = await page.evaluate(PROBE_SOURCE)
				const accent = await accentShare(browser, page)
				if (accent !== null) result.stats.accentShare = accent
				results.push(result)
				const first = i === 0
				if (dir) {
					const size = widths.indexOf(width) === widths.lastIndexOf(width) ? width : `${width}x${heights[i] ?? heightFor(width)}`
					const stem = `${size}-${result.mode}`
					await save(page, `${stem}.png`, `${width}px, ${result.mode}, full page`)
					if (first) {
						await page.evaluate(GREY_SOURCE)
						await save(page, `${stem}-grey.png`, `${width}px, ${result.mode}, grayscale: is the primary action still findable?`)
						await page.evaluate(UNGREY_SOURCE)
					}
				}
				if (grayscale && first && each === modes[0]) {
					await page.evaluate(GREY_SOURCE)
					await settle(page)
					mkdirSync(dirname(resolve(root, grayscale)), { recursive: true })
					await page.screenshot(resolve(root, grayscale))
				}
				// Last, because focus can open or scroll things. One walk serves the ring check and the focus capture.
				await page.front?.()
				await page.evaluate(UNGREY_SOURCE)
				await page.evaluate(REST_SOURCE)
				const stops = []
				for (let i = 0; i < FINISH_LIMITS.focusStops; i++) {
					await page.press("Tab")
					const stop = await page.evaluate(RING_SOURCE)
					if (stop) stops.push(stop)
					if (i === 2 && dir && first) {
						await settle(page)
						const focused = await page.evaluate(FOCUS_SOURCE)
						await save(page, `${width}-${result.mode}-focus.png`, `${width}px, ${result.mode}, after three presses of Tab${focused ? `, focus on ${focused}` : ""}: is the focus ring visible?`, false)
					}
				}
				result.focus = stops
				if (stops.some((stop) => stop.art)) result.artFocus = true
				for (const finding of measureFocus(stops)) {
					result.findings.push(finding)
					result.counts[finding.check] = 1
				}
				if (page.stuck && !open) {
					// The driver holds the next page back until the capture it is still waiting for is over.
					await browser.close()
					browser = await openBrowser(root)
				} else await page.close()
			}
		}
	} finally {
		if (!open) await browser.close()
	}
	if (dir) writeFileSync(join(dir, "captures.json"), `${JSON.stringify({ url, captures: saved }, null, "\t")}\n`)
	return Object.assign(results, { captures: saved, browser: browser.note, ...(edgePlan ? { edges: edgePlan } : {}) })
}

/** What to do with a capture set: the part of a review no check can do. */
export function renderCaptures(captures) {
	return [
		`Captures — ${captures.length}. Look at every one; the checks above cannot.`,
		...captures.map((capture) => `  ${capture.file}  ${capture.what}`),
		"",
		'Judge them against sable docs craft-review ("Judged on the rendered screen"), one written observation',
		"for each line, naming the capture it comes from. Best done by a reviewer that did not build the page:",
		"hand a subagent these files and that checklist, and nothing about what you intended.",
		"Not captured: hover and open states, and any route but this one. sable capture takes those.",
	].join("\n")
}

/* ── What was measured last, for `sable check` to report. ─────────────────── */
const RUNS_FILE = join(".sable", "inspect-last.json")

/** The pages measured in this project, newest first. Empty when there is no record. */
export function readRuns(root) {
	try {
		const { runs } = JSON.parse(readFileSync(join(root, RUNS_FILE), "utf8"))
		return Array.isArray(runs) ? runs.filter((run) => typeof run?.url === "string" && typeof run.at === "string" && Array.isArray(run.broken) && Array.isArray(run.widths)) : []
	} catch {
		return []
	}
}

/** Only in a project that uses Sable, so measuring from any other folder leaves nothing behind. */
function recordRun(root, url, summary) {
	try {
		const { dependencies, devDependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
		if (!dependencies?.["@sableui/react"] && !devDependencies?.["@sableui/react"]) return
		const run = {
			url,
			at: new Date().toISOString(),
			widths: [...new Set(summary.pages.map((page) => page.viewport?.width).filter(Boolean))],
			broken: summary.broken.map((item) => item.id),
			toAnswer: summary.suggestions.length + summary.observations.length + summary.finish.length + summary.art.length,
		}
		mkdirSync(join(root, ".sable"), { recursive: true })
		writeFileSync(join(root, RUNS_FILE), `${JSON.stringify({ schemaVersion: 1, runs: [run, ...readRuns(root).filter((other) => other.url !== url)].slice(0, 30) }, null, "\t")}\n`)
	} catch {
		/* A folder that cannot be written to still gets its report. */
	}
}

/* ── CLI ─────────────────────────────────────────────────────────────────── */
const FLAGS = {
	values: ["--report", "--widths", "--mode", "--grayscale", "--captures", "--accept", "--reason"],
	switches: ["--probe", "--fits", "--edges", "--list", "--json"],
	suggestions: ["sable inspect --help"],
}

async function main() {
	const root = process.cwd()
	const { flags, positional } = parseArgs(process.argv.slice(2), FLAGS)
	const json = flags.has("--json")
	const emit = (type, data, text) => process.stdout.write(json ? `${JSON.stringify({ type, data }, null, 1)}\n` : `${text}\n`)

	if (flags.has("--probe")) {
		if (json) return emit("inspect.probe", { source: PROBE_SOURCE }, "")
		return process.stdout.write(`${PROBE_SOURCE}\n`)
	}
	if (flags.has("--accept")) {
		const accepted = accept(root, flags.get("--accept"), flags.get("--reason"))
		return emit("inspect.accepted", { accepted, path: ACCEPT_FILE.split("\\").join("/") }, `Recorded. ${flags.get("--accept")} is kept by direction and will not be raised again (.sable/inspect.json).`)
	}
	const url = positional[0]
	if (flags.has("--list") || (!url && !flags.has("--report"))) {
		return emit(
			"inspect.checks",
			{ checks: INSPECT_CHECKS, breakage: INSPECT_BREAKAGE, observations: INSPECT_OBSERVATIONS, finish: INSPECT_FINISH, art: INSPECT_ART, accepted: readAccepted(root) },
			[
				"sable inspect <url> — measure a rendered page against the foundation rules lint cannot see.",
				"",
				...INSPECT_CHECKS.map((check) => `  ${check.id.padEnd(22)}${check.foundation.padEnd(12)}${check.title}`),
				...INSPECT_BREAKAGE.map((check) => `  ${check.id.padEnd(22)}${"breakage".padEnd(12)}${check.title}`),
				"",
				"Composition, as observations with a question to answer:",
				...INSPECT_OBSERVATIONS.map((check) => `  ${check.id.padEnd(24)}${check.title}`),
				"",
				"Finish, as observations with a question to answer:",
				...INSPECT_FINISH.map((check) => `  ${check.id.padEnd(24)}${check.title}`),
				"",
				"Add --captures <dir> to save the set a visual review needs: each width full page, grayscale,",
				"and the focus ring. --mode both when the product ships light and dark.",
				"Add --edges to check both sides of up to six CSS width breakpoints within the selected range.",
				"",
				"A desktop app, TV or kiosk declares its window sizes once in .sable/inspect.json:",
				'{ "widths": [1440, 1024], "heights": [900, 700] }. Without it: 1280, 390, 1920 and 2560 wide.',
				"",
				"A screen meant to fit the window says so on one of its elements: data-sable-fits, or",
				'data-sable-fits="1024" when it fits from 1024px wide and scrolls below. inspect then reports',
				"a page that scrolls and anything the window or a clipping box cuts. --fits asks it of any page.",
				"",
				"Findings are suggestions, never failures. Needs Puppeteer or Playwright (or a -core package)",
				"in the project; PUPPETEER_EXECUTABLE_PATH names the browser to drive. Without a library, evaluate `sable inspect --probe` in any browser tool and pass the JSON to --report.",
			].join("\n"),
		)
	}

	let results
	let sizes = null
	if (flags.has("--report")) {
		const parsed = JSON.parse(readFileSync(resolve(root, flags.get("--report")), "utf8"))
		results = Array.isArray(parsed) ? parsed : [parsed]
		if (results.some((result) => !result || !Array.isArray(result.findings))) throw Object.assign(new Error("--report needs the JSON the probe returned, or an array of them."), { code: "ERR_INSPECT_REPORT" })
	} else {
		const declared = flags.has("--widths") ? null : readSizes(root)
		const widths = declared?.widths ?? (flags.get("--widths") ?? DEFAULT_WIDTHS.join(",")).split(",").map((value) => Number(value.trim()))
		if (!widths.every(isSize)) throw Object.assign(new Error("--widths takes viewport widths in px, e.g. 1280,390."), { code: "ERR_BAD_FLAG" })
		if (!/^(?:https?|file|data|about):/i.test(url)) throw Object.assign(new Error(`"${url}" is not an address. Start it with http://.`), { suggestions: ["sable inspect http://localhost:5173"] })
		const mode = flags.get("--mode")
		if (mode !== undefined && mode !== "light" && mode !== "dark" && mode !== "both") throw Object.assign(new Error("--mode is light, dark or both."), { code: "ERR_BAD_FLAG" })
		results = await inspectUrl(root, url, { widths, heights: declared?.heights, mode, grayscale: flags.get("--grayscale"), captures: flags.get("--captures"), fits: flags.has("--fits"), edges: flags.has("--edges") }).catch((error) => {
			if (!/ERR_CONNECTION_REFUSED/.test(error.message)) throw error
			throw Object.assign(new Error(`Nothing is answering at ${url}.`), { suggestions: ["Start the app, or pass the address it is running at"] })
		})
		if (declared) sizes = `Sizes: ${widths.map((width, i) => `${width}x${declared.heights[i] ?? heightFor(width)}`).join(", ")}, from .sable/inspect.json.`
		else if (!flags.has("--widths")) sizes = `Sizes: the default ${DEFAULT_WIDTHS.map((width) => `${width}x${heightFor(width)}`).join(", ")}. If this product does not run at those (a desktop app, TV or kiosk), declare its own once in .sable/inspect.json: { "widths": [1440, 1024] }.`
	}
	const summary = summarize(results, readAccepted(root))
	if (results.edges) {
		summary.edges = results.edges
		const { added, skipped, unreadable } = results.edges
		const notes = [added.length ? `Added widths around CSS breakpoints: ${added.join(", ")}px.` : "No additional CSS breakpoint widths found in range."]
		if (skipped.length) notes.push(`Limit reached. Also check around ${skipped.join(", ")}px with --widths.`)
		if (unreadable) notes.push(`${unreadable} stylesheet(s) could not be read.`)
		sizes = [sizes, ...notes].filter(Boolean).join(" ")
	}
	if (!flags.has("--report")) recordRun(root, url, summary)
	if (sizes) summary.sizes = sizes
	if (results.browser) summary.browser = results.browser
	if (flags.get("--grayscale") && !flags.has("--report")) summary.grayscale = flags.get("--grayscale")
	if (results.captures?.length) summary.captures = results.captures
	emit("inspect", summary, `${render(summary)}${summary.captures ? `\n\n${renderCaptures(summary.captures)}` : ""}${summary.grayscale ? `\n\nGrayscale capture: ${summary.grayscale}. Look at it: the primary action and the focal point should still be findable.` : ""}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		const code = error.code && String(error.code).startsWith("ERR_") ? error.code : "ERR_INSPECT"
		const suggestions = error.suggestions ?? ["sable inspect --list"]
		process.stderr.write(`${JSON.stringify({ type: "error", code, message: error.message, suggestions })}\n`)
		process.exitCode = 1
	})
}
