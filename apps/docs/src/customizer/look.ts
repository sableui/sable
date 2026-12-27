/**
 * A "look": a theme preset plus the global deltas a person dialed in on top of
 * it. Themes are starting points, not the unit of customization — every value
 * here becomes an ordinary Sable token override, so the exported CSS works in
 * any consuming app after its Sable imports.
 *
 * Most controls are continuous (0–100) rather than enumerated, because the
 * point is exploration: you move through the space and watch the whole system
 * respond, instead of choosing among four labels someone else picked.
 *
 * `lookDecls` is the single source of truth: the live preview applies exactly
 * these declarations (CustomizerProvider writes them into one CSSOM rule per
 * block), `toCss` prints them for a stylesheet, and the preset export snapshots
 * the page they produce. Everything the look sets is a preset token, so the
 * snapshot carries all of it (verify-presets.mjs compares the rendered page
 * before export and after import).
 */

import { GAMUT_SAFETY, NEUTRAL_TOKENS, type Oklch, type ResolvedTheme, formatOklch as formatRaw, hexToOklch, hueDelta, isNeutral, maxChroma, mix, parseColor, toGamut } from "./color"
import { STATUS_FILLS, fitFillToInk, inkFor, inkPolarity, labelContrast, markFor } from "@sableui/react/presets"
import { chartPalette } from "./chart-palette"
import { type FontEntry, findFont, googleFontsUrl, stackFor } from "./fonts"
import { SHADOW_STEPS, type ShadowLadder, type ShadowStyle, anchorLadder, definingDrop, densityFor, depthFactors, formatShadow, isFlat, recipeLadder, rotateLadder, scaleLadder, shadowInk, shadowToken } from "./shadow"

export type { ShadowStyle } from "./shadow"

export type ButtonShape = "theme" | "pill" | "match"
/** How text fields read: the preset's own, outlined on the card, or a filled borderless well. */
export type FieldStyle = "theme" | "outline" | "filled"
export type Motion = "off" | "snappy" | "default" | "relaxed"
export type IconSet = "reicon"
export type Neutrals = "theme" | "mono" | "warm" | "cool" | "brand"
export type PrimaryAction = "brand" | "neutral"
/**
 * How far the brand reaches into the rest of the palette.
 *   preset     — "Brand only": decorative tones become shades of the brand
 *   harmonize  — status colours (success, warning, destructive, info) lean a
 *                capped few degrees toward the brand hue, Material 3–style:
 *                red stays red, but every colour now shares an undertone
 *   analogous  — decorative tones are generated as neighbours of the brand
 *   triadic    — decorative tones are spaced around the wheel from the brand
 * The generated schemes also harmonize status colours.
 */
export type Palette = "preset" | "harmonize" | "analogous" | "triadic"

export interface Look {
	/** Quiet ↔ Bold, 0–100. null = the preset as shipped. */
	bold: number | null
	/** Compact ↔ Airy, 0–100. null = the preset as shipped. */
	airy: number | null
	/** Corners, 0 (square) – 100 (very round). null = the preset's ladder. */
	corners: number | null
	/** Depth, 0 (flat) – 100 (lifted). null = the preset's shadows as shipped. */
	depth: number | null
	/** The shape of a shadow: the preset's own, or a recipe (see shadow.ts). */
	shadows: ShadowStyle
	/**
	 * How far status colours lean toward the brand: 0 (as the preset ships) to
	 * 100 (the edge of each status's band). null = the palette's default.
	 */
	statusLean: number | null
	/**
	 * How far the generated palette's families (bg-blue-500 …) lean toward the
	 * brand, as a percent of the default lean: 0 keeps their own hues, 200
	 * doubles the pull. null = the preset's own (--theme-palette-harmony, else 1).
	 */
	harmony: number | null
	/** Brand hue in degrees, from the swatch strip. null = the preset's own colors. */
	hue: number | null
	/** An exact brand colour (hex), from the picker. Wins over `hue`. */
	brand: string | null
	palette: Palette
	primary: PrimaryAction
	neutrals: Neutrals
	buttons: ButtonShape
	fields: FieldStyle
	/** Primary font (body + interface): "theme" or a Google Fonts family. */
	sans: string
	/** Mono font: "theme" or a family. */
	mono: string
	/** Secondary font (headings + display): "theme" | "sans" (= primary) | a family. */
	display: string
	motion: Motion
	icons: IconSet
	/*
	 * Advanced anchors. Each is ONE number per domain — everything else in that
	 * domain is derived from it, so a rhythm can be retuned but not broken. A
	 * set anchor wins over the simple control for its domain; moving the simple
	 * control clears it (see Inspector). Lengths are rendered px.
	 */
	/** Body text size. Every type tier keeps its distance from body. */
	typeBase: number | null
	/** Type scale ratio: how far apart the tiers sit. */
	typeRatio: number | null
	/** Medium control height. The control ladder keeps its proportions. */
	controlBase: number | null
	/** Row padding. Gaps and the spacing unit follow proportionally. */
	spacingBase: number | null
	/** Medium radius. The radius ladder keeps its proportions and ceilings. */
	radiusBase: number | null
	/** Base duration in ms. Every duration scales with it. */
	motionBase: number | null
	/** Light angle in degrees (90 = overhead). Every shadow falls away from it, keeping its length. */
	shadowAngle: number | null
	/** The top shadow step's offset length in px; the ladder keeps its proportions. Wins over Depth's reach. */
	shadowDistance: number | null
	/** The top shadow step's blur in px; every drop takes the same blur-to-distance ratio. */
	shadowBlur: number | null
	/** The top shadow step's opacity in %, in light mode; every drop in both modes scales with it. Wins over Depth's strength. */
	shadowOpacity: number | null
}

export const DEFAULT_LOOK: Look = {
	bold: null,
	airy: null,
	corners: null,
	depth: null,
	shadows: "theme",
	statusLean: null,
	harmony: null,
	hue: null,
	brand: null,
	palette: "preset",
	primary: "brand",
	neutrals: "theme",
	buttons: "theme",
	fields: "theme",
	sans: "theme",
	mono: "theme",
	display: "theme",
	motion: "default",
	icons: "reicon",
	typeBase: null,
	typeRatio: null,
	controlBase: null,
	spacingBase: null,
	radiusBase: null,
	motionBase: null,
	shadowAngle: null,
	shadowDistance: null,
	shadowBlur: null,
	shadowOpacity: null,
}

/** The anchor fields — the numeric keys the URL decoder must accept. */
export const ANCHOR_KEYS = ["typeBase", "typeRatio", "controlBase", "spacingBase", "radiusBase", "motionBase", "shadowAngle", "shadowDistance", "shadowBlur", "shadowOpacity"] as const

export const MOTION_SCALE: Record<Motion, number> = { off: 0, snappy: 0.7, default: 1, relaxed: 1.4 }

/** The catalog entries a look uses — what its Google Fonts <link> must load. */
export function fontsInUse(look: Look): FontEntry[] {
	const out: FontEntry[] = []
	for (const family of [look.sans, look.display, look.mono]) {
		if (family === "theme" || family === "sans") continue
		const entry = findFont(family)
		if (entry && !out.includes(entry)) out.push(entry)
	}
	return out
}

/** The brand strip: 24 hue stops, like a swatch book rather than a color wheel. */
export const HUE_STOPS = Array.from({ length: 24 }, (_, i) => i * 15)

export const RADIUS_STEPS = ["xs", "sm", "md", "lg", "xl"] as const
export const CONTROL_STEPS = ["xs", "sm", "md", "cta", "lg"] as const

/** Every paired type tier that reads a `--type-<tier>-size` override. */
export const TYPE_SIZE_TIERS = [
	"display-4xl", "display-3xl", "display-2xl", "display-xl", "display-lg",
	"heading-1", "heading-2", "heading-3", "heading-4",
	"title-lg", "title-sm",
	"body-lg", "body-md", "body-sm", "body-xs",
	"label-lg", "label-md", "label-sm", "label-xs", "caption", "overline",
	"num-2xl", "num-xl", "num-lg", "num-md", "num-sm",
	"mono-xl", "mono-lg", "mono-md", "mono-caption", "mono-sm",
] as const

