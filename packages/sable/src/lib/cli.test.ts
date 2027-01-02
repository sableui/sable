import { execFile, execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative, resolve } from "node:path"
import { promisify } from "node:util"
import { describe, expect, it, vi } from "vitest"
import { skeletonize } from "../../scripts/skeleton.mjs"

// Cases start the real command, which is slow when every suite runs at once.
vi.setConfig({ testTimeout: 60_000 })

const PKG_ROOT = resolve(__dirname, "..", "..")
const BIN = join(PKG_ROOT, "bin", "sable.mjs")
const registry = JSON.parse(readFileSync(join(PKG_ROOT, "registry.json"), "utf8"))

/**
 * `sable` is the retrieval surface over the generated catalog: the thing an agent
 * actually calls, because registry.json is 780KB and llms-full.txt is 550KB.
 *
 * What these tests protect is the part a consumer cannot see failing. If the
 * manifest drifts from the real commands, or an error stops carrying a stable
 * code, the CLI keeps working for a human reading its output and quietly stops
 * being machine-usable — which is its entire reason to exist.
 */
function run(args: string[]): { out: string; code: number } {
	try {
		return { out: execFileSync(process.execPath, [BIN, ...args], { encoding: "utf8" }), code: 0 }
	} catch (e) {
		const err = e as { stdout?: string; stderr?: string; status?: number }
		return { out: `${err.stdout ?? ""}${err.stderr ?? ""}`, code: err.status ?? 1 }
	}
}

/** The scripts the package ships, from its `files`. */
const shippedScripts = () => (JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf8")).files as string[]).filter((file) => /^scripts\/.*\.mjs$/.test(file)).map((file) => join(PKG_ROOT, file))

const json = (args: string[]) => JSON.parse(run([...args, "--json"]).out)

describe("sable manifest", () => {
	it("retrieves the motion guides through the same docs contract used by MCP", () => {
		for (const slug of ["choosing-motion", "motion-performance", "motion-interruption"]) {
			const result = json(["docs", slug])
			expect(result.type).toBe("docs.detail")
			expect(result.data.slug).toBe(slug)
			expect(result.data.content).toContain("motion")
		}
		expect(json(["search", "motion performance"]).data.results).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "doc", name: "motion-performance" })]))
	})
	it("describes exactly the commands that exist", () => {
		// The manifest is the agent's discovery step. A hand-maintained list would
		// drift the first time a command was added, and an agent would either miss
		// the new command or call one that was removed — both silent.
		const { data } = json(["manifest"])
		const declared = data.commands.map((c: { name: string }) => c.name).sort()
		const help = run(["--help"]).out
		for (const name of declared) expect(help).toContain(name)
		expect(declared).toEqual([...declared].sort())
		expect(declared).toContain("pattern")
		expect(declared).toContain("doctor")
	})

	it("declares a response type for every command, and every error code it can emit", () => {
		const { data } = json(["manifest"])
		for (const c of data.commands) expect(c.returns.length).toBeGreaterThan(0)
		const codes = data.errorCodes.map((e: { code: string }) => e.code)
		// Every code written in the CLI or a script it ships.
		const files = [BIN, ...shippedScripts()]
		const thrown = new Set(files.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/"(ERR_[A-Z_]+)"/g)].map((m) => m[1])))
		expect([...thrown].filter((code) => !codes.includes(code))).toEqual([])
		expect(new Set(codes).size).toBe(codes.length)
	})

	it("reports the version of the registry it is serving", () => {
		expect(json(["manifest"]).data.version).toBe(registry.version)
	})
})

