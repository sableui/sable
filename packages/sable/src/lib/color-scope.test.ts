import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { BRAND_TEXT_TOKENS, MARK_TOKENS, SEMANTIC_TOKENS } from "../themes/_contract"
import { contrastRatio, HAIRLINE_VISIBILITY_FLOOR, isInSrgbGamut, labelContrast, linearRgbToOklch, oklchToLinearRgb, parseColor, PERCEPTUAL_FLOOR } from "../themes/contrast"
import { type ColorScopeStrength, type ColorScopeToken, deriveColorScope, parseScopeColor } from "./color-scope"

const STRENGTHS: ColorScopeStrength[] = ["ambient", "tinted", "flood"]
const MODES = ["auto", "light", "dark"] as const
const SURFACES = ["background", "card", "popover", "muted"] as const
const FILLS = ["primary", "highlight", "sidebar-primary", "destructive", "success", "tone-warning", "tone-info", "tone-1", "tone-2", "tone-3"] as const
const TEXT = ["foreground", "muted-foreground", "primary", "primary-text", "destructive-text", "success-text", "tone-warning-text", "tone-info-text", "tone-1", "tone-2", "tone-3"] as const

/** Every lightness, chroma and hue a cover could hand over, out-of-gamut ones included. */
const GRID = [0, 0.05, 0.15, 0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 0.97, 1].flatMap((l) =>
	[0, 0.015, 0.03, 0.08, 0.18, 0.32].flatMap((c) => (c === 0 ? [0] : Array.from({ length: 12 }, (_, i) => i * 30)).map((h) => ({ l, c, h }))),
)
const NAMED = ["#ffffff", "#000000", "#808080", "#ffd6e0", "#39ff14", "#ffff00", "#ff0000", "#0000ff"]

/** How different two colours look: their distance in OKLab, lightness and chroma together. */
function apart(a: string, b: string) {
	const [p, q] = [a, b].map((value) => {
		const { l, c, h } = parseScopeColor(value)!
		return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
	})
	return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}

function measure(tokens: Record<ColorScopeToken, string>) {
	const rgb = (name: ColorScopeToken) => parseColor(tokens[name])!
	const ratio = (a: ColorScopeToken, b: ColorScopeToken) => contrastRatio(rgb(a), rgb(b))
	const least = (names: readonly ColorScopeToken[], on: readonly ColorScopeToken[] = SURFACES) => Math.min(...names.flatMap((a) => on.map((b) => ratio(a, b))))
	return {
		text: least(TEXT),
		ink: least(["foreground"]),
		label: Math.min(...FILLS.map((name) => ratio(`${name}-foreground` as ColorScopeToken, name))),
		labelLc: Math.min(...FILLS.map((name) => Math.abs(labelContrast(linearRgbToOklch(rgb(`${name}-foreground` as ColorScopeToken)), linearRgbToOklch(rgb(name))).lc))),
		edge: least(["ring", "control-border"]),
		fill: least(["destructive", "success", "tone-warning", "tone-info"], ["background", "card"]),
		hairline: least(["border", "border-strong", "input"]),
		mark: least(MARK_TOKENS, ["background", "card"]),
		scrim: ratio("overlay-foreground", "overlay"),
		action: apart(tokens.primary, tokens.foreground),
	}
}

// Thousands of seeds: about a second each alone, more on a busy machine.
describe("contrast holds for any seed", { timeout: 30_000 }, () => {
	for (const strength of STRENGTHS) {
		it.each(MODES)(`${strength}, mode %s`, (mode) => {
			const worst: Record<string, number> = {}
			for (const seed of [...GRID, ...NAMED]) {
				const m = measure(deriveColorScope(seed, { strength, mode })!.tokens)
				for (const [name, value] of Object.entries(m)) worst[name] = Math.min(worst[name] ?? Infinity, Number(value))
			}
			if (process.env.TINT_REPORT) console.log(strength, mode, JSON.stringify(worst, (_, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)))
			expect(worst.text).toBeGreaterThanOrEqual(4.5)
			expect(worst.label).toBeGreaterThanOrEqual(4.5)
			expect(worst.labelLc).toBeGreaterThanOrEqual(PERCEPTUAL_FLOOR - 0.5)
			expect(worst.edge).toBeGreaterThanOrEqual(3)
			expect(worst.fill).toBeGreaterThanOrEqual(3)
			expect(worst.mark).toBeGreaterThanOrEqual(2)
			expect(worst.scrim).toBeGreaterThanOrEqual(4.5)
			// A text action is not taken for the text beside it.
			expect(worst.action).toBeGreaterThanOrEqual(0.08)
			expect(worst.hairline).toBeGreaterThanOrEqual(HAIRLINE_VISIBILITY_FLOOR)
		})
	}

	it("holds for an accent unrelated to the seed", () => {
		for (const strength of STRENGTHS)
			for (const seed of ["#ffffff", "#e0301e", "#101820", "#7a7a7a"])
				for (const accent of GRID.filter((_, i) => i % 3 === 0)) {
					const m = measure(deriveColorScope(seed, { strength, accent })!.tokens)
					expect(Math.min(m.text, m.label)).toBeGreaterThanOrEqual(4.5)
					expect(m.edge).toBeGreaterThanOrEqual(3)
					expect(m.action).toBeGreaterThanOrEqual(0.08)
				}
	})

	it("writes only colours sRGB can show, so nothing is clipped after it was measured", () => {
		for (const seed of [...GRID.filter((_, i) => i % 5 === 0), ...NAMED])
			for (const value of Object.values(deriveColorScope(seed, { strength: "flood" })!.tokens)) expect(isInSrgbGamut(parseColor(value)!, 1e-3)).toBe(true)
	})
})