/** styles.css fallbacks for tiers a theme does not declare (read from the sheet). */
export const TYPE_SIZE_FALLBACK: Record<string, string> = {
	"title-lg": "1rem", "title-sm": "0.875rem",
	"body-lg": "1.0625rem", "body-md": "0.9375rem", "body-sm": "0.8125rem", "body-xs": "0.75rem",
	"label-lg": "0.875rem", "label-md": "0.75rem", "label-sm": "0.6875rem", "label-xs": "0.6875rem",
	caption: "0.75rem", overline: "0.75rem",
	"num-2xl": "2.5rem", "num-xl": "1.75rem", "num-lg": "1.25rem", "num-md": "0.9375rem", "num-sm": "0.8125rem",
	"mono-xl": "1.75rem", "mono-lg": "1.25rem", "mono-md": "0.8125rem", "mono-caption": "0.75rem", "mono-sm": "0.6875rem",
}

/** Tiers whose styles.css fallback is another tier's token, so they track a preset that sets it (Prism's 16px body). */
const TYPE_SIZE_FOLLOWS: Partial<Record<string, string>> = { "num-md": "body-md", "num-sm": "body-sm" }

/** A tier's size under the preset: its own token, the tier it follows, then the sheet's fallback. */
const presetTypeSize = (base: ThemeBase, tier: string): string | undefined =>
	base.typeSize[tier] || base.typeSize[TYPE_SIZE_FOLLOWS[tier] ?? ""] || TYPE_SIZE_FALLBACK[tier]

/** The active preset's own values, read before any override applies. */
export interface ThemeBase {
	radius: Record<string, string>
	typeSize: Record<string, string>
	control: Record<string, string>
	colors: ResolvedTheme | null
	/** Root font size in px, to turn rem tokens into the px the anchors use. */
	rootPx: number
	/** The preset's base duration in ms at motion scale 1. */
	motionBaseMs: number
	/** The preset's shadow ladder per mode, as the browser resolves it. */
	shadows: { light: ShadowLadder; dark: ShadowLadder } | null
	/**
	 * The preset's rhythm inputs (styles.css → Vertical rhythm): its
	 * --theme-leading-scale, the --type-base the page scale is built on, and
	 * body's own leading. Compact ↔ Airy and the step anchor are written
	 * through the preset's own hooks, computed from these, so the export
	 * carries them (see rhythmDecls).
	 */
	rhythm: { leadingScale: number; typeBase: number; bodyLeading: number }
}

export const DEFAULT_RHYTHM: ThemeBase["rhythm"] = { leadingScale: 1, typeBase: 16, bodyLeading: 1.55 }

/** A length token in rendered px. */
export function toPx(value: string | undefined, rootPx: number): number | null {
	const m = value?.trim().match(/^(-?[\d.]+)(px|rem|em)$/)
	if (!m) return null
	return Number(m[1]) * (m[2] === "px" ? 1 : rootPx)
}

