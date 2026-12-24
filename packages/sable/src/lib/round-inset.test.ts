import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { FIELD_PX } from "./field-shell"

const css = readFileSync(join(__dirname, "../styles.css"), "utf8")
const RATIO = Number(css.match(/--round-inset: var\(--theme-round-inset, ([\d.]+)\);/)?.[1])
const EM = Number(css.match(/--round-inset-type: var\(--theme-round-inset-type, ([\d.]+)em\);/)?.[1])

/** The formula in FIELD_PX and Button, in px, at the comfortable density. */
const field = (height: number, step: number, radius: number, type: number, spacing = 3.5) =>
	Math.max(step * spacing, Math.min((radius - height * 0.4) * 4, Math.max(height * RATIO + spacing / 2, type * EM)))
const button = (height: number, step: number, radius: number, type: number, spacing = 3.5) =>
	Math.max(step * spacing, Math.min(radius, Math.max(height * RATIO, type * EM)))

describe("padding that follows the corner", () => {
	it("is the formula the fields carry", () => {
		expect(FIELD_PX.md).toBe(
			"[--field-px:max(--spacing(3),min((var(--field-radius)-var(--control-md)*0.4)*4,max(var(--control-md)*var(--round-inset)+--spacing(0.5),var(--round-inset-type))))]",
		)
	})

	it("leaves every bundled corner on its own step: fields to 10px, buttons to a full pill", () => {
		// Bundled themes round fields 0 to 10px, and Sable's own buttons are pills:
		// a larger ratio would quietly widen every default button.
		for (const [height, step] of [[32, 2.5], [40, 3]]) for (const radius of [0, 3, 8, 10]) expect(field(height, step, radius, 15)).toBe(step * 3.5)
		for (const [height, step, type] of [[32, 3, 12], [40, 4, 14], [44, 5, 15]]) expect(button(height, step, 9999, type)).toBe(step * 3.5)
	})

	it("gives a pill field and large type in a pill more room", () => {
		expect(field(40, 3, 9999, 15)).toBeCloseTo(14.75)
		expect(button(72, 5, 9999, 40)).toBeCloseTo(30)
		expect(button(72, 5, 0, 40)).toBe(17.5)
	})
})
