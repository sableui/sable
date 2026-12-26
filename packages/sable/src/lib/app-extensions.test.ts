import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { afterEach, describe, expect, it, vi } from "vitest"
// @ts-expect-error — a plain .mjs script, shipped as-is.
import { appTokenDeclarations, artReport, cssArt, materialReport } from "../../scripts/app-extensions.mjs"
// @ts-expect-error — a plain .mjs script, shipped as-is.
import { INSPECT_ART, inspectUrl, measureFocus, render, summarize } from "../../scripts/design-inspect.mjs"

const PKG_ROOT = resolve(__dirname, "..", "..")
// Each case starts the real command, some a dozen times.
vi.setConfig({ testTimeout: 60_000 })
const directories: string[] = []
afterEach(() => {
	for (const dir of directories.splice(0)) rmSync(dir, { recursive: true, force: true })
})

type Violation = { file: string; line: number; ruleId: string; match: string; why: string }
const project = (files: Record<string, string>) => {
	const root = mkdtempSync(join(tmpdir(), "sable-app-"))
	directories.push(root)
	for (const [path, text] of Object.entries({ "package.json": JSON.stringify({ dependencies: { "@sableui/react": "*" } }), ...files })) {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	return root
}
const node = (root: string, script: string, args: string[]) => spawnSync(process.execPath, [join(PKG_ROOT, script), ...args], { cwd: root, encoding: "utf8" })
const lint = (files: Record<string, string>): Violation[] => JSON.parse(node(project(files), "bin/sable-lint.mjs", ["src", "--json"]).stdout).data.violations
const ids = (files: Record<string, string>) => lint(files).map((v) => v.ruleId)
const grade = (files: Record<string, string>) => JSON.parse(node(project(files), "bin/sable.mjs", ["grade", "src", "--json"]).stdout).data

/** Enough ordinary interface that a small drawing is a small share of it. */
const PAGE = `export function Page() {
	return (
		<main>
${Array.from({ length: 30 }, (_, i) => `			<p>Line ${i}</p>`).join("\n")}
		</main>
	)
}`
const art = (inner: string, attrs = 'role="img" aria-label="A deck"') => ({ "src/Page.tsx": PAGE, "src/Deck.tsx": `import { Knob, MediaScrubber, useRange } from "@sableui/react"
export function Deck() {
	return (
		<div data-sable-art="deck" ${attrs}>
			${inner}
		</div>
	)
}` })

const THEME = `:root {
	--app-metal-ground:
		linear-gradient(#eee, #ccc),
		url("data:image/svg+xml,%3Csvg xmlns='x;y'%3E%3C/svg%3E");
	--app-metal-edge: color-mix(in oklab, var(--foreground) 24%, transparent);
	--app-metal-mask: linear-gradient(90deg, transparent, #000);
}
.dark { --app-metal-ground: #222; --app-metal-edge: #333; --app-metal-mask: none; }
`

describe("an app that uses neither", () => {
	it("is linted as before: the same findings, and no art rule", () => {
		const files = {
			"src/App.tsx": `export const App = () => <div onClick={go} className="bg-[#123456]"><svg><path fill="#abcdef" /></svg></div>`,
			"src/app.css": `:root { --brand: #123456; }\n.x { color: #123456; mask: linear-gradient(#000, transparent); background: color-mix(in oklab, var(--foreground) 5%, transparent); }`,
		}
		expect(lint(files).map((v) => `${v.file}:${v.line} ${v.ruleId}`).sort()).toEqual([
			"src/App.tsx:1 clickable-static",
			"src/App.tsx:1 inline-color",
			"src/App.tsx:1 inline-color",
			"src/app.css:2 hand-derived-surface",
			"src/app.css:2 hand-written-fade",
			"src/app.css:2 inline-color",
			"src/app.css:2 inline-color",
		])
	})
})

describe("app tokens", () => {
	it("reads them per mode from theme scopes, whole values included", () => {
		const found = appTokenDeclarations(THEME)
		expect(found.map((d: { name: string; mode: string }) => `${d.name} ${d.mode}`)).toEqual([
			"--app-metal-ground base", "--app-metal-edge base", "--app-metal-mask base",
			"--app-metal-ground dark", "--app-metal-edge dark", "--app-metal-mask dark",
		])
		expect(found[0].value).toContain("%3C/svg%3E")
		const mode = (selector: string) => appTokenDeclarations(`${selector} { --app-x: #111; }`)[0]?.mode
		expect(mode('[data-sable-theme="a"].dark, .dark [data-sable-theme="a"]:not(.light)')).toBe("dark")
		expect(mode('[data-sable-theme="a"].light')).toBe("light")
		expect(mode("@theme")).toBe("base")
		expect(mode("@media (prefers-color-scheme: dark) { :root")).toBe("dark")
		for (const selector of [".deck", ":root .deck", ".dark .deck", ":root, .deck", "[data-sable-art]"]) expect(mode(selector), selector).toBeUndefined()
	})

	it("is clean where it is declared and used, and a finding in a component's rule", () => {
		expect(ids({ "src/theme.css": THEME, "src/Deck.tsx": `export const Deck = () => <div className="border-(--app-metal-edge) bg-(image:--app-metal-ground)" />` })).toEqual([])
		expect(ids({ "src/deck.css": THEME.replace(":root", ".deck") })).toEqual(expect.arrayContaining(["inline-color", "hand-derived-surface", "hand-written-fade"]))
	})

	it("accepts a numbered name once it is declared, wherever the linted path starts", () => {
		const use = { "src/Deck.tsx": `export const Deck = () => <div className="bg-(--app-felt-600)" />` }
		expect(ids(use)).toContain("palette-ref")
		expect(ids({ ...use, "styles/theme.css": ":root { --app-felt-600: #243; }" })).toEqual([])
	})

	it("takes one item's own value on its element, once declared", () => {
		const item = (style: string) => ({
			"src/theme.css": ":root { --app-deck-600: var(--foreground); }",
			"src/deck.css": ".deck {\n\t--app-deck-600: var(--cover-color);\n}",
			"src/Deck.tsx": `import { ColorScope } from "@sableui/react"\nexport const Deck = ({ cover }) => ${style}`,
		})
		expect(ids(item('<div style={{ "--app-deck-600": cover }} className="bg-(--app-deck-600)" />'))).toEqual([])
		expect(ids(item('<ColorScope seed={cover} style={{ "--app-deck-600": "var(--cover-color)" }}><i className="bg-(--app-deck-600)" /></ColorScope>'))).toEqual([])
		// Its value is still data: a colour written out there is a literal.
		expect(ids(item('<div style={{ "--app-deck-600": "#123456" }} />'))).toEqual(["inline-color"])
		const answer = node(project(item("<i />")), "bin/sable.mjs", ["token", "app-deck-600"]).stdout
		expect(answer).toContain('for one item: style={{ "--app-deck-600": value }}')
	})

	it("says where a literal belongs", () => {
		const [finding] = lint({ "src/deck.css": ".deck { color: #123456; }" })
		expect(finding.why).toContain("declare it as an app token in your theme file")
		expect(finding.why).toContain("--app-metal-edge")
	})

	it("reports what is set for one mode, and answers by name", () => {
		const css = ":root { --app-lamp-ground: #fa0; --app-lamp-size: 7px; }\n.dark { --app-key-ink: #fff; }"
		expect(materialReport([{ rel: "theme.css", text: css }]).oneMode).toEqual([{ name: "--app-lamp-ground", missing: "dark" }, { name: "--app-key-ink", missing: "light" }])
		const root = project({ "src/theme.css": THEME })
		for (const name of ["app-metal-edge", "--app-metal-edge", "border-(--app-metal-edge)"]) {
			const answer = node(root, "bin/sable.mjs", ["token", name]).stdout
			expect(answer, name).toContain("app token, declared in src/theme.css")
		}
		expect(JSON.parse(node(root, "bin/sable.mjs", ["token", "app-metal", "--json"]).stdout)).toMatchObject({ type: "token.app", data: { material: "--app-metal", tokens: [{ name: "--app-metal-ground", use: "bg-(image:--app-metal-ground)" }, {}, {}] } })
		const missing = node(root, "bin/sable.mjs", ["token", "app-felt-ink"])
		expect(missing.status).not.toBe(0)
		expect(missing.stdout + missing.stderr).toContain("Declare it in the app's theme file")
	})
})

describe("ColorScope's seed", () => {
	const scope = (tag: string, from = "@sableui/react") => ids({ "src/Album.tsx": `import { ColorScope as Scope } from "${from}"\nexport const Album = () => (\n\t${tag}\n)` })
	it("may be written out, and so may its accent", () => {
		for (const tag of ['<Scope seed="#7a2e1d" accent="#fa0" />', '<Scope\n\t\tseed={cover ?? "oklch(0.4 0.1 30)"}\n\t/>']) expect(scope(tag), tag).toEqual([])
	})
	it("exempts those two props of that component, and nothing beside them", () => {
		expect(scope('<Scope seed="#7a2e1d" style={{ color: "#fff" }} />')).toEqual(["inline-color"])
		expect(scope('<Scope seed="#7a2e1d" hues={{ neutral: "#eee" }} />')).toEqual(["inline-color"])
		expect(scope('<Scope seed={x}><i seed="#fff" /></Scope>')).toEqual(["inline-color"])
		expect(scope('<Scope seed="#7a2e1d" />', "./color-scope")).toEqual(["inline-color"])
	})
})

describe("art regions", () => {
	it("rests the surface rules inside, and only inside", () => {
		const drawing = `<svg><path fill="#17181a" /></svg><i className="rounded-xl border bg-card p-4 shadow-lg" style={{ background: "#fff" }} />`
		expect(ids(art(drawing))).toEqual([])
		const after = art(drawing)
		after["src/Deck.tsx"] = after["src/Deck.tsx"].replace("\t\t</div>\n\t)", `\t\t</div>\n\t)\n}\nexport function Beside() {\n\treturn <b style={{ color: "#fff" }} />`)
		expect(ids(after)).toEqual(["inline-color"])
	})

	it("scopes CSS by selector, not by file", () => {
		const names = (css: string) => cssArt(css).length
		for (const css of ['[data-sable-art="deck"] { color: #000 }', '[data-sable-art] .arm, .x[data-sable-art="deck"] .y { color: #000 }', '@scope ([data-sable-art="deck"]) { .arm { color: #000 } }', "@media (width > 1px) { [data-sable-art] { color: #000 } }", ":is([data-sable-art] a, [data-sable-art] b) { color: #000 }"]) expect(names(css), css).toBe(1)
		for (const css of ["[data-sable-art] .arm, .card { color: #000 }", "[data-sable-art] + p { color: #000 }", "main:has([data-sable-art]) { color: #000 }", ":not([data-sable-art]) { color: #000 }", ":is([data-sable-art], main) p { color: #000 }"]) expect(names(css), css).toBe(0)
		const css = '[data-sable-art="deck"] {\n\t.arm { color: #000; }\n}\n.card { color: #000; }'
		expect(lint({ "src/deck.css": css }).map((v) => v.line)).toEqual([4])
	})

	it("still refuses a control drawn by hand, once per element", () => {
		for (const control of ["<div onClick={go} />", "<g onPointerDown={go} />", "<circle onClick={go} />", '<i role="slider" />', "<i tabIndex={0} />", '<a href="/x">x</a>', "<Arm onPointerDown={go} />"]) {
			const found = ids(art(control, 'role="group" aria-label="Deck"'))
			expect(found, control).toHaveLength(1)
			expect(found[0], control).toMatch(/^(?:art-control|clickable-static|hand-rolled-control)$/)
		}
		for (const button of ["<button>Play</button>", "<input />"]) expect(ids(art(button, 'role="group" aria-label="Deck"')).length, button).toBeGreaterThan(0)
		// Lighting up under the pointer is part of the drawing.
		expect(ids(art("<circle onPointerEnter={go} />"))).toEqual([])
	})

	it("takes a Sable control drawn by the app, or its hook", () => {
		const group = 'role="group" aria-label="Deck"'
		expect(ids(art(`<MediaScrubber position={1} duration={2} render={({ props }) => <g {...props} onDoubleClick={go} />} />`, group))).toEqual([])
		expect(ids(art(`<Knob label="Gain" render={({ props }) => <g {...props} tabIndex={0} />} />`, group))).toEqual([])
		const hook = art("<g {...arm.controlProps} onPointerDown={go} />", group)
		hook["src/Deck.tsx"] = hook["src/Deck.tsx"].replace("\treturn (", "\tconst arm = useRange({ label: \"Arm\", value: 1, min: 0, max: 2 })\n\treturn (")
		expect(ids(hook)).toEqual([])
	})

	it("asks what the drawing is", () => {
		expect(ids(art("<svg />", ""))).toEqual(["art-name"])
		expect(ids(art("<svg />", 'aria-label="Deck"'))).toEqual(["art-name"])
		expect(ids(art("<svg />", 'aria-hidden="true"'))).toEqual([])
		expect(ids(art("<svg />", "{...rest}"))).toEqual([])
		for (const hiding of ['aria-hidden="true"', 'role="img" aria-label="Deck"']) expect(ids(art(`<Knob label="Gain" />`, hiding)), hiding).toEqual(["art-name"])
	})

	it("holds its motion to the reader's setting", () => {
		const css = (value: string) => ids({ "src/deck.css": `[data-sable-art="deck"] .disc { ${value} }` })
		expect(css("animation: turn 1.8s linear infinite;")).toContain("art-motion")
		expect(css("animation: turn calc(1.8s * var(--motion-scale)) linear infinite;")).toEqual([])
		expect(ids({ "src/deck.css": '@media (prefers-reduced-motion: no-preference) { [data-sable-art="deck"] .disc { animation: turn 1.8s linear infinite; } }' })).not.toContain("art-motion")
		expect(ids(art(`<i style={{ animation: "turn 1.8s linear infinite" }} />`))).toContain("art-motion")
	})

	it("is not a way round the rules for a whole app", () => {
		const root = 'export const Root = () => <div data-sable-art="app" role="img" aria-label="App"><Page /></div>'
		const [finding] = lint({ "src/Page.tsx": PAGE.replaceAll("main>", "div>"), "src/Root.tsx": root })
		expect(finding).toMatchObject({ file: "src/Root.tsx", ruleId: "art-scope" })
		expect(finding.match).toMatch(/^art region wraps \d+% of the UI: this is not artwork$/)
		// Through a wrapper that takes children, too.
		const wrapper = "export const Canvas = ({ children }) => <div data-sable-art=\"app\" role=\"img\" aria-label=\"App\">{children}</div>"
		expect(ids({ "src/Page.tsx": PAGE.replaceAll("main>", "div>"), "src/Canvas.tsx": wrapper, "src/Root.tsx": "export const Root = () => <Canvas><Page /></Canvas>" })).toEqual(["art-scope"])
		// And around a screen's structure whatever its share.
		expect(ids(art("<nav>Links</nav>"))).toEqual(["art-scope"])
		expect(ids({ "src/Page.tsx": PAGE, "src/Root.tsx": root.replace("<Page />", "<svg />") })).toEqual([])
	})

	describe("a file of parts", () => {
		const claim = "// sable-art-part: deck\n"
		const arm = (inner = '<path fill="#17181a" />', head = claim) => `${head}export function Arm() {\n\treturn <g>${inner}</g>\n}`
		const deck = { ...art("<svg><Arm /></svg>"), "src/arm.tsx": arm() }
		deck["src/Deck.tsx"] = `import { Arm } from "./arm"\n${deck["src/Deck.tsx"]}`

		it("belongs to the region it names, and only by saying so", () => {
			expect(ids(deck)).toEqual([])
			expect(ids({ ...deck, "src/arm.tsx": arm(undefined, "") })).toEqual(["inline-color"])
			const root = project(deck)
			// The region is found from the project when only the part is linted.
			expect(JSON.parse(node(root, "bin/sable-lint.mjs", ["src/arm.tsx", "--json"]).stdout).data.violations).toEqual([])
			const marked = JSON.parse(node(root, "bin/sable.mjs", ["grade", "src", "--json"]).stdout).data
			expect(marked.art).toMatchObject({ total: 1, relaxed: 1, names: [{ name: "deck", files: ["src/Deck.tsx", "src/arm.tsx"] }] })
		})

		it("rests nothing when no such region exists, or something outside it draws the part", () => {
			const other = lint({ ...deck, "src/arm.tsx": arm(undefined, "// sable-art-part: plinth\n") })
			expect(other.map((v) => v.ruleId).sort()).toEqual(["art-scope", "inline-color"])
			expect(other.find((v) => v.ruleId === "art-scope")?.match).toContain('nothing in the project is marked data-sable-art="plinth"')
			const stray = lint({ ...deck, "src/Shelf.tsx": 'import { Arm as Handle } from "./arm"\nexport const Shelf = () => <section><Handle /></section>' })
			expect(stray.map((v) => `${v.file} ${v.ruleId}`).sort()).toEqual(["src/arm.tsx art-scope", "src/arm.tsx inline-color"])
			expect(stray.find((v) => v.ruleId === "art-scope")?.match).toContain('<Handle> is drawn outside art "deck" at src/Shelf.tsx:2')
		})

		it("keeps the rules about people, structure and share", () => {
			expect(ids({ ...deck, "src/arm.tsx": arm("<circle onPointerDown={go} />") })).toEqual(expect.arrayContaining(["art-control"]))
			expect(ids({ ...deck, "src/arm.tsx": arm('<i style={{ animation: "turn 1.8s linear infinite" }} />') })).toEqual(["art-motion"])
			expect(ids({ ...deck, "src/arm.tsx": arm("<nav>Links</nav>") })).toEqual(["art-scope"])
			// A control inside a picture is hidden by the role on the region, in the other file.
			const knob = { ...deck, "src/arm.tsx": `${claim}import { Knob } from "@sableui/react"\nexport const Arm = () => <Knob label="Gain" />` }
			expect(ids(knob)).toEqual(["art-name"])
			expect(ids({ ...knob, "src/Deck.tsx": knob["src/Deck.tsx"].replace('role="img"', 'role="group"') })).toEqual([])
			const page = `${claim}${PAGE.replaceAll("main>", "div>")}`
			expect(ids({ "src/page.tsx": page, "src/Root.tsx": 'import { Page } from "./page"\nexport const Root = () => <div data-sable-art="deck" role="img" aria-label="App"><Page /></div>' })).toEqual(["art-scope"])
		})
	})

	it("measures its share of the project, not of the path that was linted", () => {
		const root = project(art("<svg />"))
		expect(JSON.parse(node(root, "bin/sable-lint.mjs", ["src/Deck.tsx", "--json"]).stdout).data.violations).toEqual([])
	})
})

describe("grade and check", () => {
	it("reports art and materials on their own, outside the inventories and the score", () => {
		const files: Record<string, string> = { ...art(`<i className="rounded-xl border bg-card p-4" style={{ color: "#fff" }} />`), "src/theme.css": THEME, "src/deck.css": '[data-sable-art="deck"] .arm {\n\tcolor: #000;\n}' }
		const marked = grade(files)
		expect(marked.art).toMatchObject({ total: 1, lines: { css: 3 }, relaxed: 2, overreach: null, names: [{ name: "deck", files: ["src/Deck.tsx", "src/deck.css"] }] })
		expect(marked.art.lines.total).toBe(marked.art.lines.markup + 3)
		expect(marked.materials).toMatchObject({ total: 3, oneMode: [], materials: [{ name: "metal", parts: ["ground", "edge", "mask"] }] })
		expect(marked.inventory.surfaces.filter((s: { file: string }) => s.file === "src/Deck.tsx")).toEqual([])
		const text = node(project(files), "bin/sable.mjs", ["check", "src"]).stdout
		expect(text).toMatch(/App-owned art: 1 region, \d+ lines: deck\./)
		expect(text).toContain("App materials: 3 app tokens: metal (ground, edge, mask).")
	})

	it("counts what a region reaches", () => {
		const report = artReport([{ rel: "Root.tsx", text: 'const Root = () => <div data-sable-art="x"><Page /></div>' }, { rel: "Page.tsx", text: PAGE }])
		expect(report.lines.markup).toBe(1)
		expect(report.share).toBe(1)
	})
})

describe("inspect", () => {
	it("holds focus in art to being visible, not to the page's ring", () => {
		const stop = (over: object) => ({ text: "Arm", name: "Arm", field: false, ring: "none", art: true, ...over })
		const checks = (stops: object[]) => measureFocus(stops).map((f: { check: string }) => f.check)
		expect(checks([stop({})])).toEqual(["art-focus"])
		expect(checks([stop({ ring: "outline 2px" })])).toEqual([])
	})

	/** The guide's worked example, as it is printed. */
	const guide = readFileSync(join(PKG_ROOT, "llms", "tasks", "building-an-expressive-surface.md"), "utf8").replace(/\r/g, "")
	const section = guide.slice(guide.indexOf("## Your own materials and artwork"), guide.indexOf("## Where to stop"))
	const blocks = (lang: string) => [...section.matchAll(new RegExp(`\`\`\`${lang}\\n([\\s\\S]*?)\`\`\``, "g"))].map((m) => m[1])
	it("the guide's example passes its own checks", () => {
		expect(blocks("css")).toHaveLength(2)
		expect(lint({ "src/Page.tsx": PAGE, "src/theme.css": blocks("css")[0], "src/deck.css": blocks("css")[1], "src/Deck.tsx": blocks("tsx")[0] })).toEqual([])
	})

	const page = async (body: string, css = "") => {
		const file = join(project({ "page.html": `<!doctype html><meta name="viewport" content="width=device-width"><style>:root{--app-metal-ground:linear-gradient(#eee,#888);--app-metal-ink:#777}*{box-sizing:border-box}body{margin:0;font:14px/20px sans-serif;color:#111;background:#fff}h1{font-size:28px;line-height:36px}.plate{background:var(--app-metal-ground);color:var(--app-metal-ink);padding:20px}${css}</style><main><h1>Now playing</h1><p>An ordinary line of text.</p>${body}</main>` }), "page.html")
		const summary = summarize(await inspectUrl(resolve(PKG_ROOT, "..", ".."), pathToFileURL(file).href, { widths: [1280] }))
		return { summary, art: summary.art.map((item: { id: string }) => item.id) as string[] }
	}
	it.skipIf(process.env.SABLE_NO_BROWSER)("measures text on a material, and controls in a drawing", { timeout: 180_000 }, async (context) => {
		const none = await page("").catch(() => null)
		if (!none) return context.skip()
		// Nothing to measure is not a clean result.
		expect(none.art).toEqual([])
		for (const check of INSPECT_ART) expect(none.summary.clear).not.toContain(check.id)
		const plate = await page('<div class="plate">Side one</div>')
		expect(plate.art).toEqual(["material-contrast"])
		expect(render(plate.summary)).toContain("Materials and artwork")
		expect((await page('<div class="plate" style="color:#111">Side one</div>')).art).toEqual([])
		expect((await page('<div class="plate" aria-hidden="true">Side one</div>')).art).toEqual([])
		expect((await page('<div data-sable-art="d"><b tabindex="0" style="display:block;width:12px;height:40px;outline:none"></b></div>')).art).toEqual(expect.arrayContaining(["art-target", "art-focus"]))
		expect((await page('<div data-sable-art="d"><b tabindex="0" style="display:block;width:40px;height:40px"></b></div>', "b:focus{outline:2px solid #00f}")).art).toEqual([])
	})
})