/** How far above body a heading tier sits, as a per-step ratio — the preset's own. */
export function presetTypeRatio(base: ThemeBase): number {
	const body = toPx(base.typeSize["body-md"] || TYPE_SIZE_FALLBACK["body-md"], base.rootPx)
	const h1 = toPx(base.typeSize["heading-1"], base.rootPx)
	if (!body || !h1 || h1 <= body) return 1.25
	// Heading 1 sits four steps above body on a conventional modular scale.
	return Math.round((h1 / body) ** (1 / 4) * 100) / 100
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Piecewise: 0 → lo, 0.5 → 1 (the preset), 1 → hi. */
const around1 = (t: number, lo: number, hi: number) => (t < 0.5 ? lerp(lo, 1, t / 0.5) : lerp(1, hi, (t - 0.5) / 0.5))
const round = (n: number, step = 0.001) => Math.round(n / step) * step

/**
 * Every colour this file writes goes through here. Generated colours are built
 * in gamut already; this also catches the derived ones (a harmonized status
 * colour, a border mixed toward the ink, a dark-mode lift of an exact brand),
 * which can step outside sRGB and would otherwise be clipped by the browser
 * into a different colour than the export describes.
 */
const formatOklch = (color: Oklch) => formatRaw(toGamut(color))

/** The chroma we asked for, or as much as sRGB can show at this l/h — whichever is less. */
const fitChroma = (l: number, c: number, h: number) => Math.min(c, maxChroma(l, h) * GAMUT_SAFETY)

function scaleLength(value: string, factor: number): string {
	const m = value.trim().match(/^(-?[\d.]+)(px|rem|em)$/)
	if (!m) return `calc(${value} * ${factor.toFixed(3)})`
	return `${round(Number(m[1]) * factor, m[2] === "px" ? 0.5 : 0.001)}${m[2]}`
}


/**
 * A brand color tuned per mode so the primary fill holds contrast in both.
 * Chroma is a ceiling, not a constant: at a fixed lightness sRGB holds far less
 * chroma for cyan and blue than for red, so a fixed 0.17 put 10 of the 24 strip
 * stops outside the gamut and the browser clipped them — the strip's saturation
 * went uneven and the picked brand was not the one painted.
 */
export function brandColor(hue: number, mode: "light" | "dark"): Oklch {
	// Yellows and limes are only vivid when light; push them up so they stay
	// saturated, and let the foreground flip to dark ink instead.
	const yellowish = hue >= 70 && hue <= 125
	const target = yellowish ? 0.16 : 0.17
	const l = mode === "light" ? (yellowish ? 0.8 : 0.56) : yellowish ? 0.84 : 0.72
	return { l, c: fitChroma(l, target, hue), h: hue, a: 1 }
}

/** The brand as picked — an exact hex, else the strip's hue — or null for the preset. */
export function brandSource(look: Look): Oklch | null {
	if (look.brand) {
		const parsed = hexToOklch(look.brand)
		if (parsed) return parsed
	}
	return look.hue == null ? null : brandColor(look.hue, "light")
}

/**
 * The brand for one mode. An exact colour is used as picked in light mode;
 * dark mode lifts it to a lightness that holds against a near-black page,
 * keeping its hue and chroma, so a deep navy stays navy instead of vanishing.
 */
export function brandFor(look: Look, mode: "light" | "dark"): Oklch | null {
	if (!look.brand) return look.hue == null ? null : brandColor(look.hue, mode)
	const src = brandSource(look)
	if (!src) return null
	const c = Math.min(src.c, 0.25)
	if (mode === "light") return toGamut({ ...src, c })
	// The lift keeps chroma the darker colour could hold; a lighter one may not.
	const l = Math.min(0.88, Math.max(src.l, 0.7))
	return { ...src, l, c: fitChroma(l, c, src.h) }
}

/** Text-safe tone at a given hue: legible as text on the page, vivid as a fill. */
function toneAt(h: number, c: number, mode: "light" | "dark"): Oklch {
	const hue = ((h % 360) + 360) % 360
	const yellowish = hue >= 70 && hue <= 125
	const l = mode === "light" ? (yellowish ? 0.62 : 0.55) : yellowish ? 0.82 : 0.74
	return { l, c: fitChroma(l, Math.min(Math.max(c, 0.11), 0.17), hue), h: hue, a: 1 }
}

/**
 * Material 3's harmonize: rotate toward the brand by half the gap, at most 15°.
 * Decorative tones pass a stronger pull. Status colours lean by their own
 * rule instead (see leanStatus).
 */
function harmonize(color: Oklch, brandHue: number, amount = 0.5, cap = 15): Oklch {
	const delta = hueDelta(color.h, brandHue)
	const rotate = Math.sign(delta) * Math.min(Math.abs(delta) * amount, cap)
	return { ...color, h: (color.h + rotate + 360) % 360 }
}

/*
 * Status colours lean toward the brand only as far as their meaning survives.
 * Each has a hue band: the span the shipped presets already use for it (Ember's
 * crimson destructive at 7° to Sable's 25°; Ember's orange warning at 52° to
 * Prism's gold at 87°; success 159–173°), widened a little at each end. Every
 * hue in a band still reads as error, caution, done or information. Success stops at 175°:
 * past it, a blue brand pulled success into teal, which reads as info. A status moves from the
 * preset's hue toward the point of its band nearest the brand, by the lean.
 *
 * Info is a status here, not a decorative tone. It names a state ("Informational
 * state", with its own `-text`), and it used to be generated like tones 1–3: Brand
 * only painted it the brand (a green brand made info green, which reads as
 * success) and the schemes spun it anywhere on the wheel. Its band is the blues
 * every preset ships it in (Sable 235–250°, Prism 259°).
 */
export type StatusToken = "destructive" | "tone-warning" | "success" | "tone-info"
export const STATUS_TOKENS: readonly StatusToken[] = ["destructive", "tone-warning", "success", "tone-info"]
export const STATUS_BANDS: Record<StatusToken, readonly [number, number]> = {
	destructive: [5, 30],
	"tone-warning": [50, 90],
	success: [140, 175],
	"tone-info": [205, 265],
}
/**
 * Warning and destructive sit ~30° apart, so a brand between them (a red-orange)
 * pulls them into each other. Destructive holds; warning gives way, because a
 * warning mistaken for an error is the worse confusion.
 */
const WARNING_GAP = 30
/**
 * The least chroma a status may take when it follows a muted brand, so a dusty
 * brand never turns destructive brown or pink, or warning into mud. A preset
 * that ships its status quieter than this keeps its own.
 */
const STATUS_CHROMA_FLOOR: Record<StatusToken, number> = { destructive: 0.14, "tone-warning": 0.1, success: 0.08, "tone-info": 0.08 }
/**
 * How much of the lean chroma follows. Hue carries the family resemblance;
 * following a muted brand's saturation one-for-one drained status to its floor
 * (Sable's dark success, 0.205 → 0.10), and status has to stay louder than the
 * brand it sits beside. Half the move keeps the resemblance and the signal.
 */
const STATUS_CHROMA_FOLLOW = 0.5
/**
 * How far status leans when the look does not say (0–100). Brand only leans
 * furthest, since a family resemblance is that palette's whole point; the
 * schemes, which already bring their own hues, lean less.
 */
export const DEFAULT_STATUS_LEAN: Record<Palette, number> = { preset: 65, harmonize: 50, analogous: 40, triadic: 40 }

const norm360 = (x: number) => ((x % 360) + 360) % 360

/**
 * A status's band for one colour. Warning's top edge depends on lightness: a
 * light amber reads as caution right up to gold (Prism ships 87°), but a deep
 * one past ~75° is olive, and olive reads as nothing. And a preset hue outside
 * its band widens it: the lean starts from the preset and must never pull a
 * status away from the brand just to get back inside.
 */
function bandFor(token: StatusToken, color: Oklch): [number, number] {
	let [lo, hi] = STATUS_BANDS[token]
	if (token === "tone-warning") hi = 75 + (hi - 75) * Math.min(1, Math.max(0, (color.l - 0.5) / 0.25))
	if (hueDelta(lo, color.h) < 0 && hueDelta(color.h, lo) < 90) lo = norm360(color.h)
	if (hueDelta(color.h, hi) < 0 && hueDelta(hi, color.h) < 90) hi = norm360(color.h)
	return [lo, hi]
}

/** The hue in the band nearest `hue`, around the wheel. */
function nearestInBand(hue: number, [lo, hi]: readonly [number, number]): number {
	if (hueDelta(lo, hue) >= 0 && hueDelta(hue, hi) >= 0) return norm360(hue)
	return Math.abs(hueDelta(hue, lo)) <= Math.abs(hueDelta(hue, hi)) ? lo : hi
}

const inBand = (hue: number, [lo, hi]: readonly [number, number]) => hueDelta(lo, hue) >= 0 && hueDelta(hue, hi) >= 0

/**
 * Where a status leans to: the point of its band nearest the brand, but never
 * onto the brand's own hue when the band has room to stand off. A green brand
 * leaned success to within 10° of itself, so the success badge, the highlight
 * and every primary button were one green; a status that looks like the brand
 * stops reading as a status. Held STATUS_CLEARANCE away when the band allows.
 */
function leanTarget(brandHue: number, band: readonly [number, number]): number {
	const target = nearestInBand(brandHue, band)
	if (Math.abs(hueDelta(target, brandHue)) >= STATUS_CLEARANCE) return target
	const options = [norm360(brandHue + STATUS_CLEARANCE), norm360(brandHue - STATUS_CLEARANCE)].filter((h) => inBand(h, band))
	if (!options.length) return target
	return options.reduce((a, b) => (Math.abs(hueDelta(target, a)) <= Math.abs(hueDelta(target, b)) ? a : b))
}

/** How saturated a colour is for its lightness and hue: chroma over the most sRGB allows there. */
function relativeChroma(color: Oklch): number {
	const max = maxChroma(color.l, color.h)
	return max > 0 ? Math.min(1, color.c / max) : 0
}

/**
 * Each status as this look paints it, in one mode. Hue moves from the preset's
 * toward the brand by `lean` (0–1), stopping at the status's band; chroma moves
 * toward the brand's own saturation by half that (STATUS_CHROMA_FOLLOW), above
 * the floor.
 * Lightness stays the preset's: statusFill and textOn refit the labels.
 */
export function leanStatus(resolved: Partial<Record<string, Oklch>>, brandHue: number, source: Oklch, lean: number): Partial<Record<StatusToken, Oklch>> {
	const t = Math.min(1, Math.max(0, lean))
	const brandRel = relativeChroma(source)
	const out: Partial<Record<StatusToken, Oklch>> = {}
	for (const token of STATUS_TOKENS) {
		const value = resolved[token]
		if (!value) continue
		const target = leanTarget(brandHue, bandFor(token, value))
		const h = norm360(value.h + hueDelta(value.h, target) * t)
		const max = maxChroma(value.l, h)
		const rel = relativeChroma(value)
		const wanted = (rel + (brandRel - rel) * t * STATUS_CHROMA_FOLLOW) * max
		const floor = Math.min(value.c, STATUS_CHROMA_FLOOR[token])
		out[token] = { ...value, h, c: Math.min(max * GAMUT_SAFETY, Math.max(floor, wanted)) }
	}
	// The gap a preset ships is its own call (Ember's is 27°): hold the lean to
	// that, never demand more of it than the preset itself does.
	const destructive = out.destructive
	const warning = out["tone-warning"]
	const shipped = resolved.destructive && resolved["tone-warning"] ? hueDelta(resolved.destructive.h, resolved["tone-warning"].h) : WARNING_GAP
	const gap = Math.min(WARNING_GAP, Math.max(0, shipped))
	if (destructive && warning && hueDelta(destructive.h, warning.h) < gap) {
		const h = norm360(destructive.h + gap)
		out["tone-warning"] = { ...warning, h, c: Math.min(warning.c, maxChroma(warning.l, h) * GAMUT_SAFETY) }
	}
	return out
}

/** The lean a look uses, 0–1: its own, or the palette's default. */
export function statusLeanFor(look: Look): number {
	return (look.statusLean ?? DEFAULT_STATUS_LEAN[look.palette]) / 100
}

/**
 * Keep a decorative hue out of the status colours' territory. A generated
 * decorative tone that lands within ~25° of destructive red reads as an error;
 * one near success green reads as a confirmation. Push it to the near edge of
 * the exclusion zone so it stays as close to its scheme position as it can.
 */
const STATUS_CLEARANCE = 25
function clearOfStatus(hue: number, statusHues: readonly number[]): number {
	const norm = (x: number) => ((x % 360) + 360) % 360
	const clear = (x: number) => statusHues.every((s) => Math.abs(hueDelta(s, x)) >= STATUS_CLEARANCE)
	// Search outward from the scheme position for the nearest clear hue. A push
	// away from one status colour can land on the next when two sit close
	// together (warning and destructive are ~30° apart), so test them all.
	for (let step = 0; step <= 180; step += 3) {
		if (clear(norm(hue + step))) return norm(hue + step)
		if (clear(norm(hue - step))) return norm(hue - step)
	}
	return norm(hue)
}

const DECORATIVE_TONES = ["tone-1", "tone-2", "tone-3"] as const

/**
 * Brand-only steps: one family, three roles a chart or a set of tags can tell
 * apart — a deep brand, a lighter and more vivid neighbour a short turn along
 * the wheel, and a soft muted sibling. They used to be an even 0.08 lightness
 * ramp at one hue, and side by side tones 1–3 read as the same colour twice.
 */
const MONO_STEPS: Record<string, { dl: number; dh: number; c: number }> = {
	"tone-1": { dl: -0.1, dh: 0, c: 1 },
	"tone-2": { dl: 0.06, dh: 22, c: 1 },
	"tone-3": { dl: 0.16, dh: -14, c: 0.45 },
}

function monoTone(brand: Oklch, step: { dl: number; dh: number; c: number }, mode: "light" | "dark", statusHues: readonly number[]): Oklch {
	// A turned sibling keeps clear of the status hues, so a green brand's
	// neighbour never lands on success; the brand step itself stays the brand.
	const h = step.dh ? clearOfStatus(brand.h + step.dh, statusHues) : brand.h
	const base = toneAt(h, brand.c, mode)
	// Dark mode reads lighter tones as the "front", so the ladder flips.
	const dl = mode === "light" ? step.dl : -step.dl
	const l = Math.min(0.9, Math.max(0.3, base.l + dl))
	return { ...base, l, c: fitChroma(l, base.c * step.c, base.h) }
}

/** Hue offsets from the brand for each decorative tone. Info is a status: it leans, it is not generated. */
const SCHEMES: Record<"analogous" | "triadic", Record<string, number>> = {
	analogous: { "tone-1": -30, "tone-2": 60, "tone-3": -60 },
	triadic: { "tone-1": -120, "tone-2": 180, "tone-3": 60 },
}

/** The two label inks, carrying the fill's hue. */
const inksAt = (h: number): Oklch[] => [{ l: 0.985, c: 0.01, h, a: 1 }, { l: 0.2, c: 0.03, h, a: 1 }]

/**
 * Ink for a fill the look does not move (an accent, a tone): measured, not a
 * lightness cut — the ink that clears the WCAG ratio and the perceptual floor
 * (contrast.ts, "Labels on fills").
 */
export function inkOn(fill: Oklch): Oklch {
	return inkFor(fill, inksAt(fill.h))
}

/**
 * The brand as a labelled fill — primary, highlight, the sidebar's active item.
 * Which ink is decided once, on the brand as picked, and each mode's fill moves
 * to meet it. Deciding per mode was the bug: dark mode lifts a red to 72%,
 * where white fails the ratio and dark ink reads muddy, and the nearest way
 * out flipped the label dark. Ember's hand fix, as the rule: a brand that
 * takes white keeps it, and its dark fill comes down to where white reads.
 */
export function brandFill(look: Look, mode: "light" | "dark"): { fill: Oklch; ink: Oklch } | null {
	const brand = brandFor(look, mode)
	const source = brandSource(look)
	if (!brand || !source) return null
	const polarity = inkPolarity(source, inksAt(source.h))
	const ink = { ...polarity, h: brand.h }
	// A lift gives up chroma the lighter colour cannot hold; coming back down
	// may take it back (up to the cap brandFor applies). Gamut is held either way.
	// Gamut first: clipping chroma after the fit moves luminance off the measured pair.
	const fitted = fitFillToInk(toGamut({ ...brand, c: Math.max(brand.c, Math.min(source.c, 0.25)) }), ink)
	return { fill: toGamut(fitted), ink }
}

/**
 * A status fill and its label: the fill moves until the label reads. `ink` is the
 * preset's own label when it has one; a generated tone takes the mode's ink.
 * The colour drawn on the page is a separate token (`-text`, see toneDecls).
 */
function statusFill(fill: Oklch, mode: "light" | "dark", ink?: Oklch): { fill: Oklch; ink: Oklch } {
	const label = ink ?? inksAt(fill.h)[mode === "dark" ? 1 : 0]
	return { fill: toGamut(fitFillToInk(toGamut(fill), label)), ink: label }
}

/**
 * A colour drawn as text on the look's surfaces: lightness moves away from the
 * page (up in dark mode, down in light) until it clears 4.5:1 on every opaque
 * surface it may sit on. Tinted presets (Prism, Poppy) have muted wells a
 * generated tone was never measured against.
 */
function textOn(color: Oklch, surfaces: (Oklch | undefined)[], mode: "light" | "dark"): Oklch {
	const opaque = surfaces.filter((s): s is Oklch => !!s && s.a >= 0.999)
	const step = mode === "dark" ? 0.005 : -0.005
	let out = toGamut(color)
	for (let i = 0; i < 120 && !opaque.every((s) => labelContrast(out, s).ratio >= 4.6); i++) {
		const l = Math.min(0.98, Math.max(0.05, out.l + step))
		out = { ...out, l, c: fitChroma(l, color.c, color.h) }
	}
	return out
}

const isStatus = (token: string) => (STATUS_FILLS as readonly string[]).includes(token)

/**
 * A generated tone and its label: a status tone is fitted, a decorative one only
 * inked. A status tone also writes its `-text`, the text-safe tone at its hue,
 * since text-tone-info reads that and not the fill.
 */
function toneDecls(token: string, tone: Oklch, mode: "light" | "dark", surfaces: (Oklch | undefined)[]): string[] {
	if (!isStatus(token)) return [`--${token}: ${formatOklch(tone)};`, `--${token}-foreground: ${formatOklch(inkOn(tone))};`, markDecl(token, tone, mode, surfaces)]
	const pair = statusFill(tone, mode)
	return [
		`--${token}: ${formatOklch(pair.fill)};`,
		`--${token}-foreground: ${formatOklch(pair.ink)};`,
		`--${token}-text: ${formatOklch(textOn(toneAt(tone.h, tone.c, mode), surfaces, mode))};`,
		markDecl(token, pair.fill, mode, surfaces),
	]
}

/**
 * A tone's mark: the same hue at graphic strength, for meters, dots, charts and
 * soft tints. Every bundled preset tunes its own `--theme-*-mark`, so a look that
 * moves a tone must move its mark too, or the meters keep the preset's old hue.
 * Held against the page and the card, the surfaces a mark sits on.
 */
function markDecl(token: string, fill: Oklch, mode: "light" | "dark", surfaces: (Oklch | undefined)[]): string {
	const page = surfaces.slice(0, 2).filter((s): s is Oklch => !!s && s.a >= 0.999)
	return `--theme-${token}-mark: ${formatOklch(toGamut(markFor(fill, mode, page)))};`
}

const NEUTRAL_TINT: Record<Exclude<Neutrals, "theme">, { c: number; h: number | "brand" }> = {
	mono: { c: 0, h: 0 },
	warm: { c: 0.012, h: 70 },
	cool: { c: 0.012, h: 255 },
	brand: { c: 0.016, h: "brand" },
}

function tint(color: Oklch, neutrals: Exclude<Neutrals, "theme">, hue: number | null | undefined): Oklch {
	const spec = NEUTRAL_TINT[neutrals]
	const h = spec.h === "brand" ? (hue ?? color.h) : spec.h
	// Chroma tapers toward black and white, where a tint reads as a cast.
	const taper = Math.sin(Math.PI * Math.min(1, Math.max(0, color.l)))
	return { ...color, c: spec.c * (0.35 + 0.65 * taper), h }
}

/** Colors that differ per mode, for one mode. */
function colorDecls(look: Look, base: ThemeBase, mode: "light" | "dark"): string[] {
	const resolved = base.colors?.[mode]
	const out: string[] = []
	if (!resolved) return out
	const brandHue = brandSource(look)?.h ?? null

	if (look.neutrals !== "theme") {
		for (const token of NEUTRAL_TOKENS) {
			const value = resolved[token]
			if (value && isNeutral(value)) out.push(`--${token}: ${formatOklch(tint(value, look.neutrals, brandHue))};`)
		}
	}

	// Quiet ↔ Bold, color half: edges soften toward the surface or firm toward
	// the ink. A quiet look leans on space; a bold one draws its boundaries.
	if (look.bold != null) {
		const t = look.bold / 100
		const bg = resolved.background
		const fg = resolved.foreground
		for (const token of ["border", "border-strong", "input"] as const) {
			const value = resolved[token]
			if (!value || !bg || !fg) continue
			const shifted = t < 0.5 ? mix(value, { ...bg, a: value.a }, (0.5 - t) * 1.1) : mix(value, { ...fg, a: value.a }, (t - 0.5) * 0.5)
			const tinted = look.neutrals !== "theme" && isNeutral(shifted) ? tint(shifted, look.neutrals, brandHue) : shifted
			out.push(`--${token}: ${formatOklch(tinted)};`)
		}
	}

	const brand = brandFor(look, mode)
	const labelled = brandFill(look, mode)

	// Neutral is the inverted neutral, as Sable's own preset draws it: the ink as
	// the fill, the page as its label. Writing nothing left a coloured preset's
	// primary in place, so Ember stayed red under a control that said Neutral.
	if (look.primary === "neutral" && resolved.foreground && resolved.background) {
		const asLooked = (value: Oklch) => (look.neutrals !== "theme" && isNeutral(value) ? tint(value, look.neutrals, brandHue) : value)
		out.push(`--primary: ${formatOklch(asLooked(resolved.foreground))};`, `--primary-foreground: ${formatOklch(asLooked(resolved.background))};`)
		// The art keys off the brand, which is no longer the primary.
		const artBrand = labelled?.fill ?? resolved.primary
		if (artBrand) out.push(`--theme-art-brand: ${formatOklch(artBrand)};`)
	}

	if (brand && labelled) {
		// The brand as picked marks focus; as a labelled fill it may sit lower.
		const ring = formatOklch(brand)
		const ink = formatOklch(labelled.ink)
		const fill = formatOklch(labelled.fill)
		if (look.primary === "brand") out.push(`--primary: ${fill};`, `--primary-foreground: ${ink};`)
		// A preset whose selection colour is a colour, not a tinted neutral
		// (Meridian's orange accent: pressed toggles, selected tabs), carries its
		// brand there too, so it follows the brand at its own depth. Neutral
		// accents are the Neutrals control's job, above.
		for (const token of ["accent", "sidebar-accent"] as const) {
			const value = resolved[token]
			if (!value || isNeutral(value)) continue
			const hued = { ...value, h: brand.h, c: fitChroma(value.l, value.c, brand.h) }
			out.push(`--${token}: ${formatOklch(hued)};`, `--${token}-foreground: ${formatOklch(inkOn(hued))};`)
		}
		out.push(
			`--ring: ${ring};`,
			`--highlight: ${fill};`,
			`--highlight-foreground: ${ink};`,
			`--sidebar-primary: ${fill};`,
			`--sidebar-primary-foreground: ${ink};`,
			`--sidebar-ring: ${ring};`,
		)
		// Bold looks let the brand reach selection fills, not just the primary.
		if (look.bold != null && look.bold > 60 && resolved.accent && resolved.background) {
			const strength = ((look.bold - 60) / 40) * 0.22
			const acc = mix(resolved.accent, { ...brand, l: mode === "light" ? 0.93 : 0.3 }, strength * 3)
			// A fill never moves without its ink: Meridian's orange accent, lifted
			// toward a light brand step, kept its white label at under 2:1.
			out.push(`--accent: ${formatOklch(acc)};`, `--accent-foreground: ${formatOklch(inkOn(acc))};`)
		}

		// The surfaces status text is drawn on, as this look paints them.
		const surfaces = (["background", "card", "popover", "muted"] as const).map((token) => {
			const value = resolved[token]
			return value && look.neutrals !== "theme" && isNeutral(value) ? tint(value, look.neutrals, brandHue) : value
		})

		// Status first: every palette leans it within its band, and the schemes
		// below keep their decorative hues clear of where it landed.
		// A lean of 0 is the preset's status exactly as shipped: nothing is written.
		const lean = statusLeanFor(look)
		const leaned = leanStatus(resolved, brand.h, brandSource(look) ?? brand, lean)
		const statusHues = STATUS_TOKENS.flatMap((token) => {
			const tone = leaned[token]
			return tone ? [tone.h] : []
		})
		for (const token of lean > 0 ? STATUS_TOKENS : []) {
			const value = resolved[token]
			const tone = leaned[token]
			if (!value || !tone) continue
			// A new hue and chroma move the label's contrast; keep the preset's label and refit.
			const pair = statusFill(tone, mode, resolved[`${token}-foreground`])
			out.push(`--${token}: ${formatOklch(pair.fill)};`, `--${token}-foreground: ${formatOklch(pair.ink)};`, markDecl(token, pair.fill, mode, surfaces))
			// The colour on the page turns with it, at the preset's own depth, its
			// chroma scaled as the fill's was.
			const text = resolved[`${token}-text`]
			if (text) {
				const scale = value.c > 0 ? tone.c / value.c : 1
				out.push(`--${token}-text: ${formatOklch(textOn({ ...text, h: tone.h, c: text.c * scale }, surfaces, mode))};`)
			}
		}

		// The rest of the palette, built from the brand.
		if (look.palette === "preset") {
			// Brand only: the decorative tones become one family — a deep brand, a
			// lighter neighbour and a muted sibling (MONO_STEPS) — so charts and
			// badges read as the brand's own rather than the preset's colours.
			for (const [token, step] of Object.entries(MONO_STEPS)) {
				out.push(...toneDecls(token, monoTone(brand, step, mode, statusHues), mode, surfaces))
			}
		} else if (look.palette === "harmonize") {
			// Decorative tones keep their own identity but lean well toward the
			// brand, further than status colours, which must stay unmistakable.
			for (const token of DECORATIVE_TONES) {
				const value = resolved[token]
				if (!value) continue
				out.push(...toneDecls(token, toneAt(harmonize(value, brand.h, 0.4, 35).h, Math.max(value.c, brand.c * 0.8), mode), mode, surfaces))
			}
		} else {
			for (const [token, offset] of Object.entries(SCHEMES[look.palette])) {
				out.push(...toneDecls(token, toneAt(clearOfStatus(brand.h + offset, statusHues), brand.c, mode), mode, surfaces))
			}
		}

		// Chart series: generated from the brand and this palette scheme, and
		// held to the validated palette's separation checks (chart-palette.ts).
		// Status hues are the ones this look paints, so a generated series never
		// lands on "error red" or "success green".
		chartPalette(brand, look.palette, mode, (hue) => clearOfStatus(hue, statusHues)).forEach((color, i) => {
			out.push(`--chart-${i + 1}: ${formatOklch(color)};`)
		})
	}
	return out
}

/**
 * The shadow ladder a look paints in one mode, or null to leave the preset's.
 * Depth scales whichever shape is chosen. A flat preset (Meridian, Prism) has
 * no shape to scale, so with its own style it stays flat up to the middle and
 * Soft fades in above it: lifting a flat preset should lift it, not do nothing.
 * Then the Advanced anchors set exact distance, blur and opacity on the top
 * step (the rest follow), and a light angle turns whatever comes out.
 */
export function shadowLadder(look: Look, base: ThemeBase, mode: "light" | "dark"): ShadowLadder | null {
	let ladder = shapedLadder(look, base, mode)
	if (!ladder) return null
	if (hasShadowAnchors(look)) {
		// Opacity is set in light mode's terms; dark mode scales by the same factor.
		const lightTop = definingDrop(mode === "light" ? ladder : (shapedLadder(look, base, "light") ?? ladder))?.color.a ?? 0
		const density = look.shadowOpacity != null ? densityFor(lightTop, look.shadowOpacity / 100) : null
		ladder = anchorLadder(ladder, { distance: look.shadowDistance, blur: look.shadowBlur, density })
	}
	return look.shadowAngle != null ? rotateLadder(ladder, look.shadowAngle) : ladder
}

const hasShadowAnchors = (look: Look) => look.shadowDistance != null || look.shadowBlur != null || look.shadowOpacity != null

function shapedLadder(look: Look, base: ThemeBase, mode: "light" | "dark"): ShadowLadder | null {
	const anchored = hasShadowAnchors(look)
	if (look.depth == null && look.shadows === "theme" && look.shadowAngle == null && !anchored) return null
	const fg = base.colors?.[mode]?.foreground
	const brandHue = brandSource(look)?.h ?? null
	const ink = shadowInk(fg && look.neutrals !== "theme" ? tint(fg, look.neutrals, brandHue) : fg, mode)
	const depth = look.depth ?? 50
	if (look.shadows !== "theme") return scaleLadder(recipeLadder(look.shadows, mode, ink), depthFactors(depth))
	const preset = base.shadows?.[mode]
	if (!preset) return null
	if (!isFlat(preset)) return scaleLadder(preset, depthFactors(depth))
	// Exact numbers on a flat preset need a shape to hold them: Soft, as authored.
	if (anchored) return recipeLadder("soft", mode, ink)
	if (depth <= 50) return look.shadowAngle != null ? preset : null
	const s = (depth - 50) / 50
	return scaleLadder(recipeLadder("soft", mode, ink), { length: 0.6 + 0.4 * s, alpha: s })
}

function shadowDecls(look: Look, base: ThemeBase, mode: "light" | "dark"): string[] {
	const ladder = shadowLadder(look, base, mode)
	return ladder ? SHADOW_STEPS.map((step) => `${shadowToken(step)}: ${formatShadow(ladder[step])};`) : []
}

/** The roundest each step may get — see the corners note in shapeDecls. */
const RADIUS_CEILING: Record<(typeof RADIUS_STEPS)[number], string> = {
	xs: "8px",
	sm: "12px",
	md: "18px",
	lg: "22px",
	xl: "28px",
}

/**
 * One step's radius in px at a Corners setting — the same curve shapeDecls
 * writes as CSS, so the slider's preview shows what the page will get.
 */
export function cornerRadius(step: (typeof RADIUS_STEPS)[number], presetPx: number, corners: number): number {
	const t = corners / 100
	if (t <= 0.5) return presetPx * (t / 0.5)
	const ceiling = Number.parseFloat(RADIUS_CEILING[step])
	return Math.min(presetPx + (ceiling - presetPx) * ((t - 0.5) / 0.5), ceiling)
}

/** Sable's own radius ladder, for sizing a preset that ships square. */
const SQUARE_LADDER: Record<(typeof RADIUS_STEPS)[number], number> = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 }

