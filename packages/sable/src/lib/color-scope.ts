/**
 * A colour scope: Sable's semantic colours derived at run time from one colour
 * that arrives with the content, such as an album cover.
 *
 * A preset is authored; this is computed, for a seed nobody has seen. So every
 * pair is found by search rather than by formula: a token starts where it looks
 * right and its lightness moves until it measures right, on the rounded values
 * that reach the CSS. The search cannot run out of room, because the ground is
 * settled first and never left in the mid-tones where neither a light nor a
 * dark ink has contrast to spare (INK_FLOOR).
 *
 * Pure: no React, no DOM, the same output on a server as in a browser.
 */

import { parseHex } from "../components/color-field/color"
import type { BrandTextToken, MarkToken, SemanticToken } from "../themes/_contract"
import {
	contrastRatio,
	inkFor,
	labelContrast,
	linearRgbToOklch,
	maxChromaAt,
	type OklchColor,
	oklchToLinearRgb,
	srgbToLinear,
} from "../themes/contrast"

/**
 * A colour: hex (the `#` is optional), the `rgb`, `hsl`, `oklch`, `oklab` and
 * `color(srgb …)` functions, `black`, `white`, `gray`, or OKLCH channels (`l`
 * 0–1). Alpha is ignored. A `var()` or any other name cannot be read
 * without a browser and counts as no colour.
 */
export type ColorScopeInput = string | OklchColor

export type ColorScopeStrength = "ambient" | "tinted" | "flood"

/** The hues a scope keeps rather than takes from the seed. */
export type ColorScopeHue = "neutral" | keyof typeof STATUS

export interface ColorScopeOptions {
	/**
	 * Light or dark surfaces. `auto` follows the seed's own lightness, so a pale
	 * cover gives a light scope and a deep one a dark scope.
	 * @default "auto"
	 */
	mode?: "auto" | "light" | "dark"
	/**
	 * How much of the seed reaches the ground. `ambient`: a neutral that leans
	 * toward it. `tinted`: a clear tint. `flood`: the seed itself.
	 * @default "ambient"
	 */
	strength?: ColorScopeStrength
	/** A second colour from the same source, for `primary` and `ring`. Defaults to the seed. */
	accent?: ColorScopeInput | null
	/**
	 * Colours whose hue the scope should keep: `neutral` is what a grey seed
	 * falls back to, and the rest are status and category colours. The defaults
	 * are the Sable theme's; pass a preset's own where they differ.
	 */
	hues?: Partial<Record<ColorScopeHue, ColorScopeInput>>
}

export type ColorScopeToken = SemanticToken | MarkToken | BrandTextToken

export interface ColorScopeResult {
	/** The mode that was used. Put it on the element as a class. */
	mode: "light" | "dark"
	/** Every semantic colour token as an OKLCH value, without the `--`. */
	tokens: Record<ColorScopeToken, string>
	/**
	 * The custom properties to set on the scope's element. Beside the tokens it
	 * holds the `--scope-*` values that `[data-color-scope]` transitions, and
	 * clears the preset's hooks for derived surfaces so they follow the scope.
	 */
	vars: Record<`--${string}`, string>
}

/* ── Reading a colour ─────────────────────────────────────────────────────── */

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const KEYWORDS: Record<string, string> = { black: "000", white: "fff", gray: "808080", grey: "808080" }

const fromSrgb = (r: number, g: number, b: number) => linearRgbToOklch([srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)])

