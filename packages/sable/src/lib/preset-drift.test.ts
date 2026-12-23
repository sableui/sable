import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
// @ts-expect-error Plain JS tool shipped with the CLI.
import { presetDeclarations, presetDriftChecks } from "../../scripts/preset-drift.mjs"

const SEL = '[data-sable-theme="cutrow"]'
/** What `sable preset --css` writes: the three rules, tokens sorted. */
const compiled = (light: string, dark: string) => `${SEL} {\n${light}\n}\n\n${SEL}.dark, ${SEL} .dark, .dark ${SEL}:not(.light) {\n${dark}\n}\n\n${SEL}.light, ${SEL} .light {\n${light}\n}\n`
const NOW = compiled("\t--primary: oklch(60% 0.2 30);\n\t--tone-1: oklch(70% 0.1 200);", "\t--primary: oklch(70% 0.2 30);\n\t--tone-1: oklch(60% 0.1 200);")
/** The same preset compiled before the tones were renamed. */
const OLD = compiled("\t--primary: oklch(60% 0.2 30);\n\t--tone-edition: oklch(70% 0.1 200);", "\t--primary: oklch(70% 0.2 30);\n\t--tone-edition: oklch(60% 0.1 200);")

const BIG = Array.from({ length: 12 }, (_, i) => `\t--token-${i}: ${i}px;`).join("\n")

let root: string
const sheet = (text: string, name = "cutrow.css") => ({ path: join(root, "src", "theme", name), text })
const checks = (sheets: { path: string; text: string }[], compile: () => string | null = () => NOW) => presetDriftChecks("pkg", root, sheets, compile)

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "sable-preset-"))
	mkdirSync(join(root, ".sable", "presets"), { recursive: true })
	writeFileSync(join(root, ".sable", "presets", "cutrow.json"), JSON.stringify({ id: "cutrow" }))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe("preset drift", () => {
	it("reads a compiled preset's declarations per rule", () => {
		const d = presetDeclarations(NOW, "cutrow")
		expect(d.get(`${SEL}|--tone-1`)).toBe("oklch(70% 0.1 200)")
		expect(d.get(`${SEL}.dark, ${SEL} .dark, .dark ${SEL}:not(.light)|--tone-1`)).toBe("oklch(60% 0.1 200)")
		expect(presetDeclarations(NOW, "another").size).toBe(0)
	})

	it("passes a stylesheet that is what the preset compiles to, whatever its whitespace", () => {
		expect(checks([sheet(NOW.replace(/\t/g, "  ").replace(/\n/g, "\r\n"))])).toEqual([{ status: "pass", name: "preset:cutrow", detail: "src/theme/cutrow.css matches .sable/presets/cutrow.json." }])
	})

	it("warns when the stylesheet still declares tokens the preset no longer writes", () => {
		const [check] = checks([sheet(OLD)])
		expect(check.status).toBe("warn")
		expect(check.detail).toContain("1 token the preset no longer writes (--tone-edition)")
		expect(check.detail).toContain("1 it now writes that the stylesheet lacks (--tone-1)")
		expect(check.fix).toContain("sable preset --css .sable/presets/cutrow.json > src/theme/cutrow.css")
	})

	it("warns on a changed value, and leaves the app's own rules under the theme alone", () => {
		const own = `${SEL} .player { --bar: 4px }\n`
		expect(checks([sheet(NOW + own)])[0].status).toBe("pass")
		const [check] = checks([sheet(NOW.replace("oklch(60% 0.2 30)", "oklch(61% 0.2 30)") + own)])
		expect(check.detail).toContain("1 with another value (--primary)")
	})

	it("says nothing with no presets, no stylesheet for one, or a preset that does not compile", () => {
		expect(checks([sheet(":root { --primary: red }")])).toEqual([])
		// Styling something under the theme selector does not make a file the compiled copy.
		expect(checks([sheet(`${SEL} .player { color: red }\n${SEL} { --bar: 4px }`)], () => compiled(BIG, BIG))).toEqual([])
		expect(checks([sheet(OLD)], () => null)).toEqual([])
		rmSync(join(root, ".sable"), { recursive: true })
		expect(checks([sheet(OLD)])).toEqual([])
	})
})