/**
 * Compact ↔ Airy's leading and the baseline-step anchor, written through the
 * preset's own rhythm hooks (`--theme-leading-scale`, `--theme-baseline-split`)
 * rather than the derived `--leading-scale` / `--baseline-step`. The derived
 * names are not preset tokens, so an export never carried them and every line
 * height in the consuming app fell back to the preset's. The hooks are, and
 * styles.css derives the same two values from them:
 *
 *   --leading-scale = --theme-leading-scale
 *   --baseline-step = round(body size × type-base/16 × body leading × leading-scale / split, 1px)
 *
 * Airy multiplies the preset's own leading scale (a number, not a var(): the
 * hook cannot refer to itself). The step anchor keeps the preset's leading and
 * picks the split that lands the step on the anchor exactly, so line heights
 * are what they were when the step itself was pinned. `decls` is the type
 * sizes written so far: the step is measured against the body size the look
 * paints, not the preset's.
 */
function rhythmDecls(look: Look, base: ThemeBase, decls: readonly string[]): string[] {
	const rhythm = base.rhythm ?? DEFAULT_RHYTHM
	if (look.spacingBase != null) {
		const step = Math.max(2, Math.round(look.spacingBase))
		const written = decls.find((decl) => decl.startsWith("--type-body-md-size:"))
		const bodyPx =
			toPx(written?.slice(written.indexOf(":") + 1).replace(";", ""), base.rootPx) ??
			toPx(base.typeSize["body-md"] || TYPE_SIZE_FALLBACK["body-md"], base.rootPx) ??
			15
		const line = ((bodyPx * rhythm.typeBase) / 16) * rhythm.bodyLeading * rhythm.leadingScale
		return [`--theme-baseline-split: ${Number((line / step).toFixed(6))};`]
	}
	if (look.airy != null) {
		const factor = Number(around1(look.airy / 100, 0.9, 1.1).toFixed(2))
		return [`--theme-leading-scale: ${Number((rhythm.leadingScale * factor).toFixed(4))};`]
	}
	return []
}