describe("error envelopes", () => {
	it("carries a stable code and a usable suggestion for a misspelled component", () => {
		const { out, code } = run(["component", "Buton", "--json"])
		expect(code).toBe(1)
		const err = JSON.parse(out)
		expect(err.type).toBe("error")
		expect(err.code).toBe("ERR_UNKNOWN_COMPONENT")
		// The point of the suggestion is that the agent recovers in one step
		// instead of retrying a guess.
		expect(err.suggestions.join(" ")).toContain("Button")
	})

	it("points a layout primitive or another library's name at Sable's answer, not a fuzzy match", () => {
		// `component Stack` used to suggest Tabs, and `component Box` Checkbox.
		const first = (name: string) => JSON.parse(run(["component", name, "--json"]).out).suggestions[0]
		expect(json(["component", "Stack"])).toMatchObject({ type: "layout.detail", data: { name: "Stack" } })
		expect(json(["component", "DashboardPage"]).data.name).toBe("DashboardPage")
		expect(json(["layout", "Button"])).toMatchObject({ data: { name: "Button" } })
		expect(run(["component", "Stack"]).code).toBe(0)
		expect(first("Box")).toContain("Stack or Row")
		expect(first("Modal")).toContain("Dialog")
	})

	it("resolves an exported part to the entry that documents it instead of ERR_UNKNOWN_COMPONENT", () => {
		// `sable component PropertyRow` used to fail, so an agent that knew the
		// right name decided the part did not exist and built its own row.
		for (const [part, parent] of [
			["PropertyRow", "PanelSection"],
			["WorkspaceBar", "Workspace"],
			["CollapsibleIndicator", "Collapsible"],
			["Panel", "PanelGroup"],
		]) {
			const { type, data } = json(["component", part, "--props"])
			expect(type, part).toBe("component.props")
			expect(data.name, part).toBe(parent)
			expect(data.part.name, part).toBe(part)
			expect(data.part.import, part).toContain(part)
		}
		expect(run(["component", "PropertyRow"]).out).toMatch(/^PropertyRow is part of PanelSection\./)
	})

	it("finds a part by its own name in search, first", () => {
		for (const part of ["WorkspaceBar", "PropertyRow", "CollapsibleIndicator"]) {
			const [first] = json(["search", part]).data.results
			expect(first.name, part).toBe(part)
			expect(first.retrieve, part).toBe(`sable component ${first.partOf} --props`)
		}
	})

	it("answers whether an icon name exists, and what to write instead", () => {
		const list = json(["icon"]).data
		expect(list.names).toEqual(registry.iconContract.names)
		expect(json(["icon", "gear"]).data.known).toBe(true)
		// Another set's name for a glyph the contract has: <Icon> draws it, and the
		// answer names the contract spelling to write (registry → iconContract.aliases).
		const alias = json(["icon", "settings"]).data
		expect(alias.alias).toBe("gear")
		const err = JSON.parse(run(["icon", "chevron-dwn", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_ICON")
		expect(err.suggestions[0]).toBe('Use "chevron-down"')
	})

	it("says plainly when the set has no such icon, and suggests by meaning, not spelling", () => {
		const ask = (name: string) => JSON.parse(run(["icon", name, "--json"]).out)
		for (const [name, near] of [["database", "server"], ["fingerprint", "key"], ["git-commit", "git-branch"]]) {
			const answer = ask(name)
			expect(answer.code, name).toBe("ERR_UNKNOWN_ICON")
			expect(answer.message, name).toContain(`No icon for "${name}" in this set`)
			expect(answer.suggestions[0], name).toBe(`Use "${near}"`)
			expect(registry.iconContract.names, name).toContain(near)
		}
		// Nothing means the same: no look-alike is offered in its place.
		expect(ask("umbrella").suggestions.some((line: string) => line.startsWith("Use "))).toBe(false)
	})

	it("answers for every export in the prop surface, whichever family it is in", async () => {
		// Reveal, AspectBox and Icon used to fail, so agents rebuilt them.
		const names = Object.keys(registry.propSurface.items).filter((name) => /^[A-Z]/.test(name) && name !== "DensityValue") // a type, not a component
		const failed: string[] = []
		const queue = [...names]
		await Promise.all(Array.from({ length: 12 }, async () => {
			for (let name = queue.pop(); name; name = queue.pop()) {
				await promisify(execFile)(process.execPath, [BIN, "component", name, "--json"]).catch(() => failed.push(name as string))
			}
		}))
		expect(failed).toEqual([])
	}, 120_000)

	it("lists only props the export really has, for the exports documented in the CLI", () => {
		for (const name of ["Reveal", "TextReveal", "Presence", "Icon", "Density", "SableThemeScript"]) {
			const { data } = json(["component", name])
			const known = registry.propSurface.items[name]
			for (const prop of data.props) expect(known, `${name}.${prop.name}`).toContain(prop.name)
		}
		expect(json(["search", "reveal"]).data.results[0].name).toBe("Reveal")
		expect(json(["layout", "Col"]).data.name).toBe("Columns")
	})

	it("rejects an out-of-range flag value rather than silently defaulting", () => {
		const err = JSON.parse(run(["component", "Button", "--detail", "everything", "--json"]).out)
		expect(err.code).toBe("ERR_BAD_FLAG")
	})

	it("suggests a real command for an unknown one", () => {
		const err = JSON.parse(run(["componet", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_COMMAND")
		expect(err.suggestions.join(" ")).toContain("component")
	})
})

describe("component retrieval", () => {
	it("returns a typed envelope whose detail levels actually differ", () => {
		const brief = json(["component", "Button", "--detail", "brief"])
		const full = json(["component", "Button", "--detail", "full"])
		expect(brief.type).toBe("component.detail")
		expect(brief.data.props).toBeUndefined()
		expect(full.data.props.length).toBeGreaterThan(0)
		expect(full.data.examples.length).toBeGreaterThan(0)
		expect(JSON.stringify(full).length).toBeGreaterThan(JSON.stringify(brief).length)
	})

	it("ships an import line with every component, because an example without one does not compile", () => {
		for (const name of ["Button", "DataTable", "Region"]) {
			const cmd = registry.components.some((c: { name: string }) => c.name === name) ? "component" : "layout"
			expect(json([cmd, name]).data.import).toBe(`import { ${name} } from "@sableui/react"`)
		}
	})

	it("lists the whole catalog and filters it by register", () => {
		const all = json(["component", "--list"])
		expect(all.data.count).toBe(registry.components.length)
		const workspace = json(["component", "--list", "--register", "workspace"])
		expect(workspace.data.count).toBeLessThan(all.data.count)
		expect(workspace.data.components.every((c: { register: string }) => c.register !== "page")).toBe(true)
	})
})

describe("pattern skeletons", () => {
	const patterns = registry.patterns.items as Array<{ name: string; code: string }>

	it("reduces every pattern to a tree that is strictly smaller than its source", () => {
		for (const p of patterns) {
			const { tree } = skeletonize(p.code)
			expect(tree.split("\n").length, p.name).toBeLessThan(p.code.split("\n").length)
			expect(tree.trim().length, p.name).toBeGreaterThan(0)
		}
	})

	it("keeps the layout decisions and drops the demo content", () => {
		const { tree } = skeletonize(patterns.find((p) => p.name === "DashboardPage")!.code)
		// What the pattern exists to demonstrate: the shell and its slots, the lead, then the list.
		expect(tree.trimStart().startsWith("<AppShell")).toBe(true)
		expect(tree).toContain("text-num-2xl")
		expect(tree).toContain("<DataTable")
		expect(tree).toContain("bottomNav:")
		// …and none of the demo fixtures the real source carries.
		expect(tree).not.toContain("Maren Skov")
		expect(tree).not.toContain("Harrowmouth")
	})

	it("never invents a prop out of a closing tag", () => {
		// `<span className="x">text</span>` on one line used to scan its own closing
		// tag as a bare boolean prop, printing `<span className="x" span />` on most
		// rows of most trees — a skeleton that lies about the API is worse than none.
		for (const p of patterns) {
			const { tree } = skeletonize(p.code)
			expect(tree, p.name).not.toMatch(/"\s+(span|div|p|a|main|section|h1|h2|h3|li|nav|label)\s+\/>/)
		}
	})

	it("collapses repeated siblings instead of printing them out", () => {
		const { tree } = skeletonize(patterns.find((p) => p.name === "DashboardPage")!.code)
		// Repeats written out print once with a count; mapped ones print once under a marker.
		expect(tree).toMatch(/<BottomNavItem \/>\s+×5|\{…repeat\}\s+<BottomNavItem \/>/)
	})

	it("is reachable from the CLI with the fixture count reported", () => {
		const { data } = json(["pattern", "DashboardPage", "--skeleton"])
		expect(data.elidedFixtures).toBeGreaterThan(0)
		expect(data.tree).toContain("<AppShell")
	})
})

describe("blocks", () => {
	it("lists every block, filters by family, and serves a skeleton and the source", () => {
		const list = json(["block", "--list"]).data
		expect(list.count).toBe(registry.blocks.items.length)
		const commerce = json(["block", "--list", "--family", "Commerce"]).data.blocks
		expect(commerce.length).toBeGreaterThan(0)
		expect(commerce.every((b: { family: string }) => b.family === "Commerce")).toBe(true)
		expect(json(["block", "SignInBlock", "--skeleton"]).data.tree).toContain("<Card ")
		const { data } = json(["block", "signinblock", "--code"])
		expect(data.imports).toContain('from "@sableui/react"')
		expect(data.code).toContain("export function SignInBlock(")
	})

	it("answers a misspelled block with its own error code and a near match", () => {
		const { out, code } = run(["block", "SignInBlok", "--json"])
		expect(code).toBe(1)
		const err = JSON.parse(out)
		expect(err.code).toBe("ERR_UNKNOWN_BLOCK")
		expect(err.suggestions.join(" ")).toContain("SignInBlock")
	})

	it("ranks blocks in search and resolves their doc mirrors by name", () => {
		const hits = json(["search", "pricing", "--type", "block"]).data.results
		expect(hits[0].name).toBe("PricingCardBlock")
		expect(hits[0].retrieve).toBe("sable block PricingCardBlock")
		expect(json(["docs", "PricingCardBlock"]).type).toBe("docs.detail")
	})
})

describe("docs mirrors", () => {
	it("resolves a page for every component name, including the ones whose slug is not their name", () => {
		// Mirror slugs come from the component's directory, which can differ from
		// its name. An agent only ever has the name, so the name has to resolve.
		const slugs = new Set(json(["docs", "--list"]).data.docs.map((d: { slug: string }) => d.slug))
		const missing = registry.components
			.filter((c: { path: string }) => !slugs.has(c.path.split("/").pop()))
			.map((c: { name: string }) => c.name)
		expect(missing).toEqual([])
		// And the resolver really does take the name, not just the slug.
		expect(run(["docs", "EmptyState", "--json"]).code).toBe(0)
	})

	it("serves a mirror by the component's own name", () => {
		const { type, data } = json(["docs", "DataTable"])
		expect(type).toBe("docs.detail")
		expect(data.content).toContain("# DataTable")
	})

	it("names the doc a component page can actually be retrieved by", () => {
		// The `More:` footer is a literal command; if it prints a slug that 404s it
		// is worse than printing nothing.
		const suggested = run(["component", "EmptyState"]).out.match(/sable docs (\S+)/)?.[1]
		expect(suggested).toBeDefined()
		expect(run(["docs", suggested!, "--json"]).code).toBe(0)
	})
})

describe("search", () => {
	it("ranks an exact component name above prose matches", () => {
		const { data } = json(["search", "Badge"])
		expect(data.results[0].name).toBe("Badge")
		expect(data.results[0].retrieve).toBe("sable component Badge")
	})

	it("crosses kinds in one result set", () => {
		const kinds = new Set(json(["search", "grid"]).data.results.map((r: { kind: string }) => r.kind))
		expect(kinds.size).toBeGreaterThan(1)
	})

	it("marks blocks, patterns and compositions as references, and behaviour as not", () => {
		const results = [...json(["search", "card"]).data.results, ...json(["search", "product card"]).data.results] as { kind: string; name: string; reference?: boolean; parts?: string }[]
		const byName = new Map(results.map((r) => [r.name, r]))
		expect(byName.get("Card")?.reference).toBeUndefined()
		expect(byName.get("ProductCardBlock")?.reference).toBe(true)
		const tile = json(["search", "MediaTile"]).data.results[0]
		expect(tile).toMatchObject({ name: "MediaTile", reference: true })
		expect(tile.parts).toContain("AspectBox")
		expect(run(["search", "MediaTile"]).out).toContain("◇ a reference layout")
	})

	it("finds a doc by its title and through punctuation", () => {
		// The Next.js guide's slug is `nextjs`; "next.js" used to match nothing.
		const dotted = json(["search", "next.js", "--type", "doc"]).data.results
		expect(dotted[0]).toMatchObject({ kind: "doc", name: "nextjs", retrieve: "sable docs nextjs" })
		expect(json(["search", "next.js"]).data.results.map((r: { name: string }) => r.name)).toContain("nextjs")
		// A word only the title carries ("Diagnose motion performance").
		const titled = json(["search", "diagnose", "--type", "doc"]).data.results
		expect(titled.map((r: { name: string }) => r.name)).toContain("motion-performance")
	})

	it("fails with a code rather than an empty list", () => {
		const err = JSON.parse(run(["search", "zzzznotathing", "--json"]).out)
		expect(err.code).toBe("ERR_NO_RESULTS")
	})

	it("finds a component example by what it shows, and retrieves just that example", () => {
		// The examples are the small compositions an agent needs most often, and
		// they used to be reachable only by reading every example of the right
		// component — which meant already knowing which component that was.
		const hit = json(["search", "multiple selection"]).data.results[0]
		expect(hit).toMatchObject({ kind: "example", component: "Combobox", label: "Multiple selection" })
		expect(hit.retrieve).toBe('sable component Combobox --example "Multiple selection"')
		const { data } = json(["component", "Combobox", "--example", "multiple SELECTION"])
		expect(data.example.label).toBe("Multiple selection")
		expect(data.example.imports).toContain("ComboboxChips")
		const errors = json(["search", "settings form errors"]).data.results.map((r: { name: string }) => r.name)
		expect(errors).toContain("Form › Server errors")
	})

	it("finds a part by what a product calls it", () => {
		const first = (query: string) => json(["search", query]).data.results[0].name
		for (const query of ["logs", "build logs"]) expect(first(query), query).toBe("LogViewer")
		for (const query of ["facts", "description list"]) expect(first(query), query).toBe("FactList")
		for (const query of ["logo", "merchant", "brand mark"]) expect(first(query), query).toBe("Avatar")
		expect(first("amount")).toBe("NumberField")
		expect(first("board")).toBe("Board")
	})

	it("keeps a bare name on its component, and examples from flooding the list", () => {
		expect(json(["search", "Combobox"]).data.results[0]).toMatchObject({ kind: "component", name: "Combobox" })
		expect(json(["search", "button"]).data.results[0]).toMatchObject({ kind: "component", name: "Button" })
		const results = json(["search", "controlled value"]).data.results as { kind: string; component?: string }[]
		const examples = results.filter((r) => r.kind === "example")
		expect(examples.length).toBeLessThanOrEqual(7)
		const perComponent = new Map<string, number>()
		for (const r of examples) perComponent.set(r.component!, (perComponent.get(r.component!) ?? 0) + 1)
		expect(Math.max(...perComponent.values())).toBeLessThanOrEqual(2)
	})

	it("names the example labels when one is misspelled", () => {
		const err = JSON.parse(run(["component", "Combobox", "--example", "multiple", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_EXAMPLE")
		expect(err.suggestions).toContain('sable component Combobox --example "Multiple selection"')
	})
})

describe("utilities", () => {
	it("finds the relative-surface utilities by what someone would type", () => {
		// The reason utilities are searchable at all: "well" used to return the
		// `muted` token, and agents hand-mixed the colour `sable-well` computes.
		expect(json(["search", "well"]).data.results[0].name).toBe("sable-well")
		const hover = json(["search", "hover color on a surface"]).data.results
		expect(hover[0].name).toBe("sable-surface-interactive")
		expect(hover[0].retrieve).toBe("sable utility sable-surface-interactive")
		expect(json(["search", "nested radius"]).data.results.map((r: { name: string }) => r.name)).toContain("rounded-concentric-*")
	})

	it("still puts a component first when one is what the query names", () => {
		// Components before utilities: the well is the track BEHIND a segmented
		// control, not the control.
		expect(json(["search", "segmented"]).data.results[0].kind).toBe("component")
	})

	it("resolves the forms people actually type", () => {
		expect(json(["utility", "rounded-concentric-md/1"]).data.name).toBe("rounded-concentric-*")
		expect(json(["utility", "sable-selected:"]).data.kind).toBe("variant")
		expect(json(["utility", ".sable-well"]).data.family).toBe("relative surface")
		const err = JSON.parse(run(["utility", "sable-wel", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_UTILITY")
		expect(err.suggestions).toContain("sable utility sable-well")
	})

	it("is in the manifest", () => {
		const names = json(["manifest"]).data.commands.map((c: { name: string }) => c.name)
		expect(names).toContain("utility")
	})
})

/* ── Fixtures for commands that read the project they run in. ───────────────── */

const SABLE_CSS = '@import "tailwindcss";\n@import "@sableui/react/styles.css";\n@source "../node_modules/@sableui/react/dist/**/*.js";\n'
const CLEAN_APP = `import { Button, IconProvider } from "@sableui/react"
import { reiconIconSet } from "@sableui/react/icons/reicon"

export function App() {
	return (
		<IconProvider set={reiconIconSet}>
			<Button>Save</Button>
		</IconProvider>
	)
}
`

function project(app = CLEAN_APP): string {
	const root = mkdtempSync(join(tmpdir(), "sable-cli-"))
	mkdirSync(join(root, "src"))
	writeFileSync(
		join(root, "package.json"),
		JSON.stringify({ dependencies: { "@sableui/react": "*", react: "^19", "react-dom": "^19", tailwindcss: "^4" } }),
	)
	writeFileSync(join(root, "vite.config.ts"), 'export default { resolve: { dedupe: ["react", "react-dom"] } }\n')
	writeFileSync(join(root, "src", "styles.css"), SABLE_CSS)
	writeFileSync(join(root, "src", "App.tsx"), app)
	return root
}

function runIn(cwd: string, args: string[], input?: string): { out: string; err: string; code: number } {
	const r = spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: "utf8", input })
	return { out: r.stdout ?? "", err: r.stderr ?? "", code: r.status ?? 1 }
}

describe("global flags", () => {
	/**
	 * One realistic invocation per command. The test fails when a command is added
	 * without one, so the next command cannot ship rejecting `--dense` the way
	 * `learn` did ("Unknown flag: --dense" while --help listed it as global).
	 */
	const INVOCATIONS: Record<string, string[]> = {
		target: ["target", "ios"],
		preset: ["preset", "--check", "missing.json"],
		patch: ["patch", "--list"],
		gap: ["gap", "--list"],
		sources: ["sources"],
		setup: ["setup", "--agent", "--dry-run"],
		manifest: ["manifest"],
		search: ["search", "button"],
		check: ["check", "src"],
		component: ["component", "Button"],
		pattern: ["pattern", "--list"],
		block: ["block", "--list"],
		layout: ["layout", "--list"],
		provider: ["provider", "--list"],
		icon: ["icon", "gear"],
		token: ["token", "--list"],
		utility: ["utility", "--list"],
		docs: ["docs", "--list"],
		doctor: ["doctor"],
		init: ["init", "--dry-run", "--no-agent", "--no-install"],
		migrate: ["migrate", "--dry-run"],
		upgrade: ["upgrade", "--dry-run", "--no-install"],
		grade: ["grade", "src"],
		brief: ["brief", "--template"],
		capture: ["capture", "--template"],
		learn: ["learn", "--search", "motion"],
		lint: ["lint", "src"],
		atlas: ["atlas", "--list"],
		prefer: ["prefer", "--list"],
		explore: ["explore", "--template"],
		inspect: ["inspect", "--list"],
		assets: ["assets", "media", "--list"],
	}

	it("has an invocation for every command in the manifest", () => {
		const names = json(["manifest"]).data.commands.map((c: { name: string }) => c.name).sort()
		expect(Object.keys(INVOCATIONS).sort()).toEqual(names)
	})

	it("accepts every global flag on every command without changing its outcome", () => {
		const root = project()
		try {
			const extras = [["--dense"], ["--detail", "brief"], ["--json"], ["--json", "--dense"]]
			for (const args of Object.values(INVOCATIONS)) {
				const plain = runIn(root, args)
				for (const extra of extras) {
					const flagged = runIn(root, [...args, ...extra])
					const label = `sable ${[...args, ...extra].join(" ")}`
					expect(`${flagged.out}${flagged.err}`, label).not.toMatch(/Unknown flag|"type":"error","code":"ERR_BAD_FLAG"|ERR_BAD_FLAG:/)
					expect(flagged.code, `${label}\n${flagged.out}${flagged.err}`).toBe(plain.code)
				}
			}
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 180_000)

	it("never takes the next word as the value of a switch", () => {
		// `--dense Button` used to parse as --dense=Button, leaving no component name.
		expect(run(["component", "--dense", "Button"]).out).toContain("Button")
		expect(json(["component", "--dense", "Button"]).data.name).toBe("Button")
	})

	it("still rejects a bad --detail value on a command that does not read it", () => {
		const err = JSON.parse(run(["manifest", "--detail", "everything", "--json"]).out)
		expect(err.code).toBe("ERR_BAD_FLAG")
	})

	it("re-emits a delegated command's JSON on one line under --dense", () => {
		const out = run(["learn", "--search", "motion", "--json", "--dense"]).out.trim()
		expect(out.split("\n")).toHaveLength(1)
		expect(JSON.parse(out).type).toBe("learn.list")
	})
})

describe("sable brief", () => {
	it("prints a blank brief whose every question has examples, what it controls and room to answer", () => {
		const { type, data } = json(["brief", "--template"])
		expect(type).toBe("brief.template")
		expect(data.saveAs).toBe("design/brief.md")
		expect(run(["brief", "--template"]).out.trim()).toBe(data.markdown.trim())
		const [answers, builder] = data.markdown.replaceAll("\r\n", "\n").split("# The builder's part")
		const sections = answers.split(/^## /m).slice(1)
		expect(sections.map((s: string) => Number.parseInt(s, 10))).toEqual(sections.map((_: string, i: number) => i + 1))
		for (const section of sections) {
			expect(section, "examples").toMatch(/^> ".+" \/ "/m)
			expect(section, "what it controls").toMatch(/^> Controls: /m)
			expect(section, "room to answer").toMatch(/^Answer:$/m)
		}
		expect(sections.filter((s: string) => /^.*\(required/.test(s)).map((s: string) => Number.parseInt(s, 10))).toEqual([1, 2, 11])
		// The sections the build guides write to.
		for (const heading of ["Scope", "Direction", "Screens"]) expect(builder).toContain(`\n## ${heading}\n`)
	})

	it("says what to run when no flag is given", () => {
		const r = run(["brief", "--json"])
		expect(r.code).toBe(1)
		expect(JSON.parse(r.out).code).toBe("ERR_BAD_ARGUMENT")
	})
})

describe("sable learn --template", () => {
	it("shows every value a lesson's register and mode may take", () => {
		const template = JSON.parse(run(["learn", "--template"]).out)
		expect(template.register).toBe("<one of: page, workspace, either>")
		expect(template.mode).toBe("<one of: persuade, operate, read, experience, either>")
	})
})

describe("every public utility is retrievable", () => {
	/**
	 * The utility catalog is hand-written (src/utilities/utility-docs.ts) while the
	 * utilities live in styles.css, and `sable utility motion-icon-swap` once
	 * answered ERR_UNKNOWN_UTILITY for a recipe that ships. This asks the CLI for
	 * every `@utility` and `@custom-variant` styles.css declares, so a utility
	 * added without a doc fails here, not in an agent's session.
	 */
	const css = readFileSync(join(PKG_ROOT, "src", "styles.css"), "utf8")
	const declared = [
		...[...css.matchAll(/^[ \t]*@utility\s+([a-z][a-z0-9-]*(?:-\*)?)\s*\{/gm)].map((m) => m[1]),
		...[...css.matchAll(/^[ \t]*@custom-variant\s+([a-z][a-z0-9-]*)\s*[({]/gm)].map((m) => m[1]),
	]

	it("answers `sable utility <name>` for each, unless it is listed as internal", async () => {
		const { INTERNAL_UTILITIES } = await import("../utilities/utility-docs")
		const internal = new Set<string>(INTERNAL_UTILITIES)
		expect(declared.length).toBeGreaterThan(80)
		const missing = declared
			.filter((name) => !internal.has(name))
			.filter((name) => run(["utility", name.replace(/\*$/, "md"), "--json"]).code !== 0)
		expect(missing, "add a src/utilities/utility-docs.ts entry (or INTERNAL_UTILITIES with a reason)").toEqual([])
	}, 120_000)

	it("explains the motion recipes and the type tiers, not just their names", () => {
		const swap = json(["utility", "motion-icon-swap"]).data
		expect(swap.family).toBe("motion")
		expect(swap.intent).toMatch(/icon/i)
		expect(swap.example).toContain('className="motion-icon-swap"')
		const tier = json(["utility", "text-heading-1"]).data
		expect(tier.documentedIn).toBe("registry.json → tokens.typography")
		expect(tier.intent.length).toBeGreaterThan(0)
	})
})

describe("providers", () => {
	const NAMES = [
		"SableThemeProvider",
		"IconProvider",
		"MotionProvider",
		"ToastProvider",
		"TooltipProvider",
		"CodeHighlightProvider",
		"DensityProvider",
		"PresentationProvider",
	]

	it("lists every exported provider", () => {
		const listed = json(["provider", "--list"]).data.providers.map((p: { name: string }) => p.name)
		for (const name of NAMES) expect(listed, name).toContain(name)
	})

	it("answers `sable component <Provider>` with the provider instead of ERR_UNKNOWN_COMPONENT", () => {
		const { type, data } = json(["component", "SableThemeProvider"])
		expect(type).toBe("provider.detail")
		expect(data.import).toBe('import { SableThemeProvider } from "@sableui/react"')
		expect(data.props.map((p: { name: string }) => p.name)).toContain("defaultPreference")
		expect(data.examples[0].imports).toContain("SableThemeProvider")
	})

	it("serves props and examples for app-wide providers, and points owned ones at their component", () => {
		for (const name of ["SableThemeProvider", "IconProvider", "MotionProvider"]) {
			const { data } = json(["provider", name, "--detail", "full"])
			expect(data.required, name).toMatch(/^(Required|Optional)/)
			expect(data.placement, name).toBeTruthy()
			expect(data.props.length, name).toBeGreaterThan(0)
			expect(data.examples.length, name).toBeGreaterThan(0)
		}
		const toast = json(["provider", "ToastProvider"]).data
		expect(toast.partOf).toBe("Toast")
		expect(toast.contract).toBe("sable component Toast --props")
		expect(toast.examples.some((e: { code: string }) => e.code.includes("<ToastProvider"))).toBe(true)
	})

	it("is found by search and suggests a near match on a typo", () => {
		expect(json(["search", "MotionProvider"]).data.results[0].retrieve).toBe("sable provider MotionProvider")
		const err = JSON.parse(run(["provider", "IconProvidr", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_PROVIDER")
		expect(err.suggestions.join(" ")).toContain("IconProvider")
	})
})

describe("package guides", () => {
	it("serves AGENTS.md, the file llms.txt sends agents to first, and the other package guides", () => {
		const cases = [
			["AGENTS", "AGENTS.md"],
			["agents", "AGENTS.md"],
			["AGENTS.md", "AGENTS.md"],
			["README", "README.md"],
			["CONTRIBUTING", "CONTRIBUTING.md"],
			["DESIGN", "DESIGN.md"],
		]
		for (const [slug, file] of cases) {
			const { type, data } = json(["docs", slug])
			expect(type, slug).toBe("docs.detail")
			expect(data.kind, slug).toBe("package")
			expect(data.content, slug).toBe(readFileSync(join(PKG_ROOT, file), "utf8"))
		}
		const slugs = json(["docs", "--list", "--kind", "package"]).data.docs.map((d: { slug: string }) => d.slug)
		expect(slugs).toContain("AGENTS")
	})

	it("prints one section by its heading, with its subsections and without the rest", () => {
		const { type, data } = json(["docs", "designing-an-app", "--section", "a focused flow"])
		expect(type).toBe("docs.detail")
		expect(data.sections).toEqual(["A focused flow"])
		expect(data.content).toMatch(/^## A focused flow\n/)
		expect(data.content.match(/^## /gm)).toHaveLength(1)
		// Numbers in a heading are optional, a subsection prints alone, and the flag repeats.
		expect(json(["docs", "scoping-a-product", "--section", "Parity"]).data.sections[0]).toMatch(/^2\. Parity/)
		const two = json(["docs", "setting-a-direction", "--section", "Banking", "--section", "Test it"]).data
		expect(two.sections).toEqual(["Banking, payments, finance", "Test it before building"])
		expect(two.content).not.toContain("### Work tracker")
		// A `#` comment in a code block is not a heading.
		expect(json(["docs", "auditing-an-app", "--detail", "brief"]).data.sections.join("\n")).not.toContain("Components that gained")
	})

	it("names the sections when a heading is unknown, missing or matches several", () => {
		const fails = (...args: string[]) => {
			const err = JSON.parse(run(["docs", "building-a-page", ...args, "--json"]).out)
			expect(err.code, args.join(" ")).toBe("ERR_UNKNOWN_DOC")
			return err.suggestions
		}
		for (const args of [["--section", "Zebra"], ["--section"]]) expect(fails(...args)).toContain('sable docs building-a-page --section "Colour: role, not appearance"')
		expect(fails("--section", "the")).toEqual(['sable docs building-a-page --section "The core"', 'sable docs building-a-page --section "The traps"'])
	})

	it("prints a guide's core at --detail brief, and its sections when it has none", () => {
		const full = json(["docs", "designing-an-app"]).data.content
		const brief = json(["docs", "designing-an-app", "--detail", "brief"]).data
		expect(brief.content).toContain("## The core")
		expect(brief.content).not.toContain("## Lists and tables")
		expect(brief.content.length).toBeLessThan(full.length / 3)
		expect(json(["docs", "designing-an-app", "--detail", "full"]).data.content).toBe(full)
		expect(run(["docs", "layout-stability", "--detail", "brief"]).out).toMatch(/Sections:\n- Rules \(\d+ words\)/)
	})

	it("keeps every guide's reading list and the skill's named sections true", () => {
		const dir = join(PKG_ROOT, "llms", "tasks")
		const key = (s: string) => s.toLowerCase().replace(/[`*]/g, "").replace(/^\d+\.\s+/, "")
		const headings = (slug: string) => {
			const text = readFileSync(join(dir, `${slug}.md`), "utf8").replace(/\r/g, "").replace(/^```[\s\S]*?^```/gm, "")
			return [...text.matchAll(/^(#{2,3}) (.+)$/gm)].map((m) => ({ level: m[1].length, key: key(m[2]), at: m.index }))
		}
		let lists = 0
		for (const file of readdirSync(dir)) {
			const text = readFileSync(join(dir, file), "utf8").replace(/\r/g, "")
			const start = text.indexOf("\n## When to read the rest\n")
			if (start === -1) continue
			lists++
			const body = text.slice(start + 1).split(/\n(?=## )/)[0]
			const named = [...body.matchAll(/^- (\*\*.+?\*\*(?:, \*\*.+?\*\*)*):/gm)].flatMap((m) => m[1].split(/\*\*, \*\*/).map(key))
			const all = headings(file.replace(/\.md$/, ""))
			const own = all.findIndex((h) => h.key === "when to read the rest")
			for (const name of named) expect(all.filter((h) => h.key.startsWith(name)), `${file} names "${name}"`).toHaveLength(1)
			for (const h of all.slice(own + 1).filter((h) => h.level === 2)) expect(named.some((name) => h.key.startsWith(name)), `${file} does not say when to read "${h.key}"`).toBe(true)
		}
		expect(lists).toBeGreaterThan(8)
		// `guide`, "Section" in the skill is an instruction to print it.
		const skill = readFileSync(join(PKG_ROOT, "skills", "sable", "SKILL.md"), "utf8").replace(/\s+/g, " ")
		const refs = [...skill.matchAll(/`(?:sable docs )?([a-z-]+)`, "([^"]+)"/g)]
		expect(refs.length).toBeGreaterThan(6)
		for (const [, slug, name] of refs) expect(headings(slug).filter((h) => h.key.includes(key(name))), `SKILL.md: ${slug}, "${name}"`).toHaveLength(1)
	})

	it("lists the valid names when a doc is unknown", () => {
		const err = JSON.parse(run(["docs", "agentz", "--json"]).out)
		expect(err.code).toBe("ERR_UNKNOWN_DOC")
		const text = err.suggestions.join("\n")
		expect(text).toContain("sable docs AGENTS")
		expect(text).toContain("Package guides: AGENTS, README, CONTRIBUTING, DESIGN")
		expect(text).toContain("reviewing-a-design")
	})

	it("answers a command's name with its help, and a doc's name with the doc", () => {
		const { data } = JSON.parse(run(["docs", "capture", "--json"]).out)
		expect(data).toMatchObject({ kind: "command", slug: "capture" })
		expect(data.content).toContain("--record")
		expect(JSON.parse(run(["docs", "button", "--json"]).out).data.kind).toBe("components")
	})

	it("rejects an unknown --kind with the real kinds", () => {
		const err = JSON.parse(run(["docs", "--list", "--kind", "nope", "--json"]).out)
		expect(err.code).toBe("ERR_BAD_FLAG")
		expect(err.suggestions.join(" ")).toContain("--kind tasks")
	})
})

describe("sable check", () => {
	it("keeps src/builds in the wiring check while skipping ignored copies at the root", () => {
		const root = project()
		try {
			writeFileSync(join(root, ".gitignore"), "/builds/\n")
			mkdirSync(join(root, "builds"))
			mkdirSync(join(root, "src/builds"))
			writeFileSync(join(root, "builds/index.html"), '<meta name="viewport" content="user-scalable=no">')
			writeFileSync(join(root, "builds/old.js"), "export const viewport = { maximumScale: 1 }")
			writeFileSync(join(root, "builds/old.css"), ".old { padding: env(safe-area-inset-top) }")
			writeFileSync(join(root, "builds/old.jsx"), "const old = <img src={oldPhoto} />")
			writeFileSync(join(root, "index.html"), '<meta name="viewport" content="viewport-fit=cover">')
			const wiring = () => JSON.parse(runIn(root, ["doctor", "--json"]).out).data.checks
			expect(wiring()).not.toContainEqual(expect.objectContaining({ name: "viewport" }))
			for (const mode of ["lint", "grade"]) {
				const result = (path: string) => JSON.parse(runIn(root, [mode, path, "--json"]).out).data
				const count = (path: string) => mode === "lint" ? result(path).violations.length : result(path).counts.contract
				expect(count(".")).toBe(0)
				expect(count("builds/old.jsx")).toBe(1)
			}
			writeFileSync(join(root, "src/builds/Live.tsx"), "export const Live = () => <SafeArea />")
			expect(wiring()).toContainEqual(expect.objectContaining({ name: "viewport", status: "pass" }))
		} finally { rmSync(root, { recursive: true, force: true }) }
	}, 60_000)

	it("passes a wired, clean project and still lists the manual review", () => {
		const root = project()
		try {
			const r = runIn(root, ["check", "--json"])
			const { type, data } = JSON.parse(r.out)
			expect(type).toBe("check")
			expect(data.checks.map((c: { name: string }) => c.name)).toEqual(["doctor", "lint", "grade"])
			const summaries = JSON.stringify(data.checks.map((c: { name: string; summary: string }) => [c.name, c.summary]))
			expect(data.failed, summaries).toEqual([])
			expect(r.code).toBe(0)
			const steps = data.manualReview.map((m: { step: string }) => m.step).join(" ")
			expect(steps).toMatch(/measure.*finish.*judged.*use it.*watch it.*reuse inventory.*learned/i)
			const text = runIn(root, ["check"]).out
			expect(text).toContain("✓ doctor, lint and grade pass")
			expect(text).toMatch(/1\. Measure the rendered design/)
			expect(text).toMatch(/7. Record what you learned/)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("says what a pass covers, what was measured on the page and what no tool judged", () => {
		const root = project()
		try {
			const first = JSON.parse(runIn(root, ["check", "--json"]).out).data
			expect(first.contract).toMatchObject({ status: "pass", score: { value: 100, of: 100, meaning: expect.stringContaining("nothing about how the design looks") } })
			expect(first.rendered).toEqual({ status: "not-measured", pages: [] })
			expect(first.design).toEqual({ status: "not-reviewed", notJudged: ["direction", "hierarchy", "composition", "whether it is good"] })
			// What an earlier reader of the JSON parsed is still there.
			expect(first.checks[2].data.score).toBe(100)
			const text = runIn(root, ["check"]).out
			expect(text).not.toMatch(/score 100/)
			expect(text).toContain("not approval of the design")
			expect(text).toMatch(/Measured on the page: +nothing yet/)
			expect(text).toMatch(/Judged by no tool: +direction, hierarchy, composition, and whether it is good/)

			mkdirSync(join(root, ".sable"), { recursive: true })
			const at = (time: number) => writeFileSync(join(root, ".sable", "inspect-last.json"), JSON.stringify({ runs: [{ url: "http://x/orders", at: new Date(time).toISOString(), widths: [1280, 390], broken: ["clipped-type"], toAnswer: 2 }] }))
			at(Date.now() + 60_000)
			expect(runIn(root, ["check"]).out).toContain("1 page at 390, 1280px; still broken: clipped-type on http://x/orders.")
			at(Date.parse("2020-01-01"))
			expect(JSON.parse(runIn(root, ["check", "--json"]).out).data.rendered.status).toBe("stale")
			expect(runIn(root, ["check"]).out).toContain("The source has changed since, so measure again")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("groups rules that restyle one part, folds standing gaps into a line, and skips dot folders", () => {
		const root = project()
		try {
			writeFileSync(join(root, "src", "app.css"), ".a th { height: 40px }\n.b td { padding: 4px }\n.c thead { font-size: 12px }\n")
			mkdirSync(join(root, ".sable"), { recursive: true })
			const gap = (id: string) => ({ id, need: `need ${id}`, search: "x", found: [], missing: "a part", standIn: ["src/app.css"], version: "99.0.0", recorded: "2026-12-01" })
			writeFileSync(join(root, ".sable", "gaps.json"), JSON.stringify({ gaps: ["one", "two", "three"].map(gap) }))
			mkdirSync(join(root, ".proof"))
			writeFileSync(join(root, ".proof", "old.css"), "/* Generated by sable sources: stale */\n")
			const text = runIn(root, ["check"]).out
			expect(text).toContain("Sable parts restyled from outside — 3 rules, 1 kind.")
			expect(text).toContain("and 2 more like it")
			expect(text).toContain("src/app.css:1,2,3")
			expect(text).not.toContain("[gap:")
			expect(text).not.toContain(".proof")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("matches image sizing to the right class, element and parent in lint and grade", () => {
		const root = project(`export const App = () => <>
			<img className={'layer' + (wide ? ' wide' : '')} src={photo} />
			<div className="frame"><img src={a} /><img src={b} /></div>
			<div className="tile"><picture><img src={c} /></picture></div>
			<div className="slot"><img src={d} /></div>
			<img className="maybe" src={e} />
			<div className="frame"><span><img src={f} /></span></div>
			<img className={wide ? 'layer' : 'small'} src={g} />
			<img className="stretch" src={h} />
			<img className="natural" style={{ height: "auto" }} src={i} />
			<img className="stretch" width="88" height="44" src={j} />
			<img className="natural" width={88} height={44} style={{ height: "auto" }} src={k} />
		</>`)
		try {
			writeFileSync(join(root, "src", "media.css"), `
				.layer { position: absolute }
				.frame > img { position: fixed }
				.tile img, .natural { width: 100%; height: 64px }
				.slot { aspect-ratio: 5 / 7 }
				@media (min-width: 600px) { .maybe { aspect-ratio: 2 } }
				.stretch { width: 100%; height: 100% }
			`)
			for (const target of ["src", "src/App.tsx"]) {
				const { data } = JSON.parse(runIn(root, ["lint", target, "--json"]).out)
				expect(data.violations.map((v: { ruleId: string; line: number }) => [v.ruleId, v.line]))
					.toEqual([6, 7, 8, 9, 10].map(line => ["unreserved-image", line]))
			}
			expect(JSON.parse(runIn(root, ["grade", "src", "--json"]).out).data.counts.contract).toBe(5)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("fails with a non-zero exit and names each failing check", () => {
		const root = project('import { Button } from "@sableui/react"\nexport const App = () => <div className="bg-zinc-900"><Button>Go</Button></div>\n')
		try {
			const r = runIn(root, ["check", "src", "--json"])
			expect(r.code).toBe(1)
			const { data } = JSON.parse(r.out)
			expect(data.failed).toEqual(["doctor", "lint"])
			expect(data.checks[0].details.join(" ")).toContain("IconProvider")
			expect(data.checks[1].details.join(" ")).toContain("bg-zinc-900")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("checks in the scope the app's own sable-lint script declares, and says so", () => {
		// A design tool keeps document colours in its source. Its lint script
		// already skips them; a check that didn't failed on the artwork and taught
		// the agent to "fix" it (Glitch, 2026-10-23).
		const root = project()
		try {
			mkdirSync(join(root, "src", "data"))
			writeFileSync(join(root, "src", "data", "swatches.ts"), 'export const INK = "#1a1b1e"\n')
			const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
			expect(JSON.parse(runIn(root, ["check", "--json"]).out).data.failed).toEqual(["lint"])
			writeFileSync(join(root, "package.json"), JSON.stringify({ ...pkg, scripts: { "lint:design": "sable-lint src --ignore=src/data/**" } }))
			const { data } = JSON.parse(runIn(root, ["check", "--json"]).out)
			expect(data.failed).toEqual([])
			expect(data.checks[1].notes.join(" ")).toContain('--ignore src/data/**, from package.json "lint:design"')
			// An explicit --ignore replaces the script's scope rather than adding to it.
			expect(JSON.parse(runIn(root, ["check", "--ignore", "src/other/**", "--json"]).out).data.failed).toEqual(["lint"])
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("does not ask a Next.js app to dedupe React", () => {
		const root = project()
		try {
			rmSync(join(root, "vite.config.ts"))
			const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
			writeFileSync(join(root, "package.json"), JSON.stringify({ ...pkg, dependencies: { ...pkg.dependencies, next: "^16" } }))
			writeFileSync(join(root, "next.config.mjs"), "export default {}\n")
			const doctor = JSON.parse(runIn(root, ["check", "--json"]).out).data.checks[0].data
			expect(doctor.checks.map((c: { name: string }) => c.name)).not.toContain("dedupe")
			// A Vite app with no dedupe still hears about it.
			rmSync(join(root, "next.config.mjs"))
			writeFileSync(join(root, "package.json"), JSON.stringify(pkg))
			writeFileSync(join(root, "vite.config.ts"), "export default {}\n")
			const vite = JSON.parse(runIn(root, ["check", "--json"]).out).data.checks[0].data
			expect(vite.checks.map((c: { name: string }) => c.name)).toContain("dedupe")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("notes, without failing, arrow keys handled by hand", () => {
		const app = CLEAN_APP.replace(
			/\n?$/,
			'\nexport const List = () => <ul onKeyDown={(e) => { if (e.key === "ArrowDown") e.preventDefault() }}><li>One</li></ul>\n',
		)
		const root = project(app)
		try {
			const { data } = JSON.parse(runIn(root, ["check", "--json"]).out)
			expect(data.failed).toEqual([])
			expect(data.inventory.surfaces).toMatchObject([{ file: "src/App.tsx", kind: "keyboard" }])
			expect(data.inventory.surfaces[0].consider).toContain("CommandMenu")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("lists app-owned surfaces for the reuse inventory without failing on them", () => {
		const app = CLEAN_APP.replace(/\n?$/, '\nexport const Note = () => <div className="rounded-lg border border-border p-4">Saved</div>\n')
		const root = project(app)
		try {
			const r = runIn(root, ["check", "--json"])
			const { data } = JSON.parse(r.out)
			expect(data.failed).toEqual([])
			expect(data.inventory.surfaces).toMatchObject([{ file: "src/App.tsx", tag: "div", kind: "surface" }])
			const text = runIn(root, ["check"]).out
			expect(text).toMatch(/App-owned surfaces, for the reuse inventory — 1\. Notes, not failures: .*keep yours\.\n\s+src\/App\.tsx:\d+ {2}<div> surface \(rounded-lg border border-border p-4\) → Sable has Card/)
			// After the result, before the manual steps that consume it.
			expect(text.indexOf("App-owned surfaces")).toBeGreaterThan(text.indexOf("[sable check] ✓"))
			expect(text.indexOf("App-owned surfaces")).toBeLessThan(text.indexOf("Write the reuse inventory"))
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("lists rebuilt parts and warns about light-only colours, without failing", () => {
		const app = CLEAN_APP.replace(/\n?$/, '\nexport const Crumbs = () => <nav><span className="crumb">Studio</span><span className="crumb">Aesop</span></nav>\n')
		const root = project(app)
		try {
			writeFileSync(join(root, "src", "app.css"), ":root { --background: #fcfcfd; --foreground: #25262b; --muted: #eeeff3 }\n.topbar { height: 48px }\n")
			const { data } = JSON.parse(runIn(root, ["check", "--json"]).out)
			expect(data.failed).toEqual([])
			expect(data.rebuiltParts.items).toMatchObject([{ kind: "rebuilt part", consider: "Breadcrumbs", count: 2 }, { kind: "fixed height" }])
			const text = runIn(root, ["check"]).out
			expect(text).toMatch(/Rebuilt parts — 2\./)
			expect(text).toMatch(/src\/App\.tsx:\d+ {2}<span className="crumb"> ×2 → Breadcrumbs/)
			expect(text).toMatch(/ {6}warn — color modes: 3 color token\(s\) set for light with no dark value/)
			expect(text).toMatch(/note — color modes: nothing imports ThemeSwitcher/)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("reports low adoption and the swaps to offer, without failing, and doctor warns once", () => {
		const root = project()
		try {
			// The hybrid: Sable wired, controls rebuilt by hand around it.
			writeFileSync(join(root, "src", "Modal.tsx"), 'export function Modal({ children }) { return <div className="fixed inset-0">{children}</div> }\n')
			writeFileSync(join(root, "src", "Tabs.tsx"), 'export function Tabs({ items }) { return <div role="tablist">{items}</div> }\n')
			writeFileSync(join(root, "src", "Toggle.tsx"), "export function Toggle() { return <span onClick={() => {}} /> }\n")
			const { data } = JSON.parse(runIn(root, ["check", "--json"]).out)
			expect(data.failed).not.toContain("adoption")
			expect(data.adoption.level).toBe("low")
			expect(data.adoption.swaps.map((s: { name: string }) => s.name).sort()).toEqual(["Modal", "Tabs", "Toggle"])
			expect(data.manualReview[0].step).toBe("Ask about moving onto Sable")
			const text = runIn(root, ["check"]).out
			expect(text).toMatch(/Adoption — low\. 1 of 4 UI files compose Sable/)
			expect(text).toContain("src/Modal.tsx:1  Modal → Sable has Dialog (behavior)")
			// Doctor's warning is not repeated as a check note: grade's block carries it.
			expect(text).not.toContain("note — adoption")
			const doctor = runIn(root, ["doctor"])
			expect(doctor.code).toBe(0)
			expect(doctor.out).toMatch(/! adoption {6}1 of 4 UI files compose Sable/)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("installs the opt-in workflow once, preserves edits, and gates the exact tested head", () => {
		const root = project()
		try {
			writeFileSync(join(root, "pnpm-lock.yaml"), "")
			const file = join(root, ".github", "workflows", "sable-update.yml")
			const setup = (...args: string[]) => runIn(root, ["setup", "--auto-update", "--json", ...args])
			expect(JSON.parse(setup("--dry-run").out).data.dryRun).toBe(true)
			expect(existsSync(file)).toBe(false)
			expect(JSON.parse(setup().out).type).toBe("setup.auto-update")
			const yaml = readFileSync(file, "utf8")
			expect(yaml).not.toContain("@@")
			for (const step of ["cron:", "pnpm install --frozen-lockfile", "pnpm exec sable upgrade --check --json", "upgrade --to", "gh pr create", "ref: ${{ needs.propose.outputs.head }}", "migrate --from", "pnpm exec sable check", "run_script typecheck", "run_script test:ci", "run_script build", "needs.verify.outputs.eligible == 'true'", "--match-head-commit"])
				expect(yaml).toContain(step)
			expect(JSON.parse(setup().out).data.status).toBe("Already installed")
			writeFileSync(file, "# customized")
			expect(setup().code).toBe(1)
			expect(readFileSync(file, "utf8")).toBe("# customized")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})

	it("requires a lockfile, rejects local installs, and pins upgrades to stable versions", () => {
		const root = project()
		try {
			expect(runIn(root, ["setup", "--auto-update"]).code).toBe(1)
			expect(runIn(root, ["upgrade", "--to", "latest", "--dry-run"]).code).toBe(1)
			writeFileSync(join(root, "pnpm-lock.yaml"), "")
			expect(runIn(root, ["upgrade", "--to", "0.39.0", "--dry-run"]).out).toContain("pnpm add @sableui/react@0.39.0")
			writeFileSync(join(root, "package.json"), JSON.stringify({ dependencies: { "@sableui/react": "workspace:*" } }))
			expect(runIn(root, ["setup", "--auto-update"]).code).toBe(1)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})

	it("upgrade plans the package update, then hands over to init, and leaves a local copy alone", () => {
		const root = project()
		try {
			writeFileSync(join(root, "pnpm-lock.yaml"), "")
			const planned = runIn(root, ["upgrade", "--dry-run"])
			expect(planned.out).toContain("would run: pnpm add @sableui/react@latest")
			expect(planned.out).toContain("sable init —")
			expect(planned.out).toContain("dry run: nothing written or installed")
			writeFileSync(join(root, "package.json"), JSON.stringify({ dependencies: { "@sableui/react": "file:vendor/sable.tgz", react: "^19", "react-dom": "^19", tailwindcss: "^4" } }))
			const local = runIn(root, ["upgrade", "--dry-run"])
			expect(local.out).toContain("comes from file:vendor/sable.tgz")
			expect(local.out).not.toContain("would run:")
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("reports a missing path as a failed check rather than crashing", () => {
		const root = project()
		try {
			const r = runIn(root, ["check", "app", "--json"])
			expect(r.code).toBe(1)
			expect(JSON.parse(r.out).data.failed).toEqual(["lint", "grade"])
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)

	it("in Stop-hook mode, blocks with exit 2 and the failures on stderr, once", () => {
		const root = project('export const App = () => <div className="bg-zinc-900" />\n')
		try {
			const first = runIn(root, ["check", "--stop-hook"], JSON.stringify({ hook_event_name: "Stop", stop_hook_active: false }))
			expect(first.code).toBe(2)
			expect(first.err).toContain("bg-zinc-900")
			// Already continuing because of this hook: report, but let the agent stop.
			const again = runIn(root, ["check", "--stop-hook"], JSON.stringify({ hook_event_name: "Stop", stop_hook_active: true }))
			expect(again.code).toBe(0)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
		const clean = project()
		try {
			expect(runIn(clean, ["check", "--stop-hook"], "{}").code).toBe(0)
		} finally {
			rmSync(clean, { recursive: true, force: true })
		}
	}, 60_000)

	it("in Stop-hook mode, finds the project from CLAUDE_PROJECT_DIR and --root, not the shell's directory", () => {
		// The hook command carries no `cd` (PowerShell 5.1 has no `&&`), so it can
		// start anywhere; check must still judge the right project.
		const repo = mkdtempSync(join(tmpdir(), "sable-cli-repo-"))
		const app = project('export const App = () => <div className="bg-zinc-900" />\n')
		const elsewhere = mkdtempSync(join(tmpdir(), "sable-cli-elsewhere-"))
		try {
			const env = { ...process.env, CLAUDE_PROJECT_DIR: repo }
			const rootArg = relative(repo, app)
			const r = spawnSync(process.execPath, [BIN, "check", "--stop-hook", "--root", rootArg], { cwd: elsewhere, env, encoding: "utf8", input: "{}" })
			expect(r.status).toBe(2)
			expect(r.stderr).toContain("bg-zinc-900")
			const direct = spawnSync(process.execPath, [BIN, "check", "--stop-hook"], { cwd: elsewhere, env: { ...process.env, CLAUDE_PROJECT_DIR: app }, encoding: "utf8", input: "{}" })
			expect(direct.status).toBe(2)
		} finally {
			for (const dir of [repo, app, elsewhere]) rmSync(dir, { recursive: true, force: true })
		}
	}, 60_000)

	it("is in the manifest and --help", () => {
		expect(json(["manifest"]).data.commands.map((c: { name: string }) => c.name)).toContain("check")
		expect(run(["check", "--help"]).out).toContain("--stop-hook")
	})
})

describe("sable setup", () => {
	it("prints the Claude Code Stop hook without writing settings, and writes it with --hook", () => {
		const root = project()
		try {
			const printed = JSON.parse(runIn(root, ["setup", "--agent", "--target", "claude", "--json"]).out).data
			expect(printed.stopHook.installed).toBe(false)
			expect(printed.stopHook.settings.hooks.Stop[0].hooks[0].command).toContain("sable check --stop-hook")
			expect(existsSync(join(root, ".claude", "settings.json"))).toBe(false)
			expect(runIn(root, ["setup", "--agent", "--target", "claude", "--update", "--hook"]).code).toBe(0)
			const settings = JSON.parse(readFileSync(join(root, ".claude", "settings.json"), "utf8"))
			expect(settings.hooks.Stop[0].hooks[0].command).toContain("sable check --stop-hook")
			expect(runIn(root, ["setup", "--agent", "--target", "codex", "--hook"]).code).toBe(1)
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	}, 60_000)
})

describe("sable token", () => {
	it("finds a group by its singular, plural and everyday names", () => {
		for (const [asked, group] of [["radius", "radii"], ["Corners", "radii"], ["spacing", "layout"], ["colors", "semantic"], ["type", "typography"], ["easings", "motion"], ["typography-overrides", "typographyOverrides"]]) {
			const { type, data } = json(["token", asked])
			expect(type, asked).toBe("token.group")
			expect(data.group, asked).toBe(group)
		}
	})

	it("answers for one token, by its name or the utility that reads it", () => {
		const highlight = registry.tokens.semantic.find((t: { name: string }) => t.name === "highlight")
		for (const asked of ["highlight", "bg-highlight", "var(--highlight)"]) expect(json(["token", asked])).toEqual({ type: "token.detail", data: { group: "semantic", ...highlight } })
		expect(json(["token", "rounded-lg"]).data).toMatchObject({ group: "radii", name: "lg" })
		expect(json(["token", "motion-duration-fast"]).data).toMatchObject({ group: "motion", name: "motion-duration-fast" })
		expect(run(["token", "highlight"]).out).toContain("group: semantic")
	})

	it("answers a shared first part with its whole family", () => {
		for (const asked of ["chart", "charts", "chart-*"]) {
			const { type, data } = json(["token", asked])
			expect(type, asked).toBe("token.family")
			expect(data.tokens.map((t: { name: string }) => t.name), asked).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `chart-${n}`))
			expect(data.tokens[0]).toMatchObject({ group: "derived", intent: expect.any(String) })
		}
		// A token's own name still answers for that token alone.
		expect(json(["token", "card"]).type).toBe("token.detail")
	})

	it("finds the button's corner by its name, its family and beside the radius scale", () => {
		expect(json(["token", "button-radius"]).data).toMatchObject({ group: "density", name: "button-radius" })
		expect(json(["token", "button"]).data.tokens.map((t: { name: string }) => t.name)).toEqual(["button-radius"])
		expect(json(["token", "radius"]).data.related[0].name).toBe("button-radius")
	})

	it("lists the groups for an unknown name, nearest tokens first", () => {
		const miss = json(["token", "highlihgt"])
		expect(miss.code).toBe("ERR_UNKNOWN_TOKEN_GROUP")
		for (const group of Object.keys(registry.tokens)) expect(miss.message).toContain(group)
		expect(miss.suggestions[0]).toBe("sable token highlight")
	})
})
