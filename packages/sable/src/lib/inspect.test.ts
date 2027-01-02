import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { renderToStaticMarkup } from "react-dom/server"
import { reiconIconSet } from "../icon-sets/reicon"
import { afterAll, describe, expect, it } from "vitest"
// @ts-expect-error — a plain .mjs script, shipped as-is.
import { DEFAULT_WIDTHS, FINISH_LIMITS, INSPECT_BREAKAGE, INSPECT_CHECKS, INSPECT_FINISH, INSPECT_IDS, INSPECT_OBSERVATIONS, PROBE_SOURCE, accept, browserCommand, heightFor, inspectUrl, installedBrowsers, launchWithFallback, measureFinish, measureFocus, openBrowser, planEdges, readAccepted, readSizes, render, renderCaptures, resolveLibrary, summarize } from "../../scripts/design-inspect.mjs"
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
		expect(PROBE_SOURCE.startsWith("(function probe(")).toBe(true)
		// The finish maths and its limits travel with it, as arguments.
		expect(PROBE_SOURCE).toContain("(function measureFinish(")
		expect(PROBE_SOURCE.endsWith(`${JSON.stringify(FINISH_LIMITS)})`)).toBe(true)
		expect(() => new Function(`return () => ${PROBE_SOURCE}`)).not.toThrow()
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

const page = (over: Record<string, unknown> = {}) => ({ url: "http://localhost/", viewport: { width: 1280, height: 800 }, mode: "light", findings: [], counts: {}, stats: { saturatedShare: 0, mediaShare: 0 }, ...over })