/** Mode-independent declarations: shape, scale, weight, type, motion. */
function shapeDecls(look: Look, base: ThemeBase): string[] {
	const out: string[] = []

	if (look.radiusBase != null) {
		const md = toPx(base.radius.md, base.rootPx)
		if (md) {
			const f = look.radiusBase / md
			for (const step of RADIUS_STEPS) {
				const value = base.radius[step]
				if (value) out.push(`--theme-radius-${step}: min(${scaleLength(value, f)}, ${RADIUS_CEILING[step]});`)
			}
		} else {
			// A square preset (Meridian) has no ladder to scale, so an exact medium
			// radius sets Sable's own ladder in proportion to it.
			const f = look.radiusBase / 12
			for (const step of RADIUS_STEPS) out.push(`--theme-radius-${step}: min(${round(SQUARE_LADDER[step] * f, 0.5)}px, ${RADIUS_CEILING[step]});`)
		}
	} else if (look.corners != null) {
		// The round end tops out where nesting still works. A row inside a
		// container gets the container's radius minus the inset; past roughly
		// `inset + row height / 2` every inner row turns into a pill and the
		// container stops reading as a box. So each step has a hard ceiling,
		// whatever the preset starts from.
		//
		// Squarer scales the preset's radii toward 0. Rounder moves each one
		// toward its ceiling rather than multiplying it: a multiplier left a
		// square preset (Meridian, every radius 0) square at any setting.
		const t = look.corners / 100
		for (const step of RADIUS_STEPS) {
			const raw = base.radius[step]
			if (!raw) continue
			// calc() rejects a unitless 0 beside a length.
			const value = raw.trim() === "0" ? "0px" : raw
			if (t <= 0.5) out.push(`--theme-radius-${step}: ${scaleLength(value, t / 0.5)};`)
			else {
				const k = ((t - 0.5) / 0.5).toFixed(3)
				out.push(`--theme-radius-${step}: min(calc(${value} + (${RADIUS_CEILING[step]} - ${value}) * ${k}), ${RADIUS_CEILING[step]});`)
			}
		}
	}
	// Fields: the theme's field pair, which every text field reads through its shell.
	if (look.fields === "filled") out.push("--theme-field: var(--muted);", "--theme-field-border: transparent;")
	if (look.fields === "outline") out.push("--theme-field: var(--card);", "--theme-field-border: var(--input);")
	if (look.buttons === "pill") out.push("--button-radius: 9999px;")
	if (look.buttons === "match") {
		// Buttons echo the small corner. But nothing nests inside a button, so the
		// ceiling that keeps containers reading as boxes does not apply to them:
		// past the preset scale they keep going, to a full pill at the round end.
		const k = look.radiusBase == null && look.corners != null && look.corners > 50 ? (look.corners - 50) / 50 : 0
		out.push(
			k > 0
				? `--button-radius: calc(var(--theme-radius-sm) + (var(--control-lg) / 2 - var(--theme-radius-sm)) * ${k.toFixed(3)});`
				: "--button-radius: var(--theme-radius-sm);",
		)
	}

	// Compact ↔ Airy: controls, leading and type move together, so density is
	// one gesture instead of three settings that can contradict each other.
	// An anchor replaces the airy factor for its own domain only.
	//
	// Spacing is not set here. It derives from the baseline — one line of body
	// text, split into steps (styles.css → Vertical rhythm) — so Airy opens the
	// LEADING, the line grows, and every gap grows with the text it spaces.
	// Setting --spacing directly is what used to pull the gaps off the lines.
	const t = look.airy != null ? look.airy / 100 : 0.5
	const airy = look.airy != null
	const mdControl = toPx(base.control.md, base.rootPx)
	const controls = look.controlBase != null && mdControl ? look.controlBase / mdControl : airy ? around1(t, 0.8, 1.25) : null
	if (controls != null) {
		for (const step of CONTROL_STEPS) {
			const value = base.control[step]
			if (value) out.push(`--control-${step}: ${scaleLength(value, controls)};`)
		}
	}
	if (look.spacingBase != null || airy) {
		// One step each, wherever the step lands.
		out.push("--control-gap: calc(var(--spacing) * 2);", "--item-px: calc(var(--spacing) * 2);", "--item-gap: calc(var(--spacing) * 2);")
	}
	if (look.typeBase != null || look.typeRatio != null) {
		// Each tier keeps its position on the preset's scale (its log-distance
		// from body, in steps of the preset ratio) and is re-spaced on the chosen
		// ratio from the chosen body size. Nothing drops under 10px.
		//
		// The anchor is the body size as RENDERED. Sable draws every tier at
		// `size × --type-base / 16`, and a preset may set its own --type-base, so
		// the size written is the anchor divided back by that factor: the readout,
		// the anchor and the page then agree. The export goes on top of that same
		// preset, so a consuming app renders the same px.
		const k = (base.rhythm ?? DEFAULT_RHYTHM).typeBase / 16
		const bodyPx = toPx(base.typeSize["body-md"] || TYPE_SIZE_FALLBACK["body-md"], base.rootPx) ?? 15
		const r0 = presetTypeRatio(base)
		const r = look.typeRatio ?? r0
		const body = look.typeBase ?? bodyPx * k
		for (const tier of TYPE_SIZE_TIERS) {
			const px = toPx(presetTypeSize(base, tier), base.rootPx)
			if (!px) continue
			const steps = Math.log(px / bodyPx) / Math.log(r0)
			out.push(`--type-${tier}-size: ${Number((Math.max(10, body * r ** steps) / k).toFixed(2))}px;`)
		}
	} else if (airy) {
		const type = around1(t, 0.92, 1.1)
		for (const tier of TYPE_SIZE_TIERS) {
			const value = presetTypeSize(base, tier)
			if (value) out.push(`--type-${tier}-size: ${scaleLength(value, type)};`)
		}
	}
	out.push(...rhythmDecls(look, base, out))

	// Quiet ↔ Bold, type half: three real weights (the families ship 500/600/700
	// as static instances), stepped rather than interpolated to a weight that
	// would silently snap.
	if (look.bold != null) {
		const t = look.bold / 100
		const strong = t < 0.34 ? 500 : t > 0.66 ? 700 : 600
		const label = t < 0.34 ? 500 : 600
		out.push(
			`--type-heading-weight: ${strong};`,
			`--type-title-weight: ${strong};`,
			`--type-label-lg-weight: ${label};`,
			`--type-label-md-weight: ${label};`,
		)
	}

	if (look.sans !== "theme") out.push(`--font-sans: ${stackFor(findFont(look.sans), look.sans, "sans-serif")};`)
	if (look.mono !== "theme") out.push(`--font-mono: ${stackFor(findFont(look.mono), look.mono, "monospace")};`)
	if (look.display === "sans") out.push("--font-display: var(--font-sans);")
	else if (look.display !== "theme") out.push(`--font-display: ${stackFor(findFont(look.display), look.display, "serif")};`)

	const motionScale = lookMotionScale(look, base)
	if (motionScale != null) out.push(`--motion-scale: ${motionScale};`)
	return out
}

