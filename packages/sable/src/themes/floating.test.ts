import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { FLOATING_TOKENS } from "./_contract"
import { CONTRAST_FLOOR, type LinearRgb, contrastRatio, linearToSrgb, oklchToLinearRgb, srgbToLinear } from "./contrast"

/*
 * The promise on the floating material: its ink reads on it over any picture.
 *
 * A translucent fill composites in gamma sRGB, channel by channel, so over any
 * backdrop the result lies between the tint over black and the tint over white,
 * and luminance rises with every channel. Those two are therefore the worst
 * cases for one ink, and blur (an average) cannot leave the range. The tint and
 * the ink are clamped in styles.css, so sweeping the corners of the clamp over
 * every hue covers every theme and every preset, not the six bundled ones.
 */

const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8")

/** The limits styles.css clamps to; a test below holds the two copies together. */
const DARK_TINT = 0.2
const LIGHT_TINT = 0.97
const DARK_INK = 0.28
const LIGHT_INK = 0.94
const CHROMA = 0.06
const STRENGTH = 0.7

const clip = (rgb: LinearRgb) => rgb.map((c) => Math.min(1, Math.max(0, c))) as LinearRgb
const over = (tint: LinearRgb, alpha: number, picture: 0 | 1) =>
	tint.map((c) => srgbToLinear(alpha * linearToSrgb(c) + (1 - alpha) * picture)) as LinearRgb

function worst(tints: [number, number], inks: [number, number], alpha: number) {
	const colours = (lightness: number[]) =>
		lightness.flatMap((l) => [0, CHROMA].flatMap((c) => Array.from({ length: 36 }, (_, i) => clip(oklchToLinearRgb(l, c, i * 10)))))
	const grounds = colours(tints).flatMap((tint) => [over(tint, alpha, 0), over(tint, alpha, 1)])
	return Math.min(...colours(inks).map((ink) => Math.min(...grounds.map((ground) => contrastRatio(ink, ground)))))
}
const dark = (alpha: number) => worst([0, DARK_TINT], [LIGHT_INK, 1], alpha)
const light = (alpha: number) => worst([LIGHT_TINT, 1], [0, DARK_INK], alpha)

describe("floating material", () => {
	it("holds its ink at 4.5:1 over black and over white for every glass a preset can reach", () => {
		expect(dark(STRENGTH)).toBeGreaterThanOrEqual(CONTRAST_FLOOR)
		expect(light(STRENGTH)).toBeGreaterThanOrEqual(CONTRAST_FLOOR)
	})

	it("only gains contrast under the pointer and the press, which lay down more tint", () => {
		for (const step of [0.12, 0.22]) {
			expect(dark(STRENGTH + step)).toBeGreaterThan(dark(STRENGTH))
			expect(light(STRENGTH + step)).toBeGreaterThan(light(STRENGTH))
		}
	})

	it("clamps in the stylesheet to the limits measured here", () => {
		expect(css).toContain(`--floating-strength: max(${STRENGTH * 100}%, var(--theme-floating-strength, ${STRENGTH * 100}%))`)
		expect(css).toContain(`max(min(l, ${DARK_TINT} + max(0, (l - 0.6) * 1000)), min(${LIGHT_TINT}, (l - 0.6) * 1000)) min(c, ${CHROMA}) h`)
		expect(css).toContain(`max(min(l, ${DARK_INK} + max(0, (l - 0.6) * 1000)), min(${LIGHT_INK}, (l - 0.6) * 1000)) min(c, ${CHROMA}) h`)
	})

	it("is solid unless a theme or a region asks", () => {
		expect(css).toMatch(/--floating-glass:\s*var\(--theme-floating-glass, 0\)/)
		for (const token of FLOATING_TOKENS) expect(css).toContain(`--color-${token}: var(--${token})`)
	})
})
