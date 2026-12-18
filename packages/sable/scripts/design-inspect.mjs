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
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

/** The checks. `foundation` is the `sable docs <slug>` that holds the rule. */
export const INSPECT_CHECKS = [
	{ id: "measure", foundation: "typography", title: "Long lines of reading text", suggestion: "Cap the column: max-w-(--measure-prose), <Region max=\"prose\"> or <Center max=\"prose\">." },
	{ id: "small-reading-text", foundation: "typography", title: "Reading text below body-sm", suggestion: "Set wrapping prose in text-body-md (text-body-sm at the smallest); keep 12px and under for labels and dense data." },
	{ id: "centred-paragraph", foundation: "typography", title: "A centred paragraph", suggestion: "Align it to the start (text-start). Centre only a short heading and a lede of up to four lines." },
	{ id: "justified-text", foundation: "typography", title: "Justified text", suggestion: "Align it to the start and leave the right edge ragged." },
	{ id: "orphaned-heading", foundation: "typography", title: "A heading that ends on one word", suggestion: "Add text-balance to the heading, or change the measure it wraps in." },
	{ id: "hanging-quote", foundation: "typography", title: "A quotation whose opening mark is not hung", suggestion: "Put sable-quote on the element that holds the text and remove the typed quote marks; the utility draws them and hangs the first." },
	{ id: "inline-list-marker", foundation: "typography", title: "List markers set inside the text column", suggestion: "Use sable-list or sable-list-numbered, whose markers hang outside the column; drop list-inside." },
	{ id: "shared-baseline", foundation: "typography", title: "Mixed type sizes on one line without a shared baseline", suggestion: "Align the row on the baseline: <Row align=\"baseline\">, or items-baseline." },
	{ id: "type-size-count", foundation: "typography", title: "More type sizes on one screen than a scale holds", suggestion: "Set each text by role in a paired tier (text-heading-2, text-title-lg, text-body-md, text-caption) and drop the sizes in between; to make everything larger or smaller, set --type-base once." },
	{ id: "control-height-count", foundation: "spacing", title: "Controls at more heights than the ladder has", suggestion: "Give each control a size from the ladder (Button size, or h-(--control-sm|md|cta|lg)) so buttons, fields and toggles that sit together share a height." },
	{ id: "text-overflow", foundation: "spacing", title: "Text that runs outside its box", suggestion: "Let the box follow the text: padding-inline instead of a fixed width, a wrap or truncate on the label, and min-w-0 on the flex child that holds it." },
	{ id: "faint-structure", foundation: "shape", title: "A frame or divider too faint to see", suggestion: "Draw it at full strength (border-border, or border-border-strong for a dense screen's frames and rules) with no opacity on it, or remove it and separate with space or a tonal step." },
	{ id: "saturated-share", foundation: "color", title: "Saturated colour over much of the first screen", suggestion: "Keep surfaces neutral and put the colour on the one element the view is for." },
	{ id: "hue-only-action", foundation: "color", title: "A coloured action that differs from its background by hue only", suggestion: "Give the fill a lightness step away from its backdrop so it survives greyscale: a different surface behind it, or the action's own token pair." },
	{ id: "action-colour-heading", foundation: "color", title: "A heading painted in the action colour", suggestion: "Use text-foreground for the heading; keep the primary colour for things a person can act on." },
	{ id: "black-page", foundation: "color", title: "A pure black page", suggestion: "Use a dark grey page (the bundled themes sit at 14 to 22% lightness) so surfaces can step lighter above it." },
]
export const INSPECT_IDS = INSPECT_CHECKS.map((check) => check.id)

/* ── The probe. Runs in the page; must stay self-contained: no closures, no
 * imports. It reads layout and computed style, and changes nothing. ───────── */