/**
 * The light block sits on :root, so it applies in BOTH modes; any colour it sets
 * that the dark block does not set again leaks its light value into dark mode.
 * (Prism with Mono neutrals: its light surfaces were retinted and its dark ones
 * were not, so dark mode got light wells and light selected toggles.) Every
 * colour token the light block declares is declared for dark too, from the
 * look's own dark value when it has one and the preset's dark value otherwise.
 */
function darkCovering(light: string[], dark: string[], base: ThemeBase): string[] {
	const name = (decl: string) => decl.slice(0, decl.indexOf(":"))
	const covered = new Set(dark.map(name))
	const out = [...dark]
	for (const decl of light) {
		const token = name(decl)
		if (covered.has(token)) continue
		const value = base.colors?.dark?.[token.slice(2) as keyof NonNullable<ThemeBase["colors"]>["dark"]]
		if (value) {
			out.push(`${token}: ${formatOklch(value)};`)
			covered.add(token)
		}
	}
	return out
}

/**
 * Render a look as CSS. Selectors are deliberately heavy (`:root:root:root`):
 * the export is pasted AFTER the theme CSS and must beat a theme's
 * `[data-sable-theme="x"].dark` block without `!important`, which would also
 * beat a consumer's own later override.
 */
export interface LookDecls {
	/** `:root:root:root` — both modes. */
	root: string[]
	/** `:root:root:root.dark` — dark mode's colours and shadows. */
	dark: string[]
}