/** Read a colour into OKLCH, or null when it is not one this can read. */
export function parseScopeColor(input: ColorScopeInput | null | undefined): OklchColor | null {
	if (!input) return null
	if (typeof input === "object") {
		const { l, c, h } = input
		if (![l, c, h].every(Number.isFinite)) return null
		return { l: clamp(l, 0, 1), c: clamp(c, 0, 0.4), h: ((h % 360) + 360) % 360 }
	}
	const text = input.trim().toLowerCase()
	const hex = parseHex(KEYWORDS[text] ?? text)
	if (hex) return fromSrgb(hex.rgb.r / 255, hex.rgb.g / 255, hex.rgb.b / 255)

	const call = text.match(/^(rgba?|hsla?|oklch|oklab|color)\(([^()]*)\)$/)
	if (!call) return null
	const parts = call[2].split("/")[0].trim().split(/[\s,]+/)
	if (call[1] === "color" && parts.shift() !== "srgb") return null
	/** A channel, with a percentage read against `whole`. */
	const read = (i: number, whole: number) => {
		const part = parts[i] ?? ""
		if (part === "none") return 0
		const n = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?(%|deg|turn|rad)?$/.test(part) ? Number.parseFloat(part) : Number.NaN
		if (part.endsWith("%")) return (n / 100) * whole
		if (part.endsWith("turn")) return n * 360
		if (part.endsWith("rad")) return (n * 180) / Math.PI
		return n
	}
	let color: OklchColor
	if (call[1].startsWith("rgb")) color = fromSrgb(read(0, 255) / 255, read(1, 255) / 255, read(2, 255) / 255)
	else if (call[1] === "color") color = fromSrgb(read(0, 1), read(1, 1), read(2, 1))
	else if (call[1].startsWith("hsl")) {
		const [h, s, l] = [read(0, 360), clamp(read(1, 100) / 100, 0, 1), clamp(read(2, 100) / 100, 0, 1)]
		const channel = (n: number) => {
			const k = (((n + h / 30) % 12) + 12) % 12
			return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
		}
		color = fromSrgb(channel(0), channel(8), channel(4))
	} else if (call[1] === "oklch") color = { l: read(0, 1), c: read(1, 0.4), h: read(2, 360) }
	else {
		const [a, b] = [read(1, 0.4), read(2, 0.4)]
		color = { l: read(0, 1), c: Math.hypot(a, b), h: (Math.atan2(b, a) * 180) / Math.PI }
	}
	return parseScopeColor(color)
}

/* ── Deriving a scope ─────────────────────────────────────────────────────── */

/** Text on every surface; a little over AA so a browser's rounding cannot undo it. */
const TEXT_FLOOR = 4.55
/** Control edges and the focus ring, on every surface (WCAG 1.4.11 plus the same margin). */
const EDGE_FLOOR = 3.05
/** Marks owe visibility, not text contrast (MARK_TOKENS). */
const MARK_FLOOR = 2.05
/**
 * What the strongest ink must reach on every surface before a ground is
 * accepted. Above the text floor, so muted ink has somewhere quieter to sit
 * and a filled control has room to separate from the ground.
 */
const INK_FLOOR = 6

/**
 * How far `primary` stays from `foreground`, in OKLab, so a link or a text action
 * is not mistaken for the text beside it. About nine lightness steps, or the same
 * distance in chroma. The flood's narrowest ground leaves room for this much.
 */
const APART = 0.09

/** Below the first a seed's hue is noise and it counts as grey; above the second it counts in full. */
const GREY = { below: 0.012, full: 0.035 }

/** Seeds at least this light give a light scope in `auto`. */
const AUTO_SPLIT = 0.64

type Mode = "light" | "dark"

/** The ground per strength: its lightness (a band for flood), and how much chroma it may carry. */
const GROUND: Record<Mode, Record<ColorScopeStrength, { min: number; max: number; share: number; chroma: number }>> = {
	light: {
		ambient: { min: 0.972, max: 0.972, share: 0.25, chroma: 0.022 },
		tinted: { min: 0.925, max: 0.925, share: 0.5, chroma: 0.055 },
		flood: { min: 0.7, max: 1, share: 1, chroma: 0.17 },
	},
	dark: {
		ambient: { min: 0.185, max: 0.185, share: 0.25, chroma: 0.03 },
		tinted: { min: 0.27, max: 0.27, share: 0.5, chroma: 0.07 },
		flood: { min: 0.17, max: 0.45, share: 1, chroma: 0.17 },
	},
}

/** Lightness steps off the ground. Dark surfaces lighten as they rise. */
const STEPS: Record<Mode, { card: number; popover: number; muted: number; border: number; strong: number }> = {
	light: { card: 0.03, popover: 0.03, muted: -0.04, border: -0.1, strong: -0.17 },
	dark: { card: 0.035, popover: 0.055, muted: 0.07, border: 0.13, strong: 0.2 },
}

/** Status and category colours: hue and chroma, and the lightness each search starts from. */
const STATUS = {
	destructive: { c: 0.225, h: 24, light: 0.53, dark: 0.57 },
	success: { c: 0.17, h: 170, light: 0.45, dark: 0.78 },
	"tone-warning": { c: 0.16, h: 58, light: 0.45, dark: 0.82 },
	"tone-info": { c: 0.18, h: 245, light: 0.52, dark: 0.76 },
	"tone-1": { c: 0.24, h: 312, light: 0.43, dark: 0.7 },
	"tone-2": { c: 0.22, h: 285, light: 0.48, dark: 0.72 },
	"tone-3": { c: 0.17, h: 170, light: 0.45, dark: 0.78 },
} as const
const HAS_TEXT_TOKEN = ["destructive", "success", "tone-warning", "tone-info"] as const