export function probe() {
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
		if ((align === "center" || align === "-webkit-center") && count > 4) add("centred-paragraph", el, `${count} centred lines`)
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
	for (const el of [...doc.querySelectorAll("body *")].filter((node) => node.children.length >= 2 && node.children.length <= 4)) {
		const style = getComputedStyle(el)
		if (!style.display.includes("flex") || style.flexDirection.startsWith("column")) continue
		if (style.alignItems.includes("baseline")) continue
		if (!visible(el)) continue
		const sizes = [...el.children]
			// A filled or square child is a tile or a badge holding a letter, not a run of text.
			.filter((child) => visible(child) && textOnly(child) && (child.textContent ?? "").trim().length > 0 && !tile(child))
			.map((child) => ({ size: parseFloat(getComputedStyle(child).fontSize), lines: lines(child) }))
		if (sizes.length < 2 || sizes.length !== el.children.length || sizes.some((item) => item.lines > 1)) continue
		const all = sizes.map((item) => item.size)
		if (Math.max(...all) / Math.min(...all) >= 1.25) add("shared-baseline", el, `${Math.round(Math.max(...all))}px beside ${Math.round(Math.min(...all))}px, aligned ${style.alignItems}`)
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
	for (const el of doc.querySelectorAll("body *")) {
		let own = false
		for (const node of el.childNodes) if (node.nodeType === 3 && node.nodeValue.trim().length > 1) own = true
		if (!own || el.closest("svg, pre, code, [aria-hidden='true']") || !visible(el)) continue
		const range = doc.createRange()
		range.selectNodeContents(el)
		const ink = range.getBoundingClientRect()
		if (ink.width < 1) continue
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

	/* ── Shape: lines that structure the screen ──────────────────────────── */
	const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]))
	const FAINT = 1.1 // the themes' own hairline floor (HAIRLINE_VISIBILITY_FLOOR)
	for (const el of [...doc.querySelectorAll("body *")]) {
		if (/^(button|input|select|textarea|a|svg|path|img|video|canvas)$/i.test(el.tagName)) continue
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

	/* ── Colour ──────────────────────────────────────────────────────────── */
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
	if (share > 0.3) add("saturated-share", doc.body, `${Math.round(share * 100)}% of the first screen's surface is a saturated colour`)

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

	return {
		url: location.href,
		viewport: view,
		mode: doc.documentElement.classList.contains("dark") ? "dark" : "light",
		findings,
		counts,
		stats: {
			saturatedShare: Math.round(share * 100) / 100,
			mediaShare: Math.round((media / (COLS * ROWS)) * 100) / 100,
			typeSizes: [...typeSizes.keys()].sort((a, b) => a - b),
			controlHeights: [...controlHeights.keys()].sort((a, b) => a - b),
		},
	}
}

/** The probe as an expression any browser tool can evaluate. */
export const PROBE_SOURCE = `(${probe.toString()})()`

/* ── Accepted findings: what the brief or the user asked for on purpose. ──── */
const ACCEPT_FILE = join(".sable", "inspect.json")
export function readAccepted(root) {
	const file = join(root, ACCEPT_FILE)
	if (!existsSync(file)) return []
	const parsed = JSON.parse(readFileSync(file, "utf8"))
	return Array.isArray(parsed.accepted) ? parsed.accepted.filter((entry) => INSPECT_IDS.includes(entry?.check) && typeof entry.reason === "string") : []
}
export function accept(root, check, reason) {
	if (!INSPECT_IDS.includes(check)) throw new Error(`No check "${check}". Checks: ${INSPECT_IDS.join(", ")}.`)
	if (typeof reason !== "string" || reason.trim().length < 8) throw new Error("--reason must say whose direction this follows, in a sentence.")
	const accepted = readAccepted(root).filter((entry) => entry.check !== check)
	accepted.push({ check, reason: reason.trim(), date: new Date().toISOString().slice(0, 10) })
	const file = join(root, ACCEPT_FILE)
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(file, `${JSON.stringify({ schemaVersion: 1, accepted }, null, "\t")}\n`)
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
	const suggestions = []
	const kept = []
	for (const check of INSPECT_CHECKS) {
		const entry = byCheck.get(check.id)
		if (!entry) continue
		const record = { ...check, docs: `sable docs ${check.foundation}`, count: Math.max(entry.count, entry.items.length), items: entry.items }
		if (acceptedIds.has(check.id)) kept.push({ ...record, reason: acceptedIds.get(check.id).reason })
		else suggestions.push(record)
	}
	return {
		pages: results.map((result) => ({ url: result.url, viewport: result.viewport, mode: result.mode, stats: result.stats })),
		suggestions,
		accepted: kept,
		clear: INSPECT_CHECKS.filter((check) => !byCheck.has(check.id)).map((check) => check.id),
	}
}