/** The look's declarations (`--name: value;`), per block — what toCss prints and the preview applies. */
export function lookDecls(look: Look, base: ThemeBase): LookDecls {
	const light = colorDecls(look, base, "light")
	// Shadows differ per mode, like colours, and are always written for both.
	// The palette's lean is one number for both modes; palette.css reads it on every scope.
	const harmony = look.harmony != null ? [`--theme-palette-harmony: ${round(look.harmony / 100, 0.01)};`] : []
	const root = [...shapeDecls(look, base), ...harmony, ...light, ...shadowDecls(look, base, "light")]
	const dark = [...darkCovering(light, colorDecls(look, base, "dark"), base), ...shadowDecls(look, base, "dark")]
	return { root: [...root, ...legible(root, [])], dark: [...dark, ...legible(root, dark)] }
}

/** Below this a label cannot be read on its fill at all; a fitted pair sits well above it. */
const UNREADABLE = 3

/**
 * The last check on what is about to be written: every fill the look sets
 * keeps a label that can be read on it, in the mode it lands in.
 *
 * Each pair is fitted where it is made, but the two halves reach a mode by
 * different routes. The light block applies in dark mode too, and darkCovering
 * can only cover a token whose dark value it was able to read: where the
 * browser reported a colour in a form the parser did not take, the light fill
 * stayed under the dark label (a black primary under a near-black label, in
 * one browser only). So the pairs are measured as they resolve, `under` first
 * and `block` over it, and a label that cannot be read is replaced with the
 * ink that can. Returns the declarations to add to `block`.
 */
function legible(under: readonly string[], block: readonly string[]): string[] {
	const values = new Map<string, Oklch>()
	for (const decl of [...under, ...block]) {
		const colon = decl.indexOf(":")
		const parsed = parseColor(decl.slice(colon + 1).replace(/;\s*$/, ""))
		if (parsed && [parsed.l, parsed.c, parsed.h].every(Number.isFinite)) values.set(decl.slice(0, colon).trim(), parsed)
	}
	const out: string[] = []
	for (const [token, fill] of values) {
		const ink = values.get(`${token}-foreground`)
		if (!ink || fill.a < 0.999) continue
		if (labelContrast(ink, fill).ratio >= UNREADABLE) continue
		out.push(`${token}-foreground: ${formatOklch(inkOn(fill))};`)
	}
	return out
}