/**
 * The values a scope eases between when its seed changes. Each has a registered
 * `--scope-<name>` in styles.css, because a browser can only interpolate a
 * custom property it knows is a colour (color-scope.test.tsx holds the two lists
 * together).
 */
export const COLOR_SCOPE_EASED = [
	"background",
	"foreground",
	"card",
	"popover",
	"muted",
	"muted-foreground",
	"border",
	"border-strong",
	"control-border",
	"ring",
	"primary",
	"primary-foreground",
] as const satisfies readonly SemanticToken[]

/** Roles that share another role's value, so they also ease with it. */
const SAME_AS: Partial<Record<ColorScopeToken, (typeof COLOR_SCOPE_EASED)[number]>> = {
	"card-foreground": "foreground",
	"popover-foreground": "foreground",
	secondary: "muted",
	"secondary-foreground": "foreground",
	accent: "muted",
	"accent-foreground": "foreground",
	input: "border",
	highlight: "primary",
	"highlight-foreground": "primary-foreground",
	sidebar: "background",
	"sidebar-foreground": "foreground",
	"sidebar-primary": "primary",
	"sidebar-primary-foreground": "primary-foreground",
	"sidebar-accent": "muted",
	"sidebar-accent-foreground": "foreground",
	"sidebar-border": "border",
	"sidebar-ring": "ring",
	// `primary` is already held to 4.5:1 on every surface of a scope.
	"primary-mark": "primary",
	"primary-text": "primary",
}

/**
 * Hooks a preset may set for the surfaces styles.css derives. They inherit as
 * finished colours of the page's theme, so a scope clears them and the
 * derivation runs again from the scope's own tokens.
 */
const CLEARED = [
	"theme-canvas",
	"theme-canvas-foreground",
	"theme-panel",
	"theme-panel-foreground",
	"theme-panel-raised",
	"theme-panel-field",
	"theme-panel-field-hover",
	"theme-hairline",
	"theme-hairline-strong",
	"theme-border-floating",
	"theme-field",
	"theme-field-border",
	"theme-field-hover",
	"theme-floating-edge",
	"theme-shell-ground",
	"theme-shadow-color",
	"theme-slider-grip",
	"primary-hover",
] as const

/** Where a search starts. Chroma may depend on the lightness the search has reached. */
interface Shade {
	l: number
	c: number | ((l: number) => number)
	h: number
}

/** A colour as it will be written: rounded, and inside sRGB so the browser never clips it. */
function swatch(l: number, c: number, h: number): OklchColor {
	const lightness = Math.round(clamp(l, 0, 1) * 1e3) / 1e3
	const hue = Math.round(h * 10) / 10
	return { l: lightness, c: Math.floor(Math.min(c, maxChromaAt(lightness, hue) * 0.98) * 1e4) / 1e4, h: hue }
}

// design-lint-disable-next-line inline-color -- this module's output is token values, the same as a theme file's; no component names them.
const write = ({ l, c, h }: OklchColor) => `oklch(${l} ${c} ${h})`
const linear = ({ l, c, h }: OklchColor) => oklchToLinearRgb(l, c, h)
const ratio = (a: OklchColor, b: OklchColor) => contrastRatio(linear(a), linear(b))
/** The distance between two colours in OKLab, lightness and chroma together. */
const distance = (a: OklchColor, b: OklchColor) =>
	Math.hypot(a.l - b.l, a.c * Math.cos((a.h * Math.PI) / 180) - b.c * Math.cos((b.h * Math.PI) / 180), a.c * Math.sin((a.h * Math.PI) / 180) - b.c * Math.sin((b.h * Math.PI) / 180))
const clears = (color: OklchColor, surfaces: readonly OklchColor[], floor: number) => surfaces.every((s) => ratio(color, s) >= floor)

/**
 * Derive a scope's tokens from a seed colour. Returns null when the seed is not
 * a colour (artwork still loading, an unreadable string), so the caller keeps
 * the theme.
 *
 * Held for every seed, strength and mode: 4.5:1 for `foreground` and
 * `muted-foreground` on background, card, popover and muted, for `primary` as
 * text on them, for each status `-text`, and for every label on its fill; 3:1
 * for `ring` and `control-border` on all four surfaces. `primary` is also held
 * visibly apart from `foreground`, by lightness or chroma. `border` and `input`
 * stay quiet dividers, as they are in every Sable theme.
 *
 * Results are remembered by value and shared: copy one before changing it. For a
 * grid of tiles that only lean toward their covers, use the
 * `sable-surface-ambient` utility instead, which derives nothing.
 */