export function render(summary) {
	const out = []
	const pages = summary.pages.map((page) => `${page.viewport?.width ?? "?"}px ${page.mode ?? ""}`.trim()).join(", ")
	out.push(`sable inspect — ${summary.pages[0]?.url ?? "no page"}${pages ? ` (${pages})` : ""}`)
	if (!summary.suggestions.length) out.push("", `No suggestions. ${summary.clear.length} checks found nothing to raise.`)
	else {
		out.push(
			"",
			`Suggestions — ${summary.suggestions.length}. Not failures: each is a foundation rule this screen departs from.`,
			"Fix what the brief did not ask for. Where the user's direction or a reference calls for it, keep it,",
			"record it with --accept, and tell the user what the rule would have done instead.",
		)
		for (const suggestion of summary.suggestions) {
			out.push("", `  ${suggestion.foundation} · ${suggestion.id} — ${suggestion.title}${suggestion.count > 1 ? ` (${suggestion.count})` : ""}`)
			for (const item of suggestion.items.slice(0, 4)) out.push(`      ${item.width ? `${item.width}px  ` : ""}${item.selector}${item.text ? `  "${item.text}"` : ""}${item.detail ? ` — ${item.detail}` : ""}`)
			if (suggestion.items.length > 4) out.push(`      … ${suggestion.items.length - 4} more: --json`)
			out.push(`      → ${suggestion.suggestion} (${suggestion.docs})`)
		}
	}
	if (summary.accepted.length) {
		out.push("", `Kept by direction — ${summary.accepted.length}. Recorded in .sable/inspect.json; not raised again.`)
		for (const kept of summary.accepted) out.push(`  ${kept.id} (${kept.count}): ${kept.reason}`)
	}
	const share = summary.pages[0]?.stats?.saturatedShare
	if (typeof share === "number") out.push("", `Saturated colour on the first screen: ${Math.round(share * 100)}%.`)
	// The widest page: the most a single screen asks a reader to tell apart.
	const most = (key) => Math.max(0, ...summary.pages.map((page) => page.stats?.[key]?.length ?? 0))
	if (summary.pages.some((page) => Array.isArray(page.stats?.typeSizes))) out.push(`Sizes in use on one screen: ${most("typeSizes")} font sizes, ${most("controlHeights")} control heights. Fewer reads as more ordered; --json lists them.`)
	out.push("", "Not measured here: whether it looks right. Hierarchy in greyscale, where the brand colour sits, and red or green used as a category. See sable docs craft-review.")
	return out.join("\n")
}

