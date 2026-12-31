import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { describe, expect, it } from "vitest"
// @ts-expect-error -- plain JS build script, no types.
import { TEMPLATE, capture, record, renderRecordings, describeStep, nameSizes, parseOptions, planCaptures, renderRun, serveFolder } from "../../scripts/design-capture.mjs"
// @ts-expect-error -- plain JS build script, no types.
import { openBrowser } from "../../scripts/design-inspect.mjs"

const PKG_ROOT = resolve(__dirname, "..", "..")
const run = (args: string[]) => execFileSync(process.execPath, [join(PKG_ROOT, "bin", "sable.mjs"), "capture", ...args], { encoding: "utf8" })
const ids = (config: unknown, options = {}) => planCaptures(config, options).shots.map((shot: { id: string }) => shot.id)
const screens = [{ name: "home", path: "/" }, { name: "orders", path: "/orders" }]

describe("sable capture: the list", () => {
	it("requires a recipe for each declared state and allows only non-strict partial retakes", () => {
		const requiredStates = ["home", "orders"]
		expect(() => planCaptures({ screens }, { strict: true })).toThrow("--strict needs requiredStates")
		expect(() => planCaptures({ screens: [screens[0]], requiredStates })).toThrow("Missing required states: orders")
		expect(() => planCaptures({ screens, requiredStates: ["home", "home"] })).toThrow("distinct screen names")
		expect(() => planCaptures({ screens, requiredStates }, { only: ["home"], strict: true })).toThrow("Missing required states: orders")
		expect(planCaptures({ screens, requiredStates }, { only: ["home"] }).shots).toHaveLength(6)
		expect(planCaptures({ screens, requiredStates }, { strict: true }).shots).toHaveLength(12)
	})

	it("names each picture for its screen, size and mode, and lets a screen override", () => {
		expect(ids({ screens: [screens[0]] })).toEqual(["home-desktop-light", "home-desktop-dark", "home-mobile-light", "home-mobile-dark", "home-desktop-1920-light", "home-desktop-2560-light"])
		expect(planCaptures({ screens: [screens[0]] }).sizes.map((size: { height: number }) => size.height)).toEqual([900, 844, 1080, 1440])
		expect(ids({ widths: [1920], screens: [screens[0]] })).toEqual(["home-desktop-light", "home-desktop-dark"])
		expect(ids({ widths: [1440, 390], modes: ["dark"], screens: [screens[0], { ...screens[1], widths: [390], modes: ["light"] }] })).toEqual(["home-desktop-dark", "home-mobile-dark", "orders-mobile-light"])
	})
	it("checks coverage and the final result at each required size, without changing partial retakes", () => {
		const config = { screens, requiredStates: ["orders"], widths: [1200, 390] }
		expect(() => planCaptures(config, { strict: true, widths: [390] })).toThrow("Missing required capture: orders-desktop")
		expect(() => planCaptures(config, { strict: true, mode: "light" })).toThrow("Missing required capture: orders-desktop-dark")
		expect(() => parseOptions(["--record", "/orders", "--strict"])).toThrow("Run --record separately")
		const steps = [{ click: "#open" }, { waitFor: "#editor", on: "desktop" }]
		const editing = { ...config, screens: [{ ...screens[1], steps }] }
		expect(() => planCaptures(editing, { strict: true })).toThrow(/orders.*mobile.*waitFor/)
		expect(ids(editing, { widths: [390] })).toHaveLength(2)
		expect(planCaptures(TEMPLATE, { strict: true }).shots).toHaveLength(22)
	})
	it("keeps a file name when only one screen, mode or width is retaken", () => {
		const config = { widths: [1440, 1024, 390], screens }
		expect(ids(config, { only: ["orders"], widths: [1024], mode: "dark" })).toEqual(["orders-desktop-1024-dark"])
		expect(ids(config)).toContain("orders-desktop-1024-dark")
		expect(nameSizes([{ name: "tv", width: 1920, height: 1080 }, 768]).map((size: { name: string }) => size.name)).toEqual(["tv", "tablet"])
	})
	it("says which screen and step is wrong, and what it could have been", () => {
		const step = (value: unknown) => () => planCaptures({ screens: [{ ...screens[0], steps: [value] }] })
		expect(step({ clik: "x" })).toThrow('Screen "home", step 1 has an unknown key "clik". It takes: click')
		expect(step({ click: { name: "Save" } })).toThrow("needs a role, a text or a selector")
		expect(step({ click: ".a", press: "Enter" })).toThrow("give each its own step")
		expect(step({ wait: "Saved" })).toThrow('use "waitFor"')
		expect(step({ click: ".a", on: "phone" })).toThrow('"on" is one of desktop, mobile')
		expect(() => planCaptures({ screens: [screens[0], screens[0]] })).toThrow('Two screens are named "home"')
		expect(() => planCaptures({ screens }, { only: ["order"] })).toThrow('No screen named "order"')
	})
	it("prints a starter that is valid, and describes itself in --help", () => {
		expect(JSON.parse(run(["--template"]))).toEqual(TEMPLATE)
		expect(planCaptures(TEMPLATE).shots).toHaveLength(22)
		const help = run(["--help"])
		for (const flag of ["--template", "--base", "--serve", "--only", "--strict"]) expect(help).toContain(flag)
	}, 30_000)
	it("rejects flags it cannot use, and names steps the way a report reads", () => {
		expect(() => parseOptions(["--only", "--json"])).toThrow("--only needs a value")
		expect(() => parseOptions(["--base", "http://x", "--serve", "dist"])).toThrow("not both")
		expect(parseOptions(["design/a.json", "--only", "a,b", "--only", "c"])).toMatchObject({ file: "design/a.json", options: { only: ["a", "b", "c"] } })
		expect(describeStep({ click: { role: "button", name: "Save", nth: 2 } })).toBe('click button "Save" (number 2)')
		expect(describeStep({ type: "Oru", into: { selector: "#q" } })).toBe('type "Oru" into #q')
	})
	it("puts failures and suspects before the good news", () => {
		const text = renderRun({ seconds: 4, captures: [{ file: "o/a.png", screen: "a", size: "desktop", mode: "dark", changed: null, suspect: ['chart "Sales" has not drawn'] }], failed: [{ file: "b.png", screen: "b", size: "mobile", mode: "light", reason: 'step 2, click button "Next": nothing on the screen matched' }], stale: [], sheets: [], index: "o/index.html" })
		expect(text).toContain("1 captured, 1 suspect, 1 failed")
		expect(text.indexOf("Failed")).toBeLessThan(text.indexOf("Suspect"))
	})
})