describe("sable inspect: what it says", () => {
	it("never ends on silence that reads as approval", () => {
		const text = render(summarize([page()]))
		expect(text).not.toMatch(/no suggestions/i)
		expect(text).toContain("That is not design approval")
		expect(text).toContain("Not measured")
		expect(text.trim().split("\n").at(-1)).toContain("sable docs design-critique")
	})

	it("gives every observation a reason and a question, and lets one be kept", () => {
		for (const item of [...INSPECT_OBSERVATIONS, ...INSPECT_FINISH]) {
			expect(item.why.length, item.id).toBeGreaterThan(20)
			expect(item.question.trimEnd(), item.id).toMatch(/\?/)
			expect(INSPECT_IDS).toContain(item.id)
		}
		expect(new Set(INSPECT_IDS).size).toBe(INSPECT_IDS.length)
		const root = mkdtempSync(join(tmpdir(), "sable-inspect-"))
		try {
			const result = page({ findings: [{ check: "metric-card-row", selector: "div", text: "", detail: "4 cards of the same size" }], counts: { "metric-card-row": 1 } })
			const before = summarize([result], readAccepted(root))
			expect(before.suggestions).toEqual([])
			expect(before.observations.map((item: { id: string }) => item.id)).toEqual(["metric-card-row"])
			expect(render(before)).toContain("Why it matters:")
			expect(render(before)).toContain("Ask: Which one number")
			accept(root, "metric-card-row", "The brief asks for four equal metrics.")
			const after = summarize([result], readAccepted(root))
			expect(after.observations).toEqual([])
			expect(render(after)).toContain("Kept by direction")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})

	it("lists breakage before suggestions, and prints accent coverage as a number", () => {
		const text = render(summarize([page({
			findings: [{ check: "measure", selector: "p", text: "", detail: "" }, { check: "page-overflow", selector: "main", text: "", detail: "the page is 642px wide in 390px" }],
			counts: { measure: 1, "page-overflow": 1 },
			stats: { saturatedShare: 0, mediaShare: 0, accentShare: 0.0057 },
		})]))
		expect(INSPECT_BREAKAGE.map((item: { id: string }) => item.id)).toContain("page-overflow")
		expect(text.indexOf("page-overflow")).toBeLessThan(text.indexOf("measure —"))
		expect(text).toContain("0.6% of pixels")
	})
})

describe("sable inspect: finding a browser", () => {
	const missing = new Error("Could not find Chrome (ver. 160.0.0.0).")
	it("falls back to an installed browser and says which", async () => {
		const launch = async (options: { executablePath?: string }) => {
			if (options.executablePath !== "/edge") throw missing
			return "browser"
		}
		const found = await launchWithFallback("puppeteer", launch, () => [{ name: "Google Chrome", path: "/broken" }, { name: "Microsoft Edge", path: "/edge" }])
		expect(found.browser).toBe("browser")
		expect(found.note).toContain("Microsoft Edge")
	})
	it("prints the fix when there is none, and leaves other failures alone", async () => {
		const error = await launchWithFallback("puppeteer", async () => { throw missing }, () => []).catch((e: unknown) => e)
		expect(error.code).toBe("ERR_INSPECT_BROWSER_MISSING")
		expect(error.suggestions.join("\n")).toContain("npx puppeteer browsers install chrome")
		expect(error.suggestions.join("\n")).toContain("PUPPETEER_EXECUTABLE_PATH")
		await expect(launchWithFallback("puppeteer", async () => { throw new Error("Crashed") }, () => [])).rejects.toThrow("Crashed")
	})
	it("takes the newest cached Chrome first", () => {
		const found = installedBrowsers({ env: {}, platform: "win32", home: "/home", exists: (path: string) => path.includes("chrome-win64"), list: () => ["win64-99.0.1.2", "win64-154.0.1.2", "win64-154.0.1.10"] })
		expect(found.map((item: { path: string }) => /win64-([\d.]+)/.exec(item.path)?.[1])).toEqual(["154.0.1.10", "154.0.1.2", "99.0.1.2"])
	})
})

describe("sable inspect: finding a browser library", () => {
	it("takes the app's own, then one beside Sable, and otherwise names one command", () => {
		// The lookup is given, since a real one also finds libraries in the folders above a temp project.
		const having = (app: string[], sable: string[]) => (base: string, name: string) => {
			if ((base === "/app" ? app : sable).includes(name)) return `${base}/${name}`
			throw new Error("not found")
		}
		expect(resolveLibrary("/app", having(["puppeteer-core"], ["puppeteer"]))).toEqual({ name: "puppeteer-core", path: "/app/puppeteer-core" })
		expect(resolveLibrary("/app", having([], ["playwright"])).name).toBe("playwright")
		expect(resolveLibrary("/app", having([], []))).toBeNull()
		const root = mkdtempSync(join(tmpdir(), "sable-library-"))
		try {
			writeFileSync(join(root, "package.json"), JSON.stringify({ packageManager: "pnpm@10.0.0" }))
			expect(browserCommand(root, [{ name: "Google Chrome", path: "/chrome" }])).toBe("pnpm add -D puppeteer-core")
			expect(browserCommand(root, [])).toBe("pnpm add -D puppeteer")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})
	it("drives the browser PUPPETEER_EXECUTABLE_PATH names before any other", () => {
		const found = installedBrowsers({ env: { PUPPETEER_EXECUTABLE_PATH: "/mine/chrome", ProgramFiles: "/pf" }, platform: "win32", home: "/home", exists: () => true, list: () => [] })
		expect(found[0].path).toBe("/mine/chrome")
		expect(found.length).toBeGreaterThan(1)
	})
	it("takes a flag as --name=value, and says what is wrong with an address or a flag left empty", () => {
		const said = (...args: string[]) => JSON.parse(spawnSync(process.execPath, [join(PKG_ROOT, "bin", "sable.mjs"), "inspect", ...args], { encoding: "utf8", cwd: tmpdir() }).stderr)
		expect(said("localhost:5173", "--widths=1280").message).toBe('"localhost:5173" is not an address. Start it with http://.')
		expect(said("http://localhost:5173", "--widths=12").message).toContain("--widths takes viewport widths")
		expect(said("http://localhost:5173", "--captures")).toMatchObject({ code: "ERR_BAD_FLAG", message: "--captures needs a value." })
	}, 30_000)
	it("documents the variable and the size file in --help", () => {
		const help = spawnSync(process.execPath, [join(PKG_ROOT, "bin", "sable.mjs"), "inspect", "--help"], { encoding: "utf8" }).stdout
		expect(help).toContain("PUPPETEER_EXECUTABLE_PATH")
		expect(help).toContain(".sable/inspect.json")
		expect(help).toContain("--edges")
	}, 30_000)
})

describe("sable inspect: colour modes and sizes", () => {
	it("bounds the extra views and respects the requested range and inclusive CSS limits", () => {
		const queries = ["(max-width: 399px)", "(min-width: 40em)", "(width < 40rem)", "(max-width: 720px)", "(width > 720px)", "(width >= 899.75px)", "(min-height: 768px)", "(width <= 1200px)"]
		expect(planEdges({ queries, unreadable: 1 }, [400, 640, 1200])).toEqual({ added: [639, 720, 721, 899, 900], unreadable: 1, skipped: [] })
		const many = Array.from({ length: 8 }, (_, i) => `(min-width: ${500 + 10 * i}px)`)
		const spread = planEdges({ queries: many, unreadable: 0 }, [320, 1440])
		expect(spread.added).toHaveLength(12)
		expect(spread.added).toEqual(expect.arrayContaining([499, 500, 569, 570]))
		expect(spread.skipped).toHaveLength(2)
	})

	it("spreads a crowded set across the range and reports only genuinely uncovered boundaries", () => {
		const queries = [420, 500, 501, 541, 560, 600, 760, 800, 1024, 1440, 1536, 1800, 2000].map(w => `(min-width: ${w}px)`)
		const edges = planEdges({ queries, unreadable: 0 }, [390, 1440, 2560])
		expect(edges.added).toEqual(expect.arrayContaining([419, 420, 1023, 1024, 1999, 2000]))
		expect(edges.added.length).toBeLessThanOrEqual(12)
		expect(edges.added).not.toContain(1440)
		expect(planEdges({ queries: [...queries].reverse(), unreadable: 0 }, [390, 1440, 2560])).toEqual(edges)
		const close = planEdges({ queries: [500,501,502,700,900,1100,1300].map(w => `(min-width: ${w}px)`), unreadable: 0 }, [390, 1440])
		expect(close.skipped).toEqual([])
	})
	const faint = (mode: string, detail: string, width = 1280) => page({ mode, viewport: { width, height: 800 }, findings: [{ check: "faint-structure", selector: "div.panel", text: "", detail }], counts: { "faint-structure": 1 } })

	it("names the mode of every finding when both were measured, and only then", () => {
		const both = render(summarize([faint("light", "1.02:1"), faint("dark", "1.06:1")]))
		expect(both).toContain("1280px light  div.panel — 1.02:1")
		expect(both).toContain("1280px dark  div.panel — 1.06:1")
		expect(render(summarize([faint("light", "1.02:1"), faint("dark", "1.02:1")]))).toContain("1280px light + dark  div.panel — 1.02:1")
		expect(render(summarize([faint("dark", "1.02:1")]))).toContain("1280px  div.panel — 1.02:1")
		const lead = (mode: string) => page({ mode, findings: [{ check: "no-lead", selector: "h1", text: "", detail: "three things" }], counts: { "no-lead": 1 } })
		expect(render(summarize([lead("light"), lead("dark")]))).toContain("1280px light + dark  three things")
	})

	it("reads the product's own sizes from .sable/inspect.json, and --accept keeps them", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-inspect-"))
		const write = (value: unknown) => writeFileSync(join(root, ".sable", "inspect.json"), JSON.stringify(value))
		try {
			expect(readSizes(root)).toBeNull()
			mkdirSync(join(root, ".sable"))
			write({ accepted: [] })
			expect(readSizes(root)).toBeNull()
			write({ widths: [1440, 1024], heights: [900] })
			expect(readSizes(root)).toEqual({ widths: [1440, 1024], heights: [900] })
			accept(root, "no-lead", "An operator console: every reading is equal.")
			accept(root, "mono-figures", "An operator console: readings are machine values.")
			expect(readSizes(root)).toEqual({ widths: [1440, 1024], heights: [900] })
			expect(readAccepted(root).map((entry: { check: string }) => entry.check)).toEqual(["no-lead", "mono-figures"])
			for (const bad of [{ widths: [] }, { widths: "1440" }, { widths: [12] }, { widths: [1440], heights: [900, 700] }]) {
				write(bad)
				expect(() => readSizes(root), JSON.stringify(bad)).toThrow(/widths and heights/)
			}
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})

	it("says an instrument strip is an answer, and keeps one that was accepted", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-inspect-"))
		const ids = ["no-lead", "mono-figures"]
		try {
			const result = page({ findings: ids.map((check) => ({ check, selector: "div", text: "", detail: "six readings" })), counts: { "no-lead": 1, "mono-figures": 1 } })
			const text = render(summarize([result]))
			for (const id of ids) expect(text).toContain(`legitimate answer: keep it and record why with --accept ${id} --reason`)
			for (const id of ids) accept(root, id, "An operator console: six equal readings.")
			const after = summarize([result], readAccepted(root))
			expect(after.observations).toEqual([])
			expect(after.accepted.map((item: { id: string }) => item.id)).toEqual(ids)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})
})

/**
 * The probe reads layout, so these need a real browser. The repo has Puppeteer;
 * without a Chrome they skip. One browser serves every case: a launch each took
 * most of the time, and timed out when the machine was busy.
 */
const REPO_ROOT = resolve(PKG_ROOT, "..", "..")
const opened = await openBrowser(REPO_ROOT).catch(() => null)
// The pages are one file with nothing to fetch, so load is enough: waiting for a quiet network was over half of each case.
const browser = opened && {
	...opened,
	page: async (size: object) => {
		const page = await opened.page(size)
		return { ...page, goto: page.load }
	},
}
afterAll(() => opened?.close())
const probe = async (body: string, widths = [1280]) => {
	const dir = mkdtempSync(join(tmpdir(), "sable-probe-"))
	const file = join(dir, "page.html")
	writeFileSync(file, `<!doctype html><meta name="viewport" content="width=device-width"><style>:root{--primary:rgb(20,70,200)}*{box-sizing:border-box}body{margin:0;font:14px/20px sans-serif;color:#111;background:#fff}h1,h2,p{margin:0}h1{font-size:28px;line-height:36px}.card{border:1px solid #ccc;border-radius:12px;padding:16px;background:#fff}.row{display:flex;gap:16px}.big{font-size:28px;line-height:36px}.primary{background:var(--primary);color:#fff;height:36px;padding:0 16px;border:0}</style><main>${body}</main>`)
	try {
		const results = await inspectUrl(REPO_ROOT, pathToFileURL(file).href, { widths, browser })
		const summary = summarize(results)
		return { summary, ids: [...summary.broken, ...summary.suggestions, ...summary.observations, ...summary.finish].map((item: { id: string }) => item.id) }
	} finally {
		rmSync(dir, { recursive: true, force: true })
	}
}

describe.skipIf(!browser)("sable inspect: on a rendered page", { timeout: 60_000 }, () => {
	it("keeps separate captures for windows with the same width and different heights", async () => {
		const dir = mkdtempSync(join(tmpdir(), "sable-windows-"))
		try {
			const results = await inspectUrl(dir, "data:text/html,<h1>Orders</h1>", { widths: [800, 800], heights: [600, 900], captures: "shots", browser })
			const pages = results.captures.filter((c: { what: string }) => c.what.includes("full page"))
			expect(pages.map((c: { file: string }) => readFileSync(join(dir, c.file)).readUInt32BE(20))).toEqual([600, 900])
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})

	it("finds overflow confined to a breakpoint in a nested CSS layer", async () => {
		const html = '<style>@layer app { @media (width >= 48rem) { main { width: 820px } } }</style><body style="margin:0"><main>Orders</main>'
		const widths = [390, 1280]
		const results = await inspectUrl(REPO_ROOT, "data:text/html," + encodeURIComponent(html), { widths, edges: true, browser })
		expect(widths).toEqual([390, 1280])
		expect(results.edges.added).toEqual([767, 768])
		const overflow = summarize(results).broken.find((entry: { id: string }) => entry.id === "page-overflow")
		expect(overflow.items.map((item: { width: number }) => item.width)).toEqual([768])
	})
	it("checks the visible sheet, including icons on unrelated buttons and a drifting header action", async () => {
		const sheet = (editing: boolean, offset: number) => {
			const symbol = (line: string) => `<svg aria-hidden="true" width="16" height="16"><path d="${line}"/></svg>`
			const close = symbol("M2 2L14 14M2 14L14 2")
			const trash = symbol("M2 4H14L12 14H4Z")
			const button = (name: string, icon: string) => `<button aria-label="${name}">${icon}</button>`
			return `<style>button{width:44px;height:44px;padding:0;border:none}ol{margin:0;padding:0}li,header{display:flex;justify-content:flex-end}</style>
				<section role="dialog" aria-label="Trip">
					<header style="padding-right:${offset}px">${button("Close itinerary", close)}</header>
					<ol>${["A", "B", "C"].map((name) => `<li>${button("Remove " + name, editing ? close : trash)}</li>`).join("")}</ol>
				</section>`
		}
		const checks = ["control-column", "icon-meaning", "destructive-affordance"]
		const before = await probe(sheet(true, 12), [390])
		expect(before.ids).toEqual(expect.arrayContaining(checks))
		const after = await probe(sheet(false, 1), [390])
		expect(after.ids.filter((id: string) => checks.includes(id))).toEqual([])
	})
	it("compares a field above the list with the labels below when the row action repeats", async () => {
		const remove = '<button aria-label="Remove record"><svg width="16" height="16"><path d="M2 4H14L12 14H4Z"/></svg></button>'
		const row = `<li><strong>Record</strong>${remove}</li>`
		const result = await probe(`<style>ol{margin:0;padding:0}li,header{display:flex;align-items:center;justify-content:space-between}strong{margin-left:50px}</style>
			<section aria-label="Records"><header><span>Origin</span><button style="width:65%">Chosen record</button>${remove}</header>
			<ol>${row}${row}</ol></section>`, [390])
		expect(render(result.summary)).toContain("Field label, value and row title")
	})
	it("distinguishes different icon meanings even without a destructive action", async () => {
		const icon = '<svg width="18" height="18"><path d="M0 0L18 18"/></svg>'
		const button = (name: string) => `<button aria-label="${name}">${icon}</button>`
		const different = await probe(button("Edit name") + button("Share file"))
		expect(different.ids).toContain("icon-meaning")
		expect(different.ids).not.toContain("destructive-affordance")
		const scoped = await probe(`<div role="dialog">${button("Edit name")}</div><div role="dialog">${button("Share file")}</div><div hidden>${button("Delete file")}</div>`)
		expect(scoped.ids).not.toContain("icon-meaning")
	})
	it("flags an unlabeled dismissal symbol for removal even without a close button", async () => {
		const result = await probe('<button aria-label="Remove saved item">×</button><button>Delete item</button>')
		expect(result.ids).toContain("destructive-affordance")
		expect(result.ids).not.toContain("icon-meaning")
	})
	it("recognizes Sable's own dismissal icon with a screen-reader label and respects visible text", async () => {
		const icon = renderToStaticMarkup(reiconIconSet({ name: "xmark", variant: "regular" }))
		const hidden = '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Remove order</span>'
		expect((await probe(`<button>${icon}${hidden}</button>`)).ids).toContain("destructive-affordance")
		const labelled = `<button>${icon}<span>Remove order</span></button>`
		const absent = `<button aria-label="Remove order"><span hidden>${icon}</span></button>`
		expect((await probe(labelled + absent)).ids).not.toContain("destructive-affordance")
	})
	it("checks declared text edges to one pixel within each region", async () => {
		const item = (x: number) => `<div style="margin-left:${x}px" data-sable-column="label">Item</div>`
		expect((await probe(item(5) + item(7))).ids).toContain("control-column")
		expect((await probe(item(5) + item(6) + '<aside>' + item(32) + '</aside>')).ids).not.toContain("control-column")
	})
	const metric = (label: string, value: string) => `<div class="card" style="flex:1"><p>${label}</p><p class="big">${value}</p></div>`

	it("finds a page wider than its viewport, and not a table that scrolls inside its own box", async () => {
		const wide = await probe(`<h1>Orders</h1><div id="wide" style="width:642px">Too wide</div>`, [390])
		expect(wide.summary.broken[0].items[0]).toMatchObject({ selector: expect.stringContaining("#wide"), detail: "the page is 642px wide in 390px" })
		expect((await probe(`<h1>Orders</h1><div style="overflow-x:auto"><div style="width:900px">Scrolls here</div></div>`, [390])).ids).not.toContain("page-overflow")
	})

	it("measures text that spills, not the hidden input behind a checkbox", async () => {
		const hidden = "position:fixed;top:0;left:0;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);border:0;padding:0"
		const row = (inner: string) => `<h1>Tasks</h1><div style="margin-left:400px"><label style="display:flex;gap:8px;width:200px;padding:4px;background:#eee">${inner}</label></div>`
		expect((await probe(row(`<input type="checkbox" style="${hidden}"><span style="width:16px;height:16px;border:1px solid #333"></span>Only mine`))).ids).not.toContain("text-overflow")
		const srOnly = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"
		expect((await probe(row(`Only mine<span style="${srOnly}">${"filters the list to your own tasks ".repeat(4)}</span>`))).ids).not.toContain("text-overflow")
		// The same label with text that does run out is still found.
		expect((await probe(row(`<input type="checkbox" style="${hidden}"><span style="white-space:nowrap;flex:none">${"Only mine and my team's ".repeat(3)}</span>&nbsp;now`))).ids).toContain("text-overflow")
	})

	it("finds text cut at the window's edge by a shell that clips, not a carousel or a table inside it", async () => {
		const shell = (inner: string) => `</main><div style="overflow-x:clip"><div><div><div><div><main><h1>Build</h1>${inner}</main></div></div></div></div></div>`
		const line = `<p style="width:600px">${"the log line that says what failed ".repeat(2)}</p>`
		expect((await probe(shell(line), [390])).summary.suggestions.find((item: { id: string }) => item.id === "text-overflow")?.items[0].detail).toMatch(/cut off \d+px short by the edge of the page/)
		const inner = `<div><div><div>${line}</div></div></div>`
		expect((await probe(shell(`<div style="overflow:hidden"><div>${inner}</div></div><div style="overflow-x:auto">${line}</div>`), [390])).ids).not.toContain("text-overflow")
	})

	it("finds quiet ink on a coloured fill, by the token's value where the text sits", async () => {
		const page = (inner: string) => `<style>:root{--muted-foreground:rgb(95,95,100)}.quiet{color:var(--muted-foreground)}</style><h1>Plans</h1>${inner}`
		const band = (text: string, scope = "") => `<div style="background:rgb(20,70,200);color:#fff;padding:24px;${scope}">${text}</div>`
		const found = async (inner: string) => (await probe(page(inner))).ids.includes("quiet-ink-on-fill")
		expect(await found(band(`<p class="quiet">Billed yearly</p>`))).toBe(true)
		expect(await found(band(`<p style="color:rgb(255 255 255 / .5)">Billed yearly</p>`))).toBe(true)
		// The fill's own ink, the same quiet ink on a surface, and a scope that sets its own.
		expect(await found(band("<p>Billed yearly</p>"))).toBe(false)
		expect(await found(`<div class="card"><p class="quiet">Billed yearly</p></div>`)).toBe(false)
		expect(await found(band(`<p class="quiet">Billed yearly</p>`, "--muted-foreground:rgb(225,230,250)"))).toBe(false)
	})

	it("finds a stripe on a rounded box, not a square quotation or an even frame", async () => {
		const found = async (style: string) => (await probe(`<h1>Notes</h1><div style="padding:16px;${style}">Payment failed</div>`)).ids.includes("side-stripe")
		expect(await found("border-radius:12px;border-left:4px solid red")).toBe(true)
		expect(await found("border:1px solid #ccc;border-right:4px solid red;border-radius:12px")).toBe(true)
		expect(await found("border-left:2px solid red")).toBe(false)
		expect(await found("border:2px solid red;border-radius:12px")).toBe(false)
	})

	it("measures a page whose picture never comes, and says less rather than failing", async () => {
		const stalled = { ...browser, page: async (size: object) => ({ ...(await browser?.page(size)), frame: () => new Promise(() => {}) }) }
		const [result] = await inspectUrl(REPO_ROOT, "data:text/html,<h1>Orders</h1><p>Twelve waiting</p>", { widths: [1280], browser: stalled })
		expect(result.stats.typeSizes.length).toBeGreaterThan(0)
		expect(result.stats).not.toHaveProperty("accentShare")
	})

	it("says so when nothing was drawn", async () => {
		expect((await probe("")).ids).toContain("empty-page")
	})

	it("measures the text in a property row, not the box around it", async () => {
		const row = (value: string) => `<h1>Deal</h1><div style="display:flex;align-items:center;gap:8px"><span style="font-size:12px">Owner</span><div style="font-size:16px">${value}</div></div>`
		expect((await probe(row(`<span style="font-size:12px">Priya</span>`))).ids).not.toContain("shared-baseline")
		expect((await probe(row(`<span style="font-size:24px;line-height:32px">Priya</span>`))).ids).toContain("shared-baseline")
	})

	it("compares visible titles without counting a fully transparent carousel slide", async () => {
		const slide = (opacity: number) => `<h1 style="font-size:48px">North</h1><div style="opacity:${opacity}"><div><span style="font-size:47px">South</span></div></div><p>Map</p>`
		expect((await probe(slide(0))).ids).not.toContain("no-lead")
		expect((await probe(slide(1))).ids).toContain("no-lead")
	})

	it("sees metric cards, and leaves one divided strip alone", async () => {
		expect((await probe(`<h1>Usage</h1><div class="row">${metric("Visits", "1,204")}${metric("Errors", "3%")}${metric("Time", "52s")}</div>`)).ids).toEqual(expect.arrayContaining(["metric-card-row", "no-lead"]))
		const strip = ["1,204", "3%", "52s"].map((value) => `<div style="flex:1;border-left:1px solid #ccc"><p>Label</p><p style="font-size:20px">${value}</p></div>`).join("")
		expect((await probe(`<h1 style="font-size:40px">Usage</h1><div class="card row">${strip}</div>`)).ids).not.toContain("metric-card-row")
	})

	it("sees a page of boxes, and not rows split by hairlines", async () => {
		const card = `<div class="card" style="height:160px;margin-bottom:12px"><h2>Title</h2><p>Some text</p><p>More text</p></div>`
		expect((await probe(`<h1>Home</h1>${card.repeat(5)}`)).ids).toContain("boxed-everything")
		const row = `<div style="height:64px;box-shadow:inset 0 1px 0 0 #ccc"><p>Name</p><p>Detail</p><p>Amount</p></div>`
		expect((await probe(`<h1>Home</h1><p>Intro</p><div class="card">${row.repeat(6)}</div>`)).ids).not.toContain("boxed-everything")
	})

	it("counts different filled actions, not one action offered twice", async () => {
		const button = (label: string) => `<button class="primary">${label}</button>`
		expect((await probe(`<h1>Team</h1>${button("Invite")}${button("Export")}`)).ids).toContain("filled-actions")
		expect((await probe(`<h1>Team</h1>${button("Start free")}${button("Start free")}`)).ids).not.toContain("filled-actions")
	})

	it("sees amounts in monospace, and leaves code alone", async () => {
		const amounts = (tag: string) => `<h1>Bank</h1><${tag} style="font-family:'DM Mono',monospace"><span>$1,200.00</span> <span>$48.10</span></${tag}>`
		expect((await probe(amounts("div"))).ids).toContain("mono-figures")
		expect((await probe(amounts("pre"))).ids).not.toContain("mono-figures")
	})

	it("sees rows with no emphasis", async () => {
		const table = (style: string) => `<h1>People</h1><table>${`<tr><td>Priya</td><td style="${style}">Design</td><td>Lisbon</td></tr>`.repeat(5)}</table>`
		expect((await probe(table(""))).ids).toContain("flat-ink")
		expect((await probe(table("color:#777"))).ids).not.toContain("flat-ink")
	})

	it("sees three sections with one layout in a row", async () => {
		const beside = `<section style="display:flex;height:600px;padding:80px"><h2 style="width:40%">Heading</h2><div style="width:60%"><p style="height:90px">First point</p><p>Second point</p><p style="margin-top:40px">Third</p></div></section>`
		const open = `<section style="height:600px;padding:80px"><p>A quote on its own.</p></section>`
		expect((await probe(beside.repeat(4))).ids).toContain("uniform-sections")
		expect((await probe(beside.repeat(2) + open + beside.repeat(2))).ids).not.toContain("uniform-sections")
	})
})

/** The finish maths, on plain numbers: the shape the probe collects. Each has the break a strong product makes. */
describe("sable inspect: finish, from measurements", () => {
	const measure = (data: Record<string, unknown>) => new Map<string, string>(measureFinish(data, FINISH_LIMITS).map((item: { check: string; detail: string }) => [item.check, item.detail]))
	const cell = (text: string, left: number, top: number, baseline: number, over: Record<string, unknown> = {}) => ({ text, left, right: left + 200, top, bottom: top + 20, baseline, size: 16, weight: 400, level: 0, boxed: false, ...over })

	it("near-miss-baseline: a small step, not a shared line, a clear offset or centred blocks", () => {
		const pair = (a: object, b: object) => measure({ rows: [[a, b]] }).get("near-miss-baseline")
		const plan = { level: 2, bottom: 600 }
		expect(pair(cell("Team", 0, 305, 331, { ...plan, boxed: true }), cell("Free", 300, 287, 306, plan))).toContain('"Team" at y 331 beside "Free" at y 306 (25px)')
		expect(pair(cell("Name", 0, 100, 115), cell("Date", 300, 100, 116))).toBeUndefined()
		expect(pair(cell("Title", 0, 100, 115, { bottom: 300 }), cell("Aside", 300, 145, 160, { bottom: 300 }))).toBeUndefined()
		// A two-line row beside a one-line cell.
		expect(pair(cell("UPS", 0, 100, 115, { bottom: 144 }), cell("Dec 22", 300, 112, 127, { bottom: 132 }))).toBeUndefined()
		// Text inset by its own card, beside text that is not in one.
		expect(pair(cell("Intro", 0, 100, 115, { bottom: 300 }), cell("Card", 300, 116, 131, { bottom: 300, boxed: true, size: 13 }))).toBeUndefined()
	})

	it("near-miss-baseline: lists the worst first and caps the list", () => {
		const rows = [3, 25, 9, 4, 5, 6, 7].map((off) => [cell(`a${off}`, 0, 100, 115, { bottom: 300 }), cell(`b${off}`, 300, 100, 115 + off, { bottom: 260 })])
		const text = measure({ rows }).get("near-miss-baseline") ?? ""
		expect(text.indexOf("b25")).toBeLessThan(text.indexOf("b9"))
		expect(text).toContain("7 pairs")
		expect(text).toContain("and 2 more")
	})

	it("uneven-heading-gap: close values, not one rule with an exception or clear levels", () => {
		const gaps = (values: number[]) => measure({ headings: values.map((gap, i) => ({ level: 2, text: `Section ${i}`, gap })) }).get("uneven-heading-gap")
		expect(gaps([68, 56, 48, 40, 49])).toContain('68px under "Section 0"')
		// Linear's home page: 109 repeats, 144 opens a different kind of content.
		expect(gaps([109, 109, 109, 100, 144])).toBeUndefined()
		expect(gaps([12, 40, 160])).toBeUndefined()
		expect(gaps([40, 48])).toBeUndefined()
	})

	it("near-edge: a few pixels off a column, not padding, a panel or an outdented headline", () => {
		const at = (left: number, n: number, over: Record<string, unknown> = {}) => Array.from({ length: n }, (_, i) => ({ left, text: `Line ${left} ${i}`, size: 16, box: -1, ...over }))
		const edge = (stray: object[]) => measure({ lines: [...at(409, 12), ...stray] }).get("near-edge")
		expect(edge(at(416.6, 1, { size: 72 }))).toContain('12 lines start at x 409, but "Line 416.6 0" starts at 416.5 (7.5px right)')
		expect(edge(at(399, 1, { size: 172 }))).toBeUndefined()
		expect(edge(at(425, 2))).toBeUndefined()
		expect(edge(at(417, 2, { box: 3 }))).toBeUndefined()
		expect(edge(at(417, 10))).toBeUndefined()
	})

	const run = (size: number, chars: number, over: Record<string, unknown> = {}) => ({ size, chars, weight: 400, color: `ink-${size}`, text: `Text at ${size}`, name: "p", nav: false, compact: false, ...over })

	it("no-dominant-size: no size leads, or two rivals a pixel apart, not close sizes with different jobs", () => {
		expect(measure({ runs: [run(17, 310), run(15, 300), run(13, 290), run(28, 100)] }).get("no-dominant-size")).toContain("17px, carries 31%")
		expect(measure({ runs: [run(14, 700, { color: "ink" }), run(13, 300, { color: "ink" })] }).get("no-dominant-size")).toContain("13 and 14px are both used in the same weight and color")
		// Linear: 13, 14 and 15 on one page, each in its own ink or weight.
		expect(measure({ runs: [run(15, 600), run(14, 100), run(13, 300)] }).has("no-dominant-size")).toBe(false)
		expect(measure({ runs: [run(17, 30), run(15, 30), run(13, 30)] }).has("no-dominant-size")).toBe(false)
	})

	it("mixed-heading-sizes: one level in more than two sizes, not one exception or separate levels", () => {
		const peers = (sizes: number[], level = 2) => sizes.map((size, i) => ({ level, size, text: `Section ${i}` }))
		expect(measure({ peers: peers([42.5, 64, 30, 42.5, 76.5]) }).get("mixed-heading-sizes")).toBe('5 h2 headings use 4 sizes: 42.5px on 2 ("Section 0", …), 76.5px on 1 ("Section 4"), 64px on 1 ("Section 1"), 30px on 1 ("Section 2")')
		expect(measure({ peers: [...peers([40, 40]), ...peers([24, 20, 18], 3)] }).get("mixed-heading-sizes")).toContain("3 h3 headings use 3 sizes")
		// Vercel: 56 on every section, and a close of its own.
		expect(measure({ peers: peers([56, 56, 56, 56, 72]) }).has("mixed-heading-sizes")).toBe(false)
		expect(measure({ peers: [...peers([40, 56]), ...peers([20, 24], 3)] }).has("mixed-heading-sizes")).toBe(false)
	})

	it("faces-share-size: two faces at one display size, not at text size or each at its own", () => {
		const face = (family: string, size: number) => ({ family, size, text: `${family} text` })
		expect(measure({ faces: [face("Figtree", 30), face("Newsreader", 30), face("Figtree", 76.5), face("Newsreader", 76.5)] }).get("faces-share-size")).toBe('76.5px is set in Figtree ("Figtree text") and Newsreader ("Newsreader text"); 30px is set in Figtree ("Figtree text") and Newsreader ("Newsreader text")')
		expect(measure({ faces: [face("Figtree", 20), face("Newsreader", 20)] }).has("faces-share-size")).toBe(true)
		expect(measure({ faces: [face("Figtree", 18), face("Newsreader", 18)] }).has("faces-share-size")).toBe(false)
		expect(measure({ faces: [face("Figtree", 24), face("Newsreader", 48), face("Newsreader", 48)] }).has("faces-share-size")).toBe(false)
	})

	it("one-off-sizes: more than three sizes used once, not a hero and two exceptions, or tiny text", () => {
		const sized = (sizes: number[]) => [16, 16, ...sizes].map((size, i) => ({ text: `Block ${i}`, sizes: [size, size] }))
		expect(measure({ sized: sized([102, 64, 30, 18]) }).get("one-off-sizes")).toBe('4 of 5 text sizes are used by one text block each: 102px ("Block 2"), 64px ("Block 3"), 30px ("Block 4"), 18px ("Block 5")')
		expect(measure({ sized: sized([102, 64, 30]) }).has("one-off-sizes")).toBe(false)
		expect(measure({ sized: sized([102, 64, 30, 10]) }).has("one-off-sizes")).toBe(false)
		expect(measure({ sized: sized([102, 64, 30, 18, 18]) }).has("one-off-sizes")).toBe(false)
	})

	it("heavy-small-text: a heavy share or heavy navigation, not a few labels or a dense tool", () => {
		const heavy = (chars: number, over: Record<string, unknown> = {}) => run(14, chars, { weight: 600, name: "button", text: "Start free", ...over })
		expect(measure({ runs: [run(16, 690), heavy(310)] }).get("heavy-small-text")).toContain('31% of the text is 16px or smaller at weight 580 or more, mostly button 14/600 "Start free"')
		expect(measure({ runs: [run(16, 910), heavy(90)] }).has("heavy-small-text")).toBe(false)
		expect(measure({ runs: [run(16, 690), heavy(310, { compact: true })] }).has("heavy-small-text")).toBe(false)
		expect(measure({ runs: [run(16, 700), run(24, 300, { weight: 600 })] }).has("heavy-small-text")).toBe(false)
		const nav = (weight: number) => ["Home", "Cards", "People"].map((text) => run(14, 5, { text, nav: true, weight }))
		const titles = [{ text: "Transactions", size: 18, weight: 500 }]
		expect(measure({ runs: [run(16, 900), ...nav(600)], titles }).get("heavy-small-text")).toContain("navigation links are weight 600")
		expect(measure({ runs: [run(16, 900), ...nav(500)], titles }).has("heavy-small-text")).toBe(false)
	})

	it("short-last-line: a pattern of them, not one, and not long prose", () => {
		const block = (last: number, text = "Some written copy") => ({ text, lines: [{ left: 0, right: 500, text: "Some written" }, { left: 0, right: last, text: "copy" }] })
		const full = [block(400), block(300), block(450)]
		expect(measure({ blocks: [block(40), block(60), ...full] }).get("short-last-line")).toContain('2 of 5 wrapped text blocks end on a line under 20% of their width: "copy"; "copy"')
		expect(measure({ blocks: [block(40), ...full] }).has("short-last-line")).toBe(false)
		expect(measure({ blocks: [block(40, "x".repeat(700)), block(60, "x".repeat(700)), ...full] }).has("short-last-line")).toBe(false)
	})

	it("ragged-figures: a stacked column, not tabular, monospace, large or scattered figures", () => {
		const times = (over: Record<string, unknown> = {}) => ["10:04", "10:05", "10:07"].map((text, i) => ({ text, left: 100, right: 131 + i / 3, top: i * 40, bottom: i * 40 + 20, size: 13, tabular: false, mono: false, ragged: true, ...over }))
		expect(measure({ figures: times() }).get("ragged-figures")).toContain("10:04, 10:05, 10:07")
		for (const over of [{ tabular: true }, { mono: true }, { ragged: false }, { size: 48 }]) expect(measure({ figures: times(over) }).has("ragged-figures")).toBe(false)
		expect(measure({ figures: times().map((item, i) => ({ ...item, left: i * 200, right: i * 200 + 31 })) }).has("ragged-figures")).toBe(false)
	})

	it("uneven-row-pitch: nearly equal lists and weak groups, not one pitch, different objects or grouped rows", () => {
		const list = (name: string, left: number, pitch: number, inside?: number) => ({ name, left, right: left + 300, top: 0, bottom: pitch * 5, rows: Array.from({ length: 5 }, (_, i) => ({ top: i * pitch, ...(inside ? { first: i * pitch + 16, second: i * pitch + 16 + inside } : {}) })) })
		expect(measure({ lists: [list("Activity", 0, 53), list("Needs you", 400, 60)] }).get("uneven-row-pitch")).toContain('every 53px ("Activity") and every 60px ("Needs you")')
		expect(measure({ lists: [list("Activity", 0, 53), list("Needs you", 400, 53)] }).has("uneven-row-pitch")).toBe(false)
		expect(measure({ lists: [list("Activity", 0, 36), list("Projects", 400, 72)] }).has("uneven-row-pitch")).toBe(false)
		expect(measure({ lists: [list("Activity", 0, 53, 21)] }).get("uneven-row-pitch")).toContain("two lines are 21px apart and the next row starts 32px below")
		// Stripe: 20 inside, 43 between.
		expect(measure({ lists: [list("Payouts", 0, 63, 20)] }).has("uneven-row-pitch")).toBe(false)
	})

	it("inconsistent-focus: the browser's ring or an odd one out, not one ring or a field's own", () => {
		const stop = (text: string, ring: string, field = false) => ({ text, name: field ? "input" : "a", field, ring })
		const same = ["One", "Two", "Three", "Four"].map((text) => stop(text, "2px ring"))
		const [found] = measureFocus([stop("Logo", "auto"), ...same, stop("Card", "none")])
		expect(found.detail).toContain(`the browser's default ring on "Logo" (a)`)
		expect(found.detail).toContain('no visible change on "Card" (a)')
		expect(measureFocus([...same, stop("Search", "a color change only", true)])).toEqual([])
		expect(measureFocus([])).toEqual([])
		// Sable's own two: an outline on a link and a ring on a button, both 2px.
		const drawn = same.map((entry) => ({ ...entry, mark: "2px" }))
		expect(measureFocus([{ ...stop("Oru Kitchen", "2px outline at offset 2px"), mark: "2px" }, ...drawn])).toEqual([])
		expect(measureFocus([{ ...stop("Card", "5px ring"), mark: "5px" }, ...drawn])[0].detail).toContain('5px ring on "Card" (a). The usual ring is 2px ring, on 4')
	})

	it("says what it could not measure instead of calling it clear", () => {
		const bare = summarize([page({ finish: true, controls: true })])
		expect(bare.unmeasured).toEqual(["inconsistent-focus"])
		expect(bare.clear).not.toContain("inconsistent-focus")
		expect(render(bare)).toContain("Not measured this time: inconsistent-focus")
		expect(summarize([page({ finish: true, focus: [] })]).unmeasured).toEqual(["icon-meaning", "control-column", "destructive-affordance"])
		expect(summarize([page({ finish: true, controls: true, focus: [] })]).unmeasured).toEqual([])
		expect(summarize([page()]).unmeasured).toHaveLength(INSPECT_FINISH.length)
	})

	it("reports them as finish, with the reason and the question, and lets one be kept", () => {
		const result = page({ finish: true, focus: [], findings: [{ check: "near-edge", selector: "", text: "", detail: "12 lines start at x 409" }], counts: { "near-edge": 1 } })
		const text = render(summarize([result]))
		expect(text).toContain("Finish — 1 observation(s)")
		expect(text).toMatch(/12 lines start at x 409[\s\S]*Why it matters:[\s\S]*Ask: Is this intended\?/)
		const kept = summarize([result], [{ check: "near-edge", reason: "The quote is inset on purpose." }])
		expect(kept.finish).toEqual([])
		expect(render(kept)).toContain("Kept by direction")
	})
})

describe.skipIf(!browser)("sable inspect: finish, on a rendered page", { timeout: 60_000 }, () => {
	const detail = (result: Awaited<ReturnType<typeof probe>>, id: string) => [...result.summary.finish, ...result.summary.broken].find((item: { id: string }) => item.id === id)?.items[0].detail as string | undefined

	it("compares the first line of neighbours", async () => {
		const row = (align: string) => `<div style="display:flex;gap:40px;align-items:${align}"><h2 style="font-size:40px;line-height:48px">Plans</h2><p style="width:200px">A note beside the heading that wraps onto more lines.</p></div>`
		expect(detail(await probe(row("flex-start")), "near-miss-baseline")).toContain('"Plans"')
		expect((await probe(row("baseline"))).ids).not.toContain("near-miss-baseline")
		expect((await probe(row("center"))).ids).not.toContain("near-miss-baseline")
	})

	it("measures the gap under each heading, wherever the section sits", async () => {
		const sections = (gaps: number[]) => `${gaps.map((gap) => `<section style="padding:80px"><h2>Heading</h2><div style="padding-top:${gap}px"><p>Content</p></div></section>`).join("")}`
		expect(detail(await probe(sections([68, 56, 48, 40])), "uneven-heading-gap")).toContain("68px under")
		expect((await probe(`</main>${sections([68, 56, 48, 40])}`)).ids).toContain("uneven-heading-gap")
		expect((await probe(sections([48, 48, 48, 96]))).ids).not.toContain("uneven-heading-gap")
	})

	it("compares headings of one level, outside the page's own bars", async () => {
		const heads = (sizes: number[]) => sizes.map((size) => `<section><h2 style="font-size:${size}px;line-height:1.2">Heading</h2><p>Content</p></section>`).join("")
		expect(detail(await probe(heads([40, 40, 30, 60])), "mixed-heading-sizes")).toContain("4 h2 headings use 3 sizes: 40px on 2")
		expect((await probe(heads([40, 40, 60]))).ids).not.toContain("mixed-heading-sizes")
		expect((await probe(`${heads([40, 40, 60])}<footer>${heads([20])}</footer><h2 style="font-size:24px;display:none">Hidden</h2>`)).ids).not.toContain("mixed-heading-sizes")
	})

	it("names the two faces the browser really used", async () => {
		const pair = (first: string, second: string, size = 32) => `<p style="font:${size}px/1.2 ${first}">A claim</p><p style="font:${size}px/1.2 ${second}">A quotation</p>`
		expect(detail(await probe(pair("sans-serif", "serif")), "faces-share-size")).toContain('32px is set in sans-serif ("A claim") and serif ("A quotation")')
		expect((await probe(pair("sans-serif", "serif", 18))).ids).not.toContain("faces-share-size")
		expect((await probe(pair("sans-serif", "monospace"))).ids).not.toContain("faces-share-size")
		// Two stacks whose first font is missing fall back to one face.
		expect((await probe(pair("'No Such Face',serif", "'Nor This One',serif"))).ids).not.toContain("faces-share-size")
	})

	it("counts sizes used once, leaving out controls and drawings", async () => {
		const at = (size: number, tag = "p") => `<${tag} style="font-size:${size}px;line-height:1.2">Text</${tag}>`
		const base = `${at(16)}${at(16)}${at(60)}${at(40)}${at(30)}`
		expect(detail(await probe(`${base}${at(22)}`), "one-off-sizes")).toContain("4 of 5 text sizes")
		expect((await probe(`${base}${at(22, "button")}<svg width="100" height="40"><text y="30" font-size="26">Text</text></svg>${at(10)}`)).ids).not.toContain("one-off-sizes")
	})

	it("sees a highlight push its text off the edge, and not one that hangs outside", async () => {
		const page = (style: string) => `<div style="padding:40px">${"<p>A line of the transcript.</p>".repeat(8)}<p><mark style="${style}">A highlighted line.</mark></p></div>`
		expect(detail(await probe(page("padding:0 8px")), "near-edge")).toContain('"A highlighted line." starts at 48 (8px right)')
		expect((await probe(page("padding:0 8px;margin-left:-8px"))).ids).not.toContain("near-edge")
	})

	it("measures both row rhythms", async () => {
		const row = (height: number) => `<li style="height:${height}px;padding-top:4px"><p>Name</p><p>Detail</p></li>`
		const list = (height: number) => `<ul style="list-style:none;margin:0;padding:0;width:300px">${row(height).repeat(5)}</ul>`
		const text = detail(await probe(`<div class="row">${list(48)}${list(55)}</div>`), "uneven-row-pitch")
		expect(text).toContain("every 48px")
		expect(text).toContain("two lines are 20px apart and the next row starts 28px below")
		expect((await probe(`<div class="row">${list(64)}${list(64)}</div>`)).ids).not.toContain("uneven-row-pitch")
	})

	it("walks the focus order and tells the browser's ring from a designed one", async () => {
		const links = `<h1>Links</h1>${["One", "Two", "Three", "Four"].map((text) => `<a class="ring" href="#${text}">${text}</a> `).join("")}`
		const style = "<style>.ring:focus-visible{outline:none;box-shadow:0 0 0 2px #fff,0 0 0 4px #14c}</style>"
		const mixed = await probe(`${style}<a href="#logo">Logo</a>${links}`)
		expect(detail(mixed, "inconsistent-focus")).toContain(`the browser's default ring on "Logo" (a)`)
		expect(detail(mixed, "inconsistent-focus")).toContain("The usual ring is 4px ring, on 4")
		expect((await probe(`${style}${links}`)).ids).not.toContain("inconsistent-focus")
	})

	it("finds large letters cut by a clip on their own line, and not ones given room", async () => {
		const word = (style: string, text = "Ógypt") => `<h1 style="font:700 96px/1.2 sans-serif;margin:40px;${style}">${text}</h1>`
		const cut = detail(await probe(word("line-height:.7;overflow:hidden")), "clipped-type")
		expect(cut).toMatch(/"Ógypt" loses \d+(\.\d)?px at the (top|bottom) to overflow: hidden/)
		const painted = "background:linear-gradient(#c00,#00c);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:.7"
		expect(detail(await probe(word(painted)), "clipped-type")).toContain("background-clip: text")
		expect((await probe(word(`${painted};padding-block:.4em;margin-block:-.4em`))).ids).not.toContain("clipped-type")
		expect((await probe(word("line-height:.7"))).ids).not.toContain("clipped-type")
		expect((await probe(word("overflow:hidden"))).ids).not.toContain("clipped-type")
	})

	it("finds text pushed into a round end, and not a pill with room, an icon there, or a square", async () => {
		const button = (style: string, inner = "Compare") => `<h1>Page</h1><button style="height:40px;border:0;background:#14c;color:#fff;font:16px sans-serif;border-radius:20px;${style}">${inner}</button>`
		expect(detail(await probe(button("padding:0 8px")), "round-end-padding")).toContain('"Compare" starts 8px from the round end of a 40px control')
		expect((await probe(button("padding:0 16px"))).ids).not.toContain("round-end-padding")
		expect((await probe(button("padding:0 8px;border-radius:8px"))).ids).not.toContain("round-end-padding")
		expect((await probe(button("padding:0 8px;corner-shape:squircle;border-radius:24px;--sable-step-scale:2"))).ids).not.toContain("round-end-padding")
		expect((await probe(button("padding:0 16px 0 8px", '<svg width="24" height="24"></svg> Compare'))).ids).not.toContain("round-end-padding")
		// A label that waits its turn, as ConfirmButton's does, is not on the screen.
		expect((await probe(button("padding:0 16px;display:inline-grid;width:110px", '<span style="grid-area:1/1">Clear</span><span style="grid-area:1/1;opacity:0;margin:0 -14px">Clear history?</span>'))).ids).not.toContain("round-end-padding")
	})

	it("finds the name said again under itself, and not a different heading or a card's link", async () => {
		const page = (second: string) => `<h1 style="font-size:96px;line-height:1.1">Hermes</h1><section>${second}<p>Muscle car, first of eight.</p></section>`
		expect(detail(await probe(page('<h2 style="font-size:20px">Hermes</h2>')), "repeated-name")).toContain('"Hermes" is a 20px heading on a screen that already says it at 96px')
		expect((await probe(page('<h2 style="font-size:20px">Performance</h2>'))).ids).not.toContain("repeated-name")
		expect((await probe(page('<h2 style="font-size:20px"><a href="#x">Vigero</a></h2>'))).ids).not.toContain("repeated-name")
	})

	it("finds one label in two lines beside its number, and not a list where all of them wrap", async () => {
		const rows = (labels: string[], width: number) => `<h1>Ratings</h1><div style="width:300px">${labels.map((label) => `<div style="display:flex;gap:16px"><span style="width:${width}px">${label}</span><span>7.5</span></div>`).join("")}</div>`
		expect(detail(await probe(rows(["Speed", "Off-road handling", "Braking"], 70)), "wrapped-row-label")).toContain('"Off-road handling" takes 2 lines beside "7.5"')
		expect((await probe(rows(["Speed", "Off-road handling", "Braking"], 200))).ids).not.toContain("wrapped-row-label")
		expect((await probe(rows(["Off-road handling", "Asphalt road handling", "Off-road braking"], 70))).ids).not.toContain("wrapped-row-label")
	})

	it("holds a screen to the window only when it says it fits", async () => {
		const screen = (attr: string, height: string) => `<div ${attr} style="height:${height};overflow:hidden"><h1>Stage</h1><p style="margin-top:95vh;height:60px">Compare</p></div>`
		expect((await probe(screen("", "200vh"))).ids).not.toContain("fit-overflow")
		expect(detail(await probe(screen("data-sable-fits", "200vh")), "fit-overflow")).toMatch(/the page is \d+px tall in a 800px window/)
		expect(detail(await probe(screen("data-sable-fits", "100vh")), "fit-overflow")).toMatch(/is cut by/)
		expect((await probe(screen('data-sable-fits="1600"', "200vh"))).ids).not.toContain("fit-overflow")
		expect((await probe('<div data-sable-fits style="height:100vh"><h1>Stage</h1></div>')).ids).not.toContain("fit-overflow")
	})

	it("measures the large windows by default, and names one finding once however many sizes it has", () => {
		expect(DEFAULT_WIDTHS).toEqual([1280, 390, 1920, 2560])
		expect(DEFAULT_WIDTHS.map(heightFor)).toEqual([800, 844, 1080, 1440])
		const at = (width: number) => page({ viewport: { width, height: 800 }, findings: [{ check: "measure", selector: "p.lede", text: "Copy", detail: "long" }], counts: { measure: 1 } })
		expect(render(summarize([at(1280), at(1920)]))).toContain("1280, 1920px  p.lede")
	})
})