/* ── Driving a browser. Puppeteer or Playwright, whichever the project has. ── */
async function openBrowser(root) {
	const require = createRequire(join(root, "package.json"))
	const tried = []
	for (const name of ["puppeteer", "puppeteer-core", "playwright", "playwright-core"]) {
		let path
		try {
			path = require.resolve(name)
		} catch {
			tried.push(name)
			continue
		}
		const module = await import(`file://${path.replace(/\\/g, "/")}`)
		const library = module.default ?? module
		if (name.startsWith("puppeteer")) {
			const browser = await library.launch({ headless: true })
			return {
				name,
				close: () => browser.close(),
				async page({ width, height, mode }) {
					const page = await browser.newPage()
					await page.setViewport({ width, height })
					if (mode) await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: mode }])
					return {
						goto: (url) => page.goto(url, { waitUntil: "networkidle2", timeout: 45000 }),
						evaluate: (source) => page.evaluate(source),
						screenshot: (path, fullPage = true) => page.screenshot({ path, fullPage }), press: (key) => page.keyboard.press(key),
						close: () => page.close(),
					}
				},
			}
		}
		const browser = await library.chromium.launch()
		return {
			name,
			close: () => browser.close(),
			async page({ width, height, mode }) {
				const context = await browser.newContext({ viewport: { width, height }, ...(mode ? { colorScheme: mode } : {}) })
				const page = await context.newPage()
				return {
					goto: (url) => page.goto(url, { waitUntil: "networkidle", timeout: 45000 }),
					evaluate: (source) => page.evaluate(source),
					screenshot: (path, fullPage = true) => page.screenshot({ path, fullPage }), press: (key) => page.keyboard.press(key),
					close: () => context.close(),
				}
			},
		}
	}
	const error = new Error(`No browser library found in this project (tried ${tried.join(", ")}).`)
	error.code = "ERR_INSPECT_NO_BROWSER"
	throw error
}

/** Apply a colour mode the way Sable does: the class on <html>. */
const MODE_SOURCE = (mode) => `(() => { const root = document.documentElement; root.classList.toggle("dark", ${JSON.stringify(mode)} === "dark"); root.classList.toggle("light", ${JSON.stringify(mode)} === "light"); return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))) })()`
const GREY_SOURCE = `(() => { document.documentElement.style.filter = "grayscale(1)"; return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))) })()`

const UNGREY_SOURCE = `(() => { document.documentElement.style.filter = ""; return true })()`

/**
 * Probe a page at each width and mode. With `captures`, also save the set a
 * visual review needs: every width and mode full page, the first width in
 * greyscale, and the first width after three presses of Tab (the focus ring).
 */
export async function inspectUrl(root, url, { widths = [1280, 390], mode, grayscale, captures } = {}) {
	const browser = await openBrowser(root)
	const results = []
	const saved = []
	const modes = mode === "both" ? ["light", "dark"] : [mode]
	const dir = captures ? resolve(root, captures) : null
	if (dir) mkdirSync(dir, { recursive: true })
	const save = async (page, name, what, fullPage = true) => {
		await page.screenshot(join(dir, name), fullPage)
		saved.push({ file: join(captures, name).split("\\").join("/"), what })
	}
	try {
		for (const each of modes) {
			for (const width of widths) {
				const page = await browser.page({ width, height: width < 600 ? 844 : 800, mode: each })
				await page.goto(url)
				if (each) await page.evaluate(MODE_SOURCE(each))
				const result = await page.evaluate(PROBE_SOURCE)
				results.push(result)
				const first = width === widths[0]
				if (dir) {
					const stem = `${width}-${result.mode}`
					await save(page, `${stem}.png`, `${width}px, ${result.mode}, full page`)
					if (first) {
						await page.evaluate(GREY_SOURCE)
						await save(page, `${stem}-grey.png`, `${width}px, ${result.mode}, greyscale: is the primary action still findable?`)
						await page.evaluate(UNGREY_SOURCE)
						for (let i = 0; i < 3; i++) await page.press("Tab")
						await save(page, `${stem}-focus.png`, `${width}px, ${result.mode}, after three presses of Tab: is the focus ring visible?`, false)
					}
				}
				if (grayscale && first && each === modes[0]) {
					await page.evaluate(GREY_SOURCE)
					mkdirSync(dirname(resolve(root, grayscale)), { recursive: true })
					await page.screenshot(resolve(root, grayscale))
				}
				await page.close()
			}
		}
	} finally {
		await browser.close()
	}
	if (dir) writeFileSync(join(dir, "captures.json"), `${JSON.stringify({ url, captures: saved }, null, "\t")}\n`)
	return Object.assign(results, { captures: saved })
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
		"Not captured: hover and open states, and any route but this one. Capture those yourself.",
	].join("\n")
}