export function deriveColorScope(seed: ColorScopeInput | null | undefined, options: ColorScopeOptions = {}): ColorScopeResult | null {
	const key = JSON.stringify([seed, options.strength, options.mode, options.accent, options.hues])
	let result = derived.get(key)
	if (result) derived.delete(key)
	else {
		const source = parseScopeColor(seed)
		if (!source) return null
		result = derive(source, options)
	}
	// Put back last, so the first entry is always the one unused for longest.
	derived.set(key, result)
	if (derived.size > REMEMBERED) derived.delete(derived.keys().next().value as string)
	return result
}

/**
 * Results by seed and options. A derivation is a few hundred contrast checks,
 * about a millisecond, and the same cover comes back on every screen it is on.
 */
const derived = new Map<string, ColorScopeResult>()
const REMEMBERED = 500

function derive(source: OklchColor, options: ColorScopeOptions): ColorScopeResult {
	const { strength = "ambient", hues = {} } = options
	const mode: Mode = options.mode === "light" || options.mode === "dark" ? options.mode : source.l >= AUTO_SPLIT ? "light" : "dark"
	const away = mode === "light" ? -1 : 1 // The direction ink lies in, from the ground.

	const givenNeutral = parseScopeColor(hues.neutral)
	const neutral = givenNeutral ? { c: Math.min(givenNeutral.c, 0.02), h: givenNeutral.h } : { c: 0.004, h: 264 }
	/** How far a colour counts as a colour: 0 for a grey, 1 for anything clearly tinted. */
	const colourful = (c: number) => clamp((c - GREY.below) / (GREY.full - GREY.below), 0, 1)
	const weight = colourful(source.c)
	const hue = weight > 0 ? source.h : neutral.h
	/** The seed's hue at up to `c` chroma; a grey seed gets the neutral's instead. */
	const tint = (l: number, c: number) => swatch(l, lerp(neutral.c, c, weight), hue)

	/* The ground. A flood outside its mode's band stops at the band's edge, but a
	   grey seed forced far into the other mode (a white cover, mode="dark") has no
	   colour to show there and would only be mid-grey, so it goes to the neutral
	   ground instead. */
	const band = GROUND[mode][strength]
	const groundChroma = Math.min(source.c * band.share, band.chroma)
	const strongest = swatch(mode === "light" ? 0 : 1, 0, 0)
	const step = STEPS[mode]
	const surfacesAt = (l: number) => ({
		background: tint(l, groundChroma),
		card: tint(Math.min(l + step.card, 0.995), groundChroma),
		popover: tint(Math.min(l + step.popover, 0.995), groundChroma),
		muted: tint(l + step.muted, groundChroma),
	})
	let ground = clamp(source.l, band.min, band.max)
	const overshoot = clamp((Math.abs(source.l - ground) - 0.2) / 0.2, 0, 1)
	if (strength === "flood") ground = lerp(ground, GROUND[mode].ambient.min, overshoot * (1 - weight))
	while (!clears(strongest, Object.values(surfacesAt(ground)), INK_FLOOR)) ground -= away * 0.005
	const surface = surfacesAt(ground)
	const all = Object.values(surface)
	const raised = [surface.background, surface.card]

	/** Move a colour away from the ground until it passes. Black and white always do. */
	const search = (color: Shade, passes: (candidate: OklchColor) => boolean) => {
		const at = (l: number) => swatch(l, typeof color.c === "number" ? color.c : color.c(l), color.h)
		const end = mode === "light" ? 0 : 1
		let l = clamp(color.l, 0, 1)
		let candidate = at(l)
		while (!passes(candidate) && l !== end) {
			l = clamp(l + away * 0.01, 0, 1)
			candidate = at(l)
		}
		return candidate
	}
	const ink = (l: number, c: number, floor: number) => {
		const start = tint(l, c)
		return search(start, (candidate) => clears(candidate, all, floor))
	}

	const labels = [tint(0.985, 0.008), tint(0.17, 0.03)]
	/** A fill that separates from `on`, and the label that reads on it. */
	const fills = (candidate: OklchColor, on: readonly OklchColor[], floor: number) => clears(candidate, on, floor) && labels.some((label) => labelContrast(label, candidate).reads)
	const fill = (color: Shade, on: readonly OklchColor[], floor: number) => {
		const found = search(color, (candidate) => fills(candidate, on, floor))
		return [found, inkFor(found, labels)] as const
	}

	// The accent: a grey one makes the primary action ink, as in the Sable theme.
	const accent = parseScopeColor(options.accent) ?? source
	const accentWeight = colourful(accent.c)
	// Held as a share of what the lightness allows: a pastel's own chroma, kept
	// while it is darkened into a button, reads as brown.
	const saturation = clamp(accent.c / Math.max(maxChromaAt(accent.l, accent.h), 0.001), 0, 1)
	const accentAt = (greyL: number): Shade => ({
		l: lerp(greyL, accent.l, accentWeight),
		c: (l) => lerp(neutral.c, Math.min(Math.max(accent.c, saturation * maxChromaAt(l, accent.h)), 0.2), accentWeight),
		h: accentWeight > 0 ? accent.h : neutral.h,
	})
	const action = accentAt(mode === "light" ? 0.17 : 0.97)
	let [primary] = fill(action, all, TEXT_FLOOR)
	let foreground = ink(mode === "light" ? 0.2 : 0.97, mode === "light" ? 0.04 : 0.015, INK_FLOOR)
	/* Both are searched for away from the ground, so on a deep flood, or for a seed
	   with little colour, they arrive at the same near-white or near-black. The
	   text then goes to the end of the scale, and the action comes back toward the
	   ground only as far as it must. */
	if (distance(primary, foreground) < APART) {
		foreground = tint(strongest.l, 0)
		for (let l = primary.l; distance(primary, foreground) < APART; ) {
			l -= away * 0.005
			const nearer = swatch(l, typeof action.c === "number" ? action.c : action.c(l), action.h)
			if (!fills(nearer, all, TEXT_FLOOR)) break
			primary = nearer
		}
	}
	const primaryForeground = inkFor(primary, labels)

	const values = {
		...surface,
		foreground,
		"muted-foreground": ink(mode === "light" ? 0.5 : 0.7, 0.045, TEXT_FLOOR),
		border: tint(ground + step.border, groundChroma),
		"border-strong": tint(ground + step.strong, groundChroma),
		"control-border": ink(mode === "light" ? 0.64 : 0.52, 0.04, EDGE_FLOOR),
		ring: search(accentAt(mode === "light" ? 0.6 : 0.58), (candidate) => clears(candidate, all, EDGE_FLOOR)),
		primary,
		"primary-foreground": primaryForeground,
		// A scrim darkens in either mode, so it does not follow the ground.
		overlay: tint(0.15, 0.025),
		"overlay-foreground": tint(0.985, 0.006),
	} as Record<ColorScopeToken, OklchColor>

	for (const name of Object.keys(STATUS) as (keyof typeof STATUS)[]) {
		const own = parseScopeColor(hues[name])
		const base = { c: own?.c ?? STATUS[name].c, h: own?.h ?? STATUS[name].h }
		// The three tones have no `-text` token: the same value is drawn as text.
		const isTone = !(HAS_TEXT_TOKEN as readonly string[]).includes(name)
		const [found, label] = fill({ ...base, l: STATUS[name][mode] }, isTone ? all : raised, isTone ? TEXT_FLOOR : EDGE_FLOOR)
		values[name] = found
		values[`${name}-foreground`] = label
		if (!isTone) {
			values[`${name}-text` as SemanticToken] = search({ ...base, l: mode === "light" ? STATUS[name].light : 0.76 }, (candidate) => clears(candidate, all, TEXT_FLOOR))
		}
		values[`${name}-mark`] = search({ ...base, l: mode === "light" ? 0.66 : 0.68 }, (candidate) => clears(candidate, raised, MARK_FLOOR))
	}
	for (const [name, same] of Object.entries(SAME_AS)) values[name as ColorScopeToken] = values[same]

	const tokens = {} as Record<ColorScopeToken, string>
	const vars: ColorScopeResult["vars"] = {}
	for (const name of COLOR_SCOPE_EASED) vars[`--scope-${name}`] = write(values[name])
	for (const name of Object.keys(values) as ColorScopeToken[]) {
		tokens[name] = write(values[name])
		const eased = (COLOR_SCOPE_EASED as readonly string[]).includes(name) ? name : SAME_AS[name]
		vars[`--${name}`] = eased ? `var(--scope-${eased})` : tokens[name]
	}
	for (const name of CLEARED) vars[`--${name}`] = "initial"
	// The Switch knob is white wherever white shows on the track, as in every
	// theme, and dark on the tracks a scope can make that are too light for it.
	const knobOn = (track: OklchColor) => write(ratio(swatch(0.99, 0, 0), track) >= EDGE_FLOOR ? swatch(0.99, 0, 0) : swatch(0.2, 0, 0))
	vars["--theme-switch-thumb"] = knobOn(values["control-border"])
	vars["--theme-switch-thumb-on"] = knobOn(primary)
	return { mode, tokens, vars }
}