describe("deriveColorScope", () => {
	const ground = (seed: string, options = {}) => parseScopeColor(deriveColorScope(seed, options)!.tokens.background)!

	it("covers the whole semantic contract", () => {
		expect(Object.keys(deriveColorScope("#e0301e")!.tokens).sort()).toEqual([...SEMANTIC_TOKENS, ...MARK_TOKENS, ...BRAND_TEXT_TOKENS].sort())
	})

	it("picks the mode from the seed's lightness, and lets the caller choose", () => {
		expect(deriveColorScope("#ffffff")!.mode).toBe("light")
		expect(deriveColorScope("#ffd6e0")!.mode).toBe("light")
		expect(deriveColorScope("#101820")!.mode).toBe("dark")
		expect(deriveColorScope("#e0301e")!.mode).toBe("dark")
		expect(deriveColorScope("#ffffff", { mode: "dark" })!.mode).toBe("dark")
	})

	it("keeps grey, white and black free of colour at every strength", () => {
		for (const strength of STRENGTHS) for (const seed of ["#ffffff", "#808080", "#000000"]) expect(ground(seed, { strength }).c).toBeLessThan(0.006)
	})

	it("floods white with white and mid grey with a mid grey, and takes white to the dark neutral when forced dark", () => {
		expect(ground("#ffffff", { strength: "flood" }).l).toBe(1)
		expect(ground("#808080", { strength: "flood" }).l).toBeGreaterThan(0.35)
		expect(ground("#ffffff", { strength: "flood", mode: "dark" }).l).toBeLessThan(0.2)
	})

	it("keeps the Switch knob 3:1 on its track", () => {
		for (const seed of [...GRID.filter((_, i) => i % 3 === 0), ...NAMED])
			for (const strength of STRENGTHS) {
				const { tokens, vars } = deriveColorScope(seed, { strength })!
				expect(contrastRatio(parseColor(vars["--theme-switch-thumb-on"])!, parseColor(tokens.primary)!)).toBeGreaterThanOrEqual(3)
				expect(contrastRatio(parseColor(vars["--theme-switch-thumb"])!, parseColor(tokens["control-border"])!)).toBeGreaterThanOrEqual(3)
			}
	})

	it("falls back to the neutral it is given", () => {
		const warm = ground("#ffffff", { hues: { neutral: "oklch(0.95 0.015 80)" } })
		expect(warm.h).toBeCloseTo(80, 0)
	})

	it("carries more of the seed as the strength rises", () => {
		const [ambient, tinted, flood] = STRENGTHS.map((strength) => ground("#a3182a", { strength }).c)
		expect(ambient).toBeGreaterThan(0.01)
		expect(tinted).toBeGreaterThan(ambient * 1.5)
		expect(flood).toBeGreaterThan(tinted * 1.5)
	})

	it("floods with the seed itself when the seed can carry text", () => {
		const seed = parseScopeColor("#1f3a5f")!
		const flood = ground("#1f3a5f", { strength: "flood" })
		expect(flood.l).toBeCloseTo(seed.l, 2)
		expect(flood.c).toBeCloseTo(seed.c, 2)
		expect(flood.h).toBeCloseTo(seed.h, 0)
	})

	it("takes primary from the accent, and stays ink when there is no colour", () => {
		expect(parseScopeColor(deriveColorScope("#101820", { accent: "#ff7a00" })!.tokens.primary)!.h).toBeCloseTo(parseScopeColor("#ff7a00")!.h, 0)
		expect(parseScopeColor(deriveColorScope("#ffffff")!.tokens.primary)!.c).toBeLessThan(0.006)
	})

	it("keeps a preset's own status hue", () => {
		const own = deriveColorScope("#101820", { hues: { "tone-1": "oklch(0.6 0.2 140)" } })!
		expect(parseScopeColor(own.tokens["tone-1"])!.h).toBeCloseTo(140, 0)
	})

	it("remembers a result by value, whatever object the seed came in", () => {
		const first = deriveColorScope({ l: 0.5, c: 0.1, h: 20 }, { hues: { neutral: "#eee" } })
		expect(deriveColorScope({ l: 0.5, c: 0.1, h: 20 }, { hues: { neutral: "#eee" } })).toBe(first)
		expect(deriveColorScope({ l: 0.5, c: 0.1, h: 20 })).not.toBe(first)
		expect(deriveColorScope({ l: 0.5, c: 0.1, h: 20 }, { mode: "light", hues: { neutral: "#eee" } })).not.toBe(first)
		// And forgets the oldest, so a long session of covers does not grow for ever.
		for (let i = 0; i < 500; i++) deriveColorScope({ l: 0.3, c: 0.1, h: i / 2 })
		expect(deriveColorScope({ l: 0.5, c: 0.1, h: 20 }, { hues: { neutral: "#eee" } })).not.toBe(first)
	})

	it("returns null without a usable seed", () => {
		for (const seed of [null, undefined, "", "var(--primary)", "nope", "rgb(1, 2)", "transparent", { l: Number.NaN, c: 0, h: 0 }]) expect(deriveColorScope(seed)).toBeNull()
	})
})