/**
 * The motion scale the look paints, as authored (never the OS's reduced-motion
 * zero): the Advanced base duration, else the Motion speed, else null for the
 * preset's own.
 */
export function lookMotionScale(look: Look, base: ThemeBase): number | null {
	if (look.motionBase != null && base.motionBaseMs > 0) return Number((look.motionBase / base.motionBaseMs).toFixed(2))
	if (look.motion !== "default") return MOTION_SCALE[look.motion]
	return null
}

export function toCss(look: Look, base: ThemeBase, themeId: string, decls: LookDecls = lookDecls(look, base)): string {
	const { root, dark } = decls

	const header = [
		"/* Sable look — paste AFTER your Sable imports:",
		`   @import "@sableui/react/styles.css";${themeId === "sable" ? "" : `\n   @import "@sableui/react/theme/${themeId}.css";  and set data-sable-theme="${themeId}" on <html>`}`,
		(() => {
			const url = googleFontsUrl(fontsInUse(look))
			return url ? `   Fonts: add to <head>
   <link rel="stylesheet" href="${url}">` : null
		})(),
		look.airy != null || look.spacingBase != null ? "   Rhythm: the baseline step sets --spacing, so this rescales every Tailwind spacing utility, app-wide." : null,
		"*/",
	]
		.filter(Boolean)
		.join("\n")

	const blocks = [header]
	if (root.length) blocks.push(`:root:root:root {\n\t${root.join("\n\t")}\n}`)
	if (dark.length) blocks.push(`:root:root:root.dark {\n\t${dark.join("\n\t")}\n}`)
	if (!root.length && !dark.length) blocks.push("/* No overrides — the preset as shipped. */")
	return `${blocks.join("\n\n")}\n`
}

/* ── URL + storage encoding ─────────────────────────────────────────────────
 * Only fields that differ from the default are written, so a shared link stays
 * short and a future field decodes to its default. Unknown fields from older
 * looks are ignored. */

export function encodeLook(look: Look): string {
	const diff: Record<string, unknown> = {}
	for (const key of Object.keys(DEFAULT_LOOK) as (keyof Look)[]) {
		if (look[key] !== DEFAULT_LOOK[key]) diff[key] = look[key]
	}
	if (!Object.keys(diff).length) return ""
	return btoa(JSON.stringify(diff)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")
}

export function decodeLook(value: string | null | undefined): Look {
	if (!value) return DEFAULT_LOOK
	try {
		return sanitizeLook(JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/"))))
	} catch {
		return DEFAULT_LOOK
	}
}

type NumericKey = { [K in keyof Look]: Look[K] extends number | null ? K : never }[keyof Look]
type EnumKey = "shadows" | "palette" | "primary" | "neutrals" | "buttons" | "fields" | "motion"

/**
 * The range each number may take — the controls' own (see Inspector). A share
 * link or a stored look is outside input: `?corners=9999` must not reach the
 * CSS, and a hue is a position on a wheel.
 */
export const NUMERIC_RANGES: Record<NumericKey, readonly [number, number]> = {
	bold: [0, 100],
	airy: [0, 100],
	corners: [0, 100],
	depth: [0, 100],
	statusLean: [0, 100],
	harmony: [0, 200],
	hue: [0, 360],
	typeBase: [11, 22],
	typeRatio: [1.05, 1.6],
	controlBase: [28, 60],
	spacingBase: [4, 16],
	radiusBase: [0, 18],
	motionBase: [0, 600],
	shadowAngle: [0, 360],
	shadowDistance: [0, 48],
	shadowBlur: [0, 96],
	shadowOpacity: [0, 60],
}

/**
 * Every value an enumerated field may hold. Anything else — a typo, a value
 * since renamed, a hand-edited link — falls back to the default: an unknown
 * shadow style used to reach `RECIPES[style][mode]` and blank the whole site.
 */
export const ENUM_VALUES: { [K in EnumKey]: readonly Look[K][] } = {
	shadows: ["theme", "soft", "crisp", "offset"],
	palette: ["preset", "harmonize", "analogous", "triadic"],
	primary: ["brand", "neutral"],
	neutrals: ["theme", "mono", "warm", "cool", "brand"],
	buttons: ["theme", "pill", "match"],
	fields: ["theme", "outline", "filled"],
	motion: ["off", "snappy", "default", "relaxed"],
}

const isNumeric = (key: keyof Look): key is NumericKey => key in NUMERIC_RANGES

/** A font field holds "theme", "sans" (display only) or a catalog family — never free text, which lands in CSS. */
function sanitizeFont(key: "sans" | "mono" | "display", v: unknown): string {
	if (typeof v !== "string") return DEFAULT_LOOK[key]
	if (v === "theme" || (key === "display" && v === "sans")) return v
	return findFont(v) ? v : DEFAULT_LOOK[key]
}

/**
 * Coerce outside input (a decoded share link or stored look) into a valid
 * look: every enum checked against its allow-list, every number finite and
 * clamped to its control's range, every font a catalog family, the brand a
 * parseable hex. Anything else takes the field's default. Never throws.
 */
export function sanitizeLook(parsed: unknown): Look {
	const look: Record<string, unknown> = { ...DEFAULT_LOOK }
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return look as unknown as Look
	const input = parsed as Record<string, unknown>
	for (const key of Object.keys(DEFAULT_LOOK) as (keyof Look)[]) {
		if (key === "icons") continue // Migrate the retired fallback selection to Reicon.
		if (!Object.prototype.hasOwnProperty.call(input, key)) continue
		const v = input[key]
		if (isNumeric(key)) {
			if (v === null) look[key] = null
			else if (typeof v === "number" && Number.isFinite(v)) {
				const [lo, hi] = NUMERIC_RANGES[key]
				// A hue wraps (370° is 10°); everything else stops at its end.
				look[key] = key === "hue" ? ((v % 360) + 360) % 360 : Math.min(hi, Math.max(lo, v))
			}
		} else if (key === "brand") {
			look.brand = typeof v === "string" && hexToOklch(v) ? `#${v.trim().replace(/^#/, "").toLowerCase()}` : null
		} else if (key === "sans" || key === "mono" || key === "display") {
			look[key] = sanitizeFont(key, v)
		} else if (key in ENUM_VALUES) {
			const allowed = ENUM_VALUES[key as EnumKey] as readonly unknown[]
			if (allowed.includes(v)) look[key] = v
		}
	}
	return look as unknown as Look
}

/* ── Share links ─────────────────────────────────────────────────────────────
 * A share link spells the look out one setting per param, only where it
 * differs from the preset: `?theme=poppy&shadows=crisp&corners=40`. Readable,
 * short, and a future field still decodes to its default. */

/** The look's fields as share-link params; empty for an untouched look. */
export function lookToParams(look: Look): [string, string][] {
	const params: [string, string][] = []
	for (const key of Object.keys(DEFAULT_LOOK) as (keyof Look)[]) {
		const v = look[key]
		if (key === "icons" || v === DEFAULT_LOOK[key] || v == null) continue
		if (typeof v === "number") params.push([key, String(Math.round(v * 100) / 100)])
		else if (key === "brand") params.push([key, v.replace(/^#/, "")])
		else params.push([key, v])
	}
	return params
}

/** Whether a query string names any look field. */
export function hasLookParams(params: URLSearchParams): boolean {
	return (Object.keys(DEFAULT_LOOK) as (keyof Look)[]).some((key) => params.has(key))
}

/** Read a share link's look. Unknown or malformed values fall back to the default. */
export function lookFromParams(params: URLSearchParams): Look {
	const parsed: Record<string, unknown> = {}
	for (const key of Object.keys(DEFAULT_LOOK) as (keyof Look)[]) {
		const raw = params.get(key)
		if (!raw) continue
		if (isNumeric(key)) parsed[key] = Number(raw)
		else parsed[key] = raw
	}
	return sanitizeLook(parsed)
}

/** Every param a share link may carry, so the address bar can be cleared of them. */
export const SHARE_PARAMS = ["theme", "mode", "look", ...Object.keys(DEFAULT_LOOK)]