describe("sable capture: serving a folder", () => {
	it("answers a route with the app, a missing file with 404, and nothing outside the folder", async () => {
		const dir = mkdtempSync(join(tmpdir(), "sable-serve-"))
		mkdirSync(join(dir, "dist"))
		writeFileSync(join(dir, "secret.txt"), "no")
		writeFileSync(join(dir, "dist", "index.html"), "app")
		const site = await serveFolder(join(dir, "dist"))
		try {
			expect(await (await fetch(`${site.base}/orders/12`)).text()).toBe("app")
			expect((await fetch(`${site.base}/gone.js`)).status).toBe(404)
			expect((await fetch(`${site.base}/..%2fsecret.txt`)).status).toBe(404)
		} finally {
			site.close()
			rmSync(dir, { recursive: true, force: true })
		}
		await expect(serveFolder(dir)).rejects.toThrow("no index.html")
	})
})

const hasBrowser = await openBrowser(PKG_ROOT).then((browser: { close: () => Promise<void> }) => browser.close().then(() => true), () => false)

/** One page that stands in for an app: its key names a theme, it has a dialog, and its charts draw late, or never. */
const APP = `<!doctype html><meta name="viewport" content="width=device-width"><style>
	*{box-sizing:border-box}h1{margin:0}body{margin:0;font:16px/24px sans-serif;background:#fff;color:#111}.dark body{background:#111;color:#eee}
	[role=dialog]{position:fixed;inset:100px 20px auto;padding:20px;background:#abc}footer{position:fixed;bottom:0;left:0;right:0;background:#c00;height:30px}
</style><body><main style="min-height:2000px"><h1>Orders</h1><button onclick="ask()">New order</button><div aria-roledescription="chart" aria-label="Sales" style="height:100px"></div></main><footer></footer><script>
	const route = location.pathname
	const key = route === "/own-key" ? "keel-color" : "sable-color-preference:parley"
	const apply = () => document.documentElement.classList.toggle("dark", (localStorage.getItem(key) ?? "dark") === "dark")
	apply(); if (route !== "/own-key") addEventListener("storage", apply)
	const draw = () => { document.querySelector("[aria-roledescription]").innerHTML = '<svg width="300" height="100"><path d="M0 90L150 10L300 60" stroke="#08f" fill="none" stroke-width="4"/></svg>' }
	if (route !== "/blank") setTimeout(draw, 300)
	function ask() { const box = document.createElement("div"); box.setAttribute("role", "dialog"); box.innerHTML = '<label>Customer <input></label><button onclick="this.nextSibling.textContent = this.parentNode.querySelector(\\'input\\').value ? \\'Saved\\' : \\'Enter a customer\\'">Save</button><p></p>'; document.querySelector("main").inert = true; document.body.append(box) }
</script>`