describe("sable-surface-ambient", () => {
	const themes = join(__dirname, "..", "themes")
	const [, l, most, share] = readFileSync(join(__dirname, "..", "styles.css"), "utf8")
		.match(/--sable-surface-bg: color-mix\(in oklab, oklch\(from var\(--ambient, var\(--card\)\) ([\d.]+) min\(c, ([\d.]+)\) h\) (\d+)%, var\(--card\)\)/)!
		.map(Number)
	const files = readdirSync(themes, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))

	it.each(files.map((entry) => entry.name))("keeps %s's text at 4.5:1 for any cover", (id) => {
		const css = readFileSync(join(themes, id, `${id}.css`), "utf8")
		/** Light then dark, following one reference into the theme's own ramp. */
		const both = (name: string) =>
			[...css.matchAll(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, "gm"))].slice(0, 2).map(([, value]) => {
				const ref = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
				return parseScopeColor(ref ? new RegExp(`${ref}:\\s*([^;]+);`).exec(css)![1] : value)!
			})
		const lab = ({ l, c, h }: { l: number; c: number; h: number }) => [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
		const linear = (color: { l: number; c: number; h: number }) => oklchToLinearRgb(color.l, color.c, color.h)
		const [cards, muted, inks] = [both("card"), both("muted-foreground"), both("card-foreground")]
		expect(cards).toHaveLength(2)
		for (const [i, card] of cards.entries())
			for (const seed of GRID) {
				const [a, b] = [lab({ l, c: Math.min(seed.c, most), h: seed.h }), lab(card)]
				const [x, y, z] = a.map((n, k) => (n * share + b[k] * (100 - share)) / 100)
				const surface = linear({ l: x, c: Math.hypot(y, z), h: (Math.atan2(z, y) * 180) / Math.PI })
				for (const ink of [muted[i], inks[i]]) expect(contrastRatio(linear(ink), surface), JSON.stringify(seed)).toBeGreaterThanOrEqual(4.5)
			}
	})
})

describe("parseScopeColor", () => {
	it("reads the same red however it is written", () => {
		const red = parseScopeColor("#ff0000")!
		for (const same of ["ff0000", "#f00", "#ff0000cc", "rgb(255, 0, 0)", "rgb(100% 0% 0% / 50%)", "rgba(255,0,0,.5)", "hsl(0 100% 50%)", "hsl(1turn, 100%, 50%)", "color(srgb 1 0 0)", "oklch(62.8% 0.2577 29.23)", "oklch(0.628 0.2577 29.23deg)", "oklab(0.628 0.2249 0.1258)"]) {
			const got = parseScopeColor(same)
			expect(got, same).not.toBeNull()
			expect(got!.l, same).toBeCloseTo(red.l, 2)
			expect(got!.c, same).toBeCloseTo(red.c, 2)
			expect(got!.h, same).toBeCloseTo(red.h, 0)
		}
	})

	it("takes channels, and pulls them into range", () => {
		expect(parseScopeColor({ l: 2, c: -1, h: -30 })).toEqual({ l: 1, c: 0, h: 330 })
	})
})
