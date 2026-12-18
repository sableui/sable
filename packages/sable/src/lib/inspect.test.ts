import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { describe, expect, it } from "vitest"
// @ts-expect-error — a plain .mjs script, shipped as-is.
import { INSPECT_CHECKS, PROBE_SOURCE, accept, readAccepted, render, renderCaptures, summarize } from "../../scripts/design-inspect.mjs"
import { FOUNDATIONS } from "../foundations"

const PKG_ROOT = resolve(__dirname, "..", "..")

describe("sable inspect", () => {
	it("ties every check to a rule in the foundation it names, and every named check to a real one", () => {
		const ids = new Set(INSPECT_CHECKS.map((check: { id: string }) => check.id))
		const named = new Map<string, string>()
		for (const foundation of FOUNDATIONS) {
			for (const entry of [...foundation.rules, ...foundation.noGos]) {
				for (const id of entry.inspect ?? []) {
					expect(ids.has(id), `${foundation.slug}: ${id}`).toBe(true)
					named.set(id, foundation.slug)
				}
			}
		}
		for (const check of INSPECT_CHECKS) expect(named.get(check.id), check.id).toBe(check.foundation)
	})

	it("generates the review checklist from the rules", () => {
		const review = readFileSync(join(PKG_ROOT, "llms", "reference", "craft-review.md"), "utf8")
		for (const check of INSPECT_CHECKS) expect(review, check.id).toContain(`\`${check.id}\``)
		expect(review).toContain("Judged on the rendered screen")
		// A gated rule is sable check's job, not the reviewer's.
		expect(review).not.toContain("Pick a role or a step. Never invent a shade.")
	})

	it("ships a probe that is one self-contained expression", () => {
		expect(PROBE_SOURCE.startsWith("(function probe()")).toBe(true)
		expect(PROBE_SOURCE.endsWith(")()")).toBe(true)
		expect(() => new Function(`return ${PROBE_SOURCE.slice(0, -2)}`)).not.toThrow()
		expect(PROBE_SOURCE).not.toMatch(/\bINSPECT_CHECKS\b|\brequire\(|\bimport\(/)
	})

	it("reports how many sizes a screen uses, whether or not a check fired", () => {
		const page = { url: "http://localhost/", viewport: { width: 1280, height: 800 }, mode: "dark", findings: [], counts: {}, stats: { saturatedShare: 0, mediaShare: 0, typeSizes: [12, 14, 16, 24], controlHeights: [32, 40] } }
		const narrow = { ...page, viewport: { width: 390, height: 844 }, stats: { ...page.stats, typeSizes: [12, 14, 16, 20, 28] } }
		const text = render(summarize([page, narrow]))
		expect(text).toContain("5 font sizes, 2 control heights")
		// A probe result from before the stats existed still formats.
		expect(render(summarize([{ ...page, stats: { saturatedShare: 0, mediaShare: 0 } }]))).not.toContain("font sizes")
		for (const id of ["type-size-count", "control-height-count", "text-overflow"]) expect(INSPECT_CHECKS.map((check: { id: string }) => check.id)).toContain(id)
	})

	it("lists a capture set with what to judge, and never claims to score it", () => {
		const text = renderCaptures([{ file: ".sable/review/1280-dark.png", what: "1280px, dark, full page" }])
		expect(text).toContain(".sable/review/1280-dark.png")
		expect(text).toContain("sable docs craft-review")
		expect(text).toContain("did not build the page")
		expect(text).toContain("Not captured")
	})

	it("reports findings as suggestions and moves an accepted one out of them", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-inspect-"))
		try {
			const result = {
				url: "http://localhost/",
				viewport: { width: 1280, height: 800 },
				mode: "light",
				findings: [
					{ check: "measure", selector: "p.lede", text: "Long copy", detail: "about 110 characters a line" },
					{ check: "centred-paragraph", selector: "p.quote", text: "Centred", detail: "5 centred lines" },
					{ check: "not-a-check", selector: "div", text: "", detail: "" },
				],
				counts: { measure: 9, "centred-paragraph": 1 },
				stats: { saturatedShare: 0.04, mediaShare: 0 },
			}
			const before = summarize([result], readAccepted(root))
			expect(before.suggestions.map((s: { id: string }) => s.id)).toEqual(["measure", "centred-paragraph"])
			expect(before.suggestions[0].count).toBe(9)
			expect(before.suggestions[0].docs).toBe("sable docs typography")
			expect(render(before)).toContain("Not failures")

			expect(() => accept(root, "centred-paragraph", "no")).toThrow(/reason/)
			expect(() => accept(root, "nope", "The client asked for it.")).toThrow(/No check/)
			accept(root, "centred-paragraph", "The client's brand book centres testimonial copy.")
			const after = summarize([result], readAccepted(root))
			expect(after.suggestions.map((s: { id: string }) => s.id)).toEqual(["measure"])
			expect(after.accepted[0].reason).toContain("brand book")
			expect(render(after)).toContain("Kept by direction")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})
})