describe.skipIf(!hasBrowser)("sable capture: in a browser", () => {
	it("requires a visible, unambiguous result and checks it again when the still is taken", async () => {
		const root = mkdtempSync(join(tmpdir(), "sable-checkpoint-"))
		mkdirSync(join(root, "dist"))
		writeFileSync(join(root, "dist", "index.html"), `<!doctype html><meta name="viewport" content="width=device-width">
			<style>body{height:1600px} @media(min-height:1000px){#transient{display:none}}</style>
			<button id="edit" onpointerdown="this.dataset.pointer=event.pointerType" onclick="document.querySelector('dialog').showModal()">Edit</button>
			<dialog><button autofocus>Cancel</button></dialog>
			<p>Not saved</p><p style="opacity:0">Saved</p><p id="transient">Small window</p>
			<div inert id="inert">Hidden editor</div><span id="covered">Retry</span>
			<div style="position:absolute;inset:0;background:white"></div>
			<script>document.querySelector('#covered + div').style.inset = document.querySelector('#covered').offsetTop + 'px 0 auto 0'
				document.querySelector('#covered + div').style.height = '30px'</script>
			<div id="offscreen" style="margin-top:1200px">Done</div>`)
		const check = (name: string, waitFor: unknown) => ({ name, path: "/", steps: [{ waitFor }] })
		const cases = [
			{ name: "return-focus", path: "/", steps: [{ click: "#edit" }, { waitFor: "dialog[open]" }, { press: "Escape" }, { waitFor: "#edit[data-pointer=touch]:focus" }] },
			check("wrong-copy", { text: "Saved" }), check("ambiguous", "p"), check("inert", "#inert"),
			check("covered", "#covered"), check("offscreen", "#offscreen"), check("resized", "#transient"),
		]
		try {
			const config = { serve: "dist", widths: [390], modes: ["light"], screens: cases, requiredStates: cases.map((s) => s.name), timeout: 700 }
			const result = await capture(root, config, { strict: true })
			expect(result.failed.map((f: { screen: string }) => f.screen)).toEqual(cases.slice(1).map((s) => s.name))
			expect(result.failed[1].reason).toContain("visible matches")
			expect(result.failed.at(-1).reason).toContain("At capture")
			const [shot] = result.captures
			expect(shot).toMatchObject({ screen: "return-focus", width: 390, height: 844, motion: "reduced", mode: "light" })
			expect(shot.sha256).toBe(createHash("sha256").update(readFileSync(join(root, shot.file))).digest("hex"))
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 90_000)

	it("reaches states in the right mode, reports what is doubtful, and carries on past a step that fails", async () => {
		const root = mkdtempSync(join(tmpdir(), "sable-capture-"))
		mkdirSync(join(root, "dist"))
		writeFileSync(join(root, "dist", "index.html"), APP)
		const button = (name: string) => ({ click: { role: "button", name } })
		const config = {
			serve: "dist",
			out: "shots",
			widths: [390],
			timeout: 800,
			screens: [
				{ name: "home", path: "/" },
				{ name: "own-key", path: "/own-key", modes: ["light"] },
				{ name: "refused", path: "/", modes: ["light"], steps: [button("New order"), button("save"), { waitFor: { text: "Enter a customer" } }] },
				{ name: "saved", path: "/", modes: ["light"], steps: [button("New order"), { type: "Oru", into: { role: "textbox", name: "Customer" } }, button("Save"), { waitFor: { text: "Saved" } }] },
				{ name: "blank", path: "/blank", modes: ["light"] },
				{ name: "stuck", path: "/", modes: ["light"], steps: [button("Export")] },
			],
		}
		try {
			const first = await capture(root, config)
			expect(first.failed).toHaveLength(1)
			expect(first.failed[0]).toMatchObject({ screen: "stuck", reason: expect.stringContaining('step 1, click button "Export": nothing on the screen matched. On screen with that role: "New order"') })
			expect(first.captures.filter((entry: { suspect?: string[] }) => entry.suspect)).toEqual([expect.objectContaining({ screen: "blank", suspect: ['chart "Sales" has not drawn'] })])
			// Modes set through the stored preference, so nothing had to be forced.
			expect(JSON.stringify(first)).not.toContain("no stored color preference")
			const file = (name: string) => readFileSync(join(root, "shots", name))
			const height = (name: string) => file(name).readUInt32BE(20)
			expect(height("home-mobile-light.png")).toBe(2000)
			expect(height("refused-mobile-light.png")).toBe(844)
			expect(file("home-mobile-dark.png").equals(file("home-mobile-light.png"))).toBe(false)
			expect(readdirSync(join(root, "shots"))).toEqual(expect.arrayContaining(["index.html", "contact-sheet-mobile.png", "captures.json"]))
			expect(existsSync(join(root, "shots", "stuck-mobile-light.png"))).toBe(false)

			// Two sizes of one width, from .sable/inspect.json: retaking one screen keeps both of the others' pictures.
			mkdirSync(join(root, ".sable"))
			writeFileSync(join(root, ".sable", "inspect.json"), JSON.stringify({ widths: [800, 800], heights: [600, 900] }))
			const sized = { serve: "dist", out: "sized", modes: ["light"], screens: [{ name: "home", path: "/" }, { name: "own-key", path: "/own-key" }] }
			const both = (await capture(root, sized)).captures.map((entry: { file: string }) => entry.file)
			expect(new Set(both).size).toBe(4)
			const partial = await capture(root, sized, { only: ["home"] })
			expect(partial.stale).toEqual([])
			expect(JSON.parse(readFileSync(join(root, "sized", "captures.json"), "utf8")).captures).toHaveLength(4)

			const again = await capture(root, config, { only: ["home"], mode: "dark" })
			expect(again.captures.map((entry: { file: string; changed: boolean }) => [entry.file, entry.changed])).toEqual([["shots/home-mobile-dark.png", false]])
			expect(JSON.parse(readFileSync(join(root, "shots", "captures.json"), "utf8")).captures).toHaveLength(6)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 180_000)

	it("films a hand-over that flickers, and calls a fade a fade", async () => {
		const root = mkdtempSync(join(tmpdir(), "sable-record-"))
		mkdirSync(join(root, "dist"))
		writeFileSync(join(root, "dist", "index.html"), `<!doctype html><body><h1>Car</h1><div id="a" style="width:700px;height:500px;background:#247;transition:opacity .4s"></div><button onclick="a.style.background='#fff';setTimeout(()=>a.style.background='#247',60)">Swap</button><button onclick="a.style.opacity=.2">Fade</button>`)
		const swap = (name: string) => ({ name: name.toLowerCase(), path: "/", modes: ["light"], steps: [{ click: { role: "button", name } }] })
		try {
			const config = { serve: "dist", out: "shots", screens: [swap("Swap"), swap("Fade")] }
			const { recordings } = await record(root, config, "swap")
			expect(recordings).toHaveLength(1)
			expect(recordings[0].flickers).toHaveLength(1)
			expect(recordings[0].flickers[0].share).toBeGreaterThan(0.1)
			expect(existsSync(join(root, recordings[0].strip))).toBe(true)
			expect(JSON.parse(readFileSync(join(root, recordings[0].dir, "recording.json"), "utf8")).timeline).toHaveLength(recordings[0].frames)
			expect(renderRecordings({ recordings })).toContain("Possible flicker: 1. at ")
			expect((await record(root, config, "fade")).recordings[0].flickers).toEqual([])
			// A path on its own needs no entry in the file.
			expect((await record(root, { ...config, requiredStates: ["swap", "fade"] }, "/other", { mode: "light" })).recordings[0]).toMatchObject({ id: "other-desktop-light" })
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 120_000)

	it("slows down for a server that drops requests, draws WebGL, and says what a page never finished", async () => {
		let busy = 0
		const server = createServer((request, response) => {
			if (request.url === "/never.png") return
			if (request.url?.endsWith(".css")) {
				if (busy) return void response.writeHead(503).end()
				busy++
				return void setTimeout(() => {
					busy--
					response.writeHead(200, { "content-type": "text/css" }).end("p{color:red}")
				}, 700)
			}
			const body = request.url === "/gl" ? `<canvas id="c" width="300" height="200"></canvas><script>const g=c.getContext("webgl");g.enable(g.SCISSOR_TEST);(function f(){g.scissor(0,0,300,200);g.clearColor(.2,.4,.9,1);g.clear(16384);g.scissor(50,50,80,80);g.clearColor(1,1,0,1);g.clear(16384);requestAnimationFrame(f)})()</script>` : request.url === "/hang" ? `<h1>Hang</h1><img src="/never.png">` : `<link rel="stylesheet" href="${request.url}.css"><p>Small</p>`
			response.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><body>${body}`)
		})
		await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
		const root = mkdtempSync(join(tmpdir(), "sable-capture-"))
		const at = (path: string) => ({ name: path, path: `/${path}` })
		try {
			const config = { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, out: "shots", widths: [800], modes: ["light"], screens: [at("one"), at("two"), at("three"), at("gl"), at("hang")] }
			const result = await capture(root, config, { jobs: 2 })
			expect(result.failed).toEqual([])
			expect(result.slowed.retaken.length).toBeGreaterThan(0)
			expect(renderRun(result)).toContain("Next time: --jobs 1")
			const of = (screen: string) => result.captures.find((entry: { screen: string }) => entry.screen === screen)
			expect(of("gl").suspect).toBeUndefined()
			expect(of("hang").notes.join(" ")).toMatch(/never finished loading \(20s, still waiting for .*never\.png\)/)
		} finally {
			server.closeAllConnections()
			server.close()
			rmSync(root, { recursive: true, force: true })
		}
	}, 120_000)
})