/* ── CLI ─────────────────────────────────────────────────────────────────── */
const VALUE_FLAGS = new Set(["--report", "--widths", "--mode", "--grayscale", "--captures", "--accept", "--reason", "--detail"])
const BOOLEAN_FLAGS = new Set(["--probe", "--list", "--json", "--dense", "--help"])

function parse(argv) {
	const flags = new Map()
	const positional = []
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i]
		if (VALUE_FLAGS.has(arg)) flags.set(arg, argv[++i])
		else if (BOOLEAN_FLAGS.has(arg)) flags.set(arg, true)
		else if (arg.startsWith("--")) throw Object.assign(new Error(`Unknown flag: ${arg}`), { code: "ERR_BAD_FLAG" })
		else positional.push(arg)
	}
	return { flags, positional }
}

async function main() {
	const root = process.cwd()
	const { flags, positional } = parse(process.argv.slice(2))
	const json = flags.has("--json")
	const emit = (type, data, text) => process.stdout.write(json ? `${JSON.stringify({ type, data }, null, flags.has("--dense") ? 0 : 1)}\n` : `${text}\n`)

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
			{ checks: INSPECT_CHECKS, accepted: readAccepted(root) },
			[
				"sable inspect <url> — measure a rendered page against the foundation rules lint cannot see.",
				"",
				...INSPECT_CHECKS.map((check) => `  ${check.id.padEnd(22)}${check.foundation.padEnd(12)}${check.title}`),
				"",
				"Add --captures <dir> to save the set a visual review needs: each width full page, greyscale,",
				"and the focus ring. --mode both when the product ships light and dark.",
				"",
				"Findings are suggestions, never failures. Needs Puppeteer or Playwright in the project;",
				"without one, evaluate `sable inspect --probe` in any browser tool and pass the JSON to --report.",
			].join("\n"),
		)
	}

	let results
	if (flags.has("--report")) {
		const parsed = JSON.parse(readFileSync(resolve(root, flags.get("--report")), "utf8"))
		results = Array.isArray(parsed) ? parsed : [parsed]
		if (results.some((result) => !result || !Array.isArray(result.findings))) throw Object.assign(new Error("--report needs the JSON the probe returned, or an array of them."), { code: "ERR_INSPECT_REPORT" })
	} else {
		const widths = (flags.get("--widths") ?? "1280,390").split(",").map((value) => Number(value.trim()))
		if (widths.some((width) => !Number.isInteger(width) || width < 240 || width > 4000)) throw Object.assign(new Error("--widths takes viewport widths in px, e.g. 1280,390."), { code: "ERR_BAD_FLAG" })
		const mode = flags.get("--mode")
		if (mode !== undefined && mode !== "light" && mode !== "dark" && mode !== "both") throw Object.assign(new Error("--mode is light, dark or both."), { code: "ERR_BAD_FLAG" })
		results = await inspectUrl(root, url, { widths, mode, grayscale: flags.get("--grayscale"), captures: flags.get("--captures") })
	}
	const summary = summarize(results, readAccepted(root))
	if (flags.get("--grayscale") && !flags.has("--report")) summary.grayscale = flags.get("--grayscale")
	if (results.captures?.length) summary.captures = results.captures
	emit("inspect", summary, `${render(summary)}${summary.captures ? `\n\n${renderCaptures(summary.captures)}` : ""}${summary.grayscale ? `\n\nGreyscale capture: ${summary.grayscale}. Look at it: the primary action and the focal point should still be findable.` : ""}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		const code = error.code && String(error.code).startsWith("ERR_") ? error.code : "ERR_INSPECT"
		const suggestions =
			code === "ERR_INSPECT_NO_BROWSER"
				? ["Install one: pnpm add -D puppeteer", "Or evaluate `sable inspect --probe` in the browser tool you have, save the JSON it returns, and run sable inspect --report <file.json>"]
				: ["sable inspect --list"]
		process.stderr.write(`${JSON.stringify({ type: "error", code, message: error.message, suggestions })}\n`)
		process.exitCode = 1
	})
}
