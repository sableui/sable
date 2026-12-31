import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
// @ts-expect-error Plain JS shipped with the CLI.
import { assetOptions, planCrop } from "../../scripts/design-assets.mjs"
// @ts-expect-error Plain JS shipped with the CLI.
import { openBrowser } from "../../scripts/design-inspect.mjs"

const root = resolve(__dirname, "../..")
const cli = join(root, "bin/sable.mjs")
const dirs: string[] = []
function fixture() {
	const dir = mkdtempSync(join(tmpdir(), "sable-assets-"))
	dirs.push(dir)
	return dir
}
afterEach(() => {
	for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})
function run(cwd: string, ...args: string[]) {
	const result = spawnSync(process.execPath, [cli, "assets", ...args, "--json"], { encoding: "utf8", cwd, timeout: 45000 })
	const output = JSON.parse(result.stdout || result.stderr)
	return { ...output, code: output.code ?? result.status }
}

describe("sable assets", () => {
	const square = { width: 100, height: 100 }
	it("computes CSS position from overflow on either axis and identifies impossible crops", () => {
		expect(planCrop(200, 100, square, [35, 20, 65, 80])).toMatchObject({ subject: "centered", objectPosition: "50% 50%" })
		expect(planCrop(200, 100, square, [70, 20, 90, 80])).toMatchObject({ subject: "repositioned", left: 40, objectPosition: "80% 50%" })
		expect(planCrop(100, 200, square, [10, 5, 90, 45])).toMatchObject({ subject: "repositioned", top: 5, objectPosition: "50% 10%" })
		expect(planCrop(200, 100, square, [10, 10, 90, 80]).subject).toBe("clipped")
		expect(planCrop(100, 100, square, [0, 0, 100, 100]).subject).toBe("centered")
		expect(planCrop(200, 100, square).subject).toBe("unmarked")
	})
	it("validates input and refuses ambiguous geometry", () => {
		for (const bad of ["20,10,20,100", "70,10,60,20", "0,0,20,101", "0,,50,40", "a,5,6,7"]) {
			expect(() => assetOptions(["a.png", "--keep", bad])).toThrow("--keep")
		}
		expect(() => assetOptions(["image.jpg", "--ink", "112233"])).toThrow("--text-box")
		expect(() => assetOptions(["image.jpg", "--frames", "320x0"])).toThrow("--frames")
		expect(() => assetOptions(["image.jpg", "--frames", Array(5).fill("640x480").join(",")])).toThrow("four")
	})
	it("lists only regular direct assets without launching a browser or writing output", () => {
		const dir = fixture()
		mkdirSync(join(dir, "nested"))
		for (const path of ["b.png", "a.WOFF2", ".private.jpg", "notes.txt", "nested/c.png"]) writeFileSync(join(dir, path), "abc")
		const result = run(dir, ".", "--list")
		expect(result.type).toBe("assets.list")
		expect(result.data.bytes).toBe(6)
		expect(result.data.items.map((entry: { file: string }) => entry.file)).toEqual(["a.WOFF2", "b.png"])
		expect(run(dir, ".", "--keep", "0,0,50,50").code).toBe("ERR_ASSETS")
		expect(run(dir, "notes.txt").code).toBe("ERR_ASSETS")
		expect(existsSync(join(dir, ".sable"))).toBe(false)
	}, 30000)
	it("lets a large collection be listed without silently dropping items from its preview", () => {
		const dir = fixture()
		for (let i = 0; i < 17; i++) writeFileSync(join(dir, i + ".png"), "image")
		expect(run(dir, ".", "--list").data.items).toHaveLength(17)
		expect(run(dir, ".")).toMatchObject({ code: "ERR_ASSETS", message: expect.stringContaining("--list") })
		expect(existsSync(join(dir, ".sable"))).toBe(false)
	}, 30000)
})

const browser = await openBrowser(root).then(async (b: { close: () => Promise<void> }) => { await b.close(); return true }, () => false)
const font = ["C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf"].find((path) => existsSync(path))
describe.skipIf(!browser)("sable assets in Chromium", { timeout: 60000 }, () => {
	it("measures the marked box after repositioning, preserves input and keeps both reviews", () => {
		const dir = fixture()
		const file = join(dir, "split.svg")
		const source = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="100" height="100" fill="black"/><rect x="100" width="100" height="100" fill="white"/></svg>'
		writeFileSync(file, source)
		const args = ["split.svg", "--frames", "100x100", "--text-box", "30,30,70,70", "--ink", "000000"]
		const first = run(dir, ...args)
		expect(first.type, first.message).toBe("assets.review")
		const centered = first.data.items[0].frames[0]
		expect(centered.contrast.inks[0]).toMatchObject({ minimum: 1, below45: 800 })
		const second = run(dir, ...args, "--keep", "70,10,98,90")
		const [item] = second.data.items
		expect(item.frames[0]).toMatchObject({ subject: "repositioned", textOverSubject: true, objectPosition: "96% 50%" })
		expect(item.frames[0].contrast.inks[0]).toMatchObject({ minimum: 21, below45: 0 })
		expect(item.sha256).toBe(createHash("sha256").update(source).digest("hex"))
		expect(readFileSync(file, "utf8")).toBe(source)
		expect(second.data.sheet).not.toBe(first.data.sheet)
		for (const { sheet, report } of [first.data, second.data]) {
			expect(readFileSync(join(dir, sheet)).subarray(1, 4).toString()).toBe("PNG")
			expect(JSON.parse(readFileSync(join(dir, report), "utf8")).sheet).toBe(sheet)
		}
	})
	it("keeps an unknown background unmeasured and rejects a corrupt asset", () => {
		const dir = fixture()
		writeFileSync(join(dir, "empty.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"/>')
		const result = run(dir, "empty.svg", "--frames", "50x50", "--text-box", "0,0,100,100")
		const measured = result.data.items[0].frames[0].contrast
		expect(measured).toMatchObject({ opaque: 0, transparent: 2500 })
		expect(measured.inks.map((ink: { minimum: number | null }) => ink.minimum)).toEqual([null, null])
		writeFileSync(join(dir, "bad.jpg"), "not a photo")
		expect(run(dir, "bad.jpg").code).toBe("ERR_ASSETS")
		expect(readdirSync(join(dir, ".sable/captures/assets"))).toHaveLength(1)
	})
	it.skipIf(!font)("reports the font Chromium actually painted for the supplied words", () => {
		const dir = fixture()
		const sample = "Paid 123 <item>"
		const output = run(dir, font!, "--sample", sample)
		expect(output.data.items[0]).toMatchObject({ kind: "font", fallback: false, sample, fonts: [expect.objectContaining({ isCustomFont: true })] })
	})
})
