import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
// @ts-expect-error Plain JS tool shipped with the CLI.
import { gapChecks, gapId, gapReport, nearMatches, readGaps } from "../../scripts/gaps.mjs"

// Cases start the real command, which is slow when every suite runs at once.
vi.setConfig({ testTimeout: 60_000 })

let pkg: string
let app: string

const GAP = {
	id: "signature-pad",
	need: "a signature pad",
	search: "signature",
	found: ["component:FileDropzone"],
	missing: "a SignaturePad",
	standIn: ["src/Signature.tsx"],
	near: "FileDropzone",
	version: "0.26.0",
	recorded: "2026-12-02",
}

function record(gaps: unknown[]) {
	mkdirSync(join(app, ".sable"), { recursive: true })
	writeFileSync(join(app, ".sable/gaps.json"), JSON.stringify({ gaps }))
}

/** A search that returns the same parts whatever it is asked. */
const returns = (...hits: string[]) => () => hits

beforeEach(() => {
	pkg = mkdtempSync(join(tmpdir(), "sable-pkg-"))
	app = mkdtempSync(join(tmpdir(), "sable-app-"))
	mkdirSync(join(app, "src"))
	writeFileSync(join(app, "src/Signature.tsx"), "export {}")
	writeFileSync(join(pkg, "CHANGELOG.md"), "# What's new\n\n## 0.27.0\n\n- **`FileDropzone` takes a drawn signature.** Added.\n\n## 0.26.0\n\n- **Older.** Old.\n")
})
afterEach(() => {
	rmSync(pkg, { recursive: true, force: true })
	rmSync(app, { recursive: true, force: true })
})

describe("sable gap", () => {
	it("names a gap by what is needed, without the filler words", () => {
		expect(gapId("a signature pad")).toBe("signature-pad")
		expect(gapId("A multi-line message field for the driver")).toBe("multi-line-message-field-driver")
		expect(gapId("???")).toBe("gap")
	})

	it("has nothing to say in a project with no gaps file", () => {
		expect(readGaps(app)).toEqual([])
		expect(gapChecks(pkg, app, "0.26.0", returns())).toEqual([])
	})

	it("notes an open gap on the version it was recorded for, without searching again", () => {
		record([GAP])
		const search = () => {
			throw new Error("searched")
		}
		const [check] = gapChecks(pkg, app, "0.26.0", search)
		expect(check).toMatchObject({ status: "info", name: "gap:signature-pad" })
		expect(check.detail).toContain("not reported yet")
	})

	it("warns after an upgrade when the search returns a part it did not before", () => {
		record([{ ...GAP, near: undefined }])
		const [check] = gapChecks(pkg, app, "0.27.0", returns("component:FileDropzone", "component:SignaturePad"))
		expect(check.status).toBe("warn")
		expect(check.detail).toContain("now returns SignaturePad")
		expect(check.detail).not.toContain("FileDropzone")
		expect(check.fix).toContain("sable gap signature-pad --close --with")
	})

	it("cites the nearest component's changelog since the gap was recorded", () => {
		record([GAP])
		const [check] = gapChecks(pkg, app, "0.27.0", returns("component:FileDropzone"))
		expect(check.status).toBe("warn")
		expect(check.detail).toContain("0.27.0: `FileDropzone` takes a drawn signature")
		expect(check.detail).not.toContain("Older")
	})

	it("stays a note after an upgrade that changed nothing for it", () => {
		record([{ ...GAP, near: "Card" }])
		expect(gapChecks(pkg, app, "0.27.0", returns("component:FileDropzone"))[0].status).toBe("info")
	})

	it("warns when every stand-in file is gone", () => {
		record([{ ...GAP, standIn: ["src/Removed.tsx"] }])
		const [check] = gapChecks(pkg, app, "0.26.0", returns())
		expect(check).toMatchObject({ status: "warn", fix: "sable gap signature-pad --close" })
	})

	it("fails on a gaps file it cannot read, and never otherwise", () => {
		mkdirSync(join(app, ".sable"), { recursive: true })
		writeFileSync(join(app, ".sable/gaps.json"), "{")
		expect(gapChecks(pkg, app, "0.26.0", returns())[0]).toMatchObject({ status: "fail", name: "gaps" })
	})

	it("reports the most repeated need first", () => {
		const twice = { ...GAP, id: "photo-capture", need: "a photo capture", standIn: ["src/A.tsx", "src/B.tsx"] }
		const text = gapReport([GAP, twice], { version: "0.26.0", issues: "https://example.test/issues" })
		expect(text.indexOf("## a photo capture")).toBeLessThan(text.indexOf("## a signature pad"))
		expect(text).toContain("**Stand-ins (2):** `src/A.tsx`, `src/B.tsx`")
		expect(text).toContain('`sable search "signature"` at 0.26.0 → FileDropzone')
	})

	it("shows the part a search missed before the record is believed, and stays quiet when there is none", () => {
		const root = resolve(__dirname, "..", "..")
		const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"))
		// Recorded by a real build, which searched "drag to rotate object canvas" and never met useRange.
		const turn = { need: "A surface that turns: drag sideways or arrow keys to rotate an object", missing: "A headless Slider or a TurnSurface: the value model, keys and aria of Slider on an element with no track or thumb", near: "Slider" }
		expect(nearMatches(registry, turn)[0]).toMatchObject({ name: "useRange", on: "Slider", retrieve: expect.stringContaining("sable component Slider --example") })
		expect(nearMatches(registry, { need: "A mask that fades a drawn object into its ground", missing: "A fade utility for media (one or more sides), as Scroller has for scroll edges", near: "MediaImage" })).toEqual([])

		const recorded = spawnSync(process.execPath, [join(root, "bin", "sable.mjs"), "gap", turn.need, "--search", "drag to rotate object canvas", "--missing", turn.missing, "--near", "Slider", "--stand-in", "src/Signature.tsx"], { cwd: app, encoding: "utf8" })
		expect(recorded.status).toBe(0)
		expect(recorded.stdout.indexOf("useRange (with Slider)")).toBeLessThan(recorded.stdout.indexOf("Recorded"))
		expect(recorded.stdout).toContain("--close --with useRange")
		// The record itself keeps its shape.
		expect(readGaps(app)[0]).not.toHaveProperty("nearMatches")
	}, 30_000)
})
