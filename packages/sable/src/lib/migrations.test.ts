import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
// @ts-expect-error Plain JS tool, contributor-only.
import { surfaceBreaks, surfaceOf } from "../../scripts/api-surface.mjs"
// @ts-expect-error Plain JS tool shipped with the CLI.
import { MIGRATIONS, planMigrations, runMigrations, stepCovers, uncovered } from "../../scripts/migrations.mjs"

// Cases start the real command, which is slow when every suite runs at once.
vi.setConfig({ testTimeout: 60_000 })

const PKG_ROOT = resolve(__dirname, "..", "..")
const BIN = join(PKG_ROOT, "bin", "sable.mjs")

type Item = { path: string; line: number; what?: string }
type Options = { from?: string; path?: string; also?: { path: string; text: string }[]; written?: boolean }
function plan(text: string, { path = "App.tsx", also = [], ...options }: Options = {}) {
	const result = planMigrations([{ path, text }, ...also], options)
	return { ...result, text: (result.files as { path: string; text: string }[]).find((f) => f.path === path)?.text ?? text, findings: result.findings as Item[] }
}
const IMPORT = 'import { Badge, Card } from "@sableui/react"\n'

describe("sable migrate: what it rewrites", () => {
	it("renames a prop value where it is the result, and leaves a comparison alone", () => {
		expect(plan(`${IMPORT}<Badge tone="edition" />`).text).toContain('<Badge tone="1" />')
		expect(plan(`${IMPORT}<Badge onClick={() => a > b} tone={'standard'} />`).text).toContain("tone={'3'}")
		expect(plan(`${IMPORT}<Badge tone={kind === "edition" ? "collectible" : "info"} />`).text).toContain('kind === "edition" ? "2" : "info"')
		expect(plan('import { GradientArt } from "@sableui/react"\n<GradientArt tones={["edition", "standard"]} />').text).toContain('["1", "3"]')
	})

	it("touches only elements that come from Sable, under whatever name", () => {
		const own = 'import { Badge } from "./badge"\n<Badge tone="edition" />'
		expect(plan(own).text).toBe(own)
		expect(plan('import { Badge as Tag } from "@sableui/react"\n<Tag tone="edition" />').text).toContain('<Tag tone="1" />')
		expect(plan('import * as S from "@sableui/react"\n<S.DotsMenu><S.Badge tone="edition" /></S.DotsMenu>').text).toContain('<S.OverflowMenu><S.Badge tone="1" /></S.OverflowMenu>')
		// The outer element's prop holds another element.
		expect(plan(`${IMPORT}<Card action={<Badge tone="edition" />} title="edition" />`).text).toContain('action={<Badge tone="1" />} title="edition"')
	})

	it("leaves comments alone, and is not thrown by an apostrophe in text", () => {
		const text = `${IMPORT}// <Badge tone="edition" />\n<p>Don't</p>\n<Badge tone="edition" />`
		expect(plan(text).text).toBe(text.replace(/edition" \/>$/, '1" />'))
	})

	it("renames a component throughout, or keeps the app's name when it is used as a value", () => {
		expect(plan('import { DotsMenu } from "@sableui/react"\n<DotsMenu>x</DotsMenu>').text).toBe('import { OverflowMenu } from "@sableui/react"\n<OverflowMenu>x</OverflowMenu>')
		const value = 'import { DotsMenu } from "@sableui/react"\nconst parts = { DotsMenu }\n<DotsMenu />'
		expect(plan(value).text).toBe(value.replace("{ DotsMenu }", "{ OverflowMenu as DotsMenu }"))
		expect(plan('export { DotsMenu } from "@sableui/react"').text).toBe('export { OverflowMenu as DotsMenu } from "@sableui/react"')
		expect(plan('import { DotsMenu } from "@sableui/react"\nconst OverflowMenu = 1\n<DotsMenu />').text).toContain("{ OverflowMenu as DotsMenu }")
	})

	it("renames a prop", () => {
		expect(plan('import { NotificationSettingsBlock } from "@sableui/react/blocks"\n<NotificationSettingsBlock onChange={save} />').text).toContain("onSettingChange={save}")
	})

	it("moves an import, whole or in part, keeping quotes, semicolons and line endings", () => {
		expect(plan("import { reiconIconSet } from '@sableui/react';").text).toBe("import { reiconIconSet } from '@sableui/react/icons/reicon';")
		expect(plan('import { Button, reiconIconSet } from "@sableui/react"\r\nx').text).toBe('import { Button } from "@sableui/react"\r\nimport { reiconIconSet } from "@sableui/react/icons/reicon"\r\nx')
		const done = 'import { reiconIconSet } from "@sableui/react/icons/reicon"'
		expect(plan(done).text).toBe(done)
	})

	it("renames tokens and the utilities made from them, not names that only start the same", () => {
		const css = (text: string, from?: string) => plan(text, { path: "app.css", from }).text
		expect(css(".a { color: var(--tone-edition-foreground); background: var(--tone-editions) }")).toBe(".a { color: var(--tone-1-foreground); background: var(--tone-editions) }")
		expect(plan('<i className="hover:bg-tone-edition/50 border-t-tone-standard text-tone-edition-700" />').text).toBe('<i className="hover:bg-tone-1/50 border-t-tone-3 text-tone-1-700" />')
		// The app declares it: its own token, unless the app is known to come from before the rename.
		const declared = ":root { --tone-edition: red }"
		expect(css(declared)).toBe(declared)
		expect(css(declared, "0.9.0")).toBe(":root { --tone-1: red }")
		expect(css(declared, "0.10.0")).toBe(declared)
		// Beside Sable's core tokens it is a Sable theme, and the old name sets nothing.
		expect(css(".x { --primary: blue; --tone-edition: red }")).toBe(".x { --primary: blue; --tone-1: red }")
		const both = ".x { --primary: blue; --tone-1: green; --tone-edition: red }"
		expect(css(both, "0.9.0")).toBe(both)
	})

	it("renames a theme id where one is written, unless the app has a theme of that name", () => {
		const text = '<html data-sable-theme="base">\nsetThemeId("base")\nimport "@sableui/react/theme/base.css"\nconst size = "base"'
		expect(plan(text).text).toBe('<html data-sable-theme="sable">\nsetThemeId("sable")\nimport "@sableui/react/theme/sable.css"\nconst size = "base"')
		expect(plan(text, { also: [{ path: "own.css", text: '[data-sable-theme="base"] { --primary: red }' }] }).text).toBe(text)
	})
})

describe("sable migrate: what it lists", () => {
	const at = (r: { findings: Item[] }) => r.findings.map((f) => `${f.line} ${f.what}`)

	it("names what is gone with no replacement to write", () => {
		expect(at(plan('import {\n\tDescription,\n} from "@sableui/react"'))).toEqual(["2 Description is removed."])
		expect(at(plan('import { FeedbackFormBlock } from "@sableui/react/blocks"\n<FeedbackFormBlock onDone={f} />'))).toEqual(["2 FeedbackFormBlock has no onDone prop."])
		expect(at(plan('<html data-sable-theme="atelier">'))).toEqual(["1 The atelier theme is removed."])
	})

	it("lists what reads the same before and after only when told the old version", () => {
		const text = 'import { Scroller } from "@sableui/react"\n<Scroller />\n<Scroller smoothWheel />\n<Scroller {...props} />'
		expect(at(plan(text))).toEqual([])
		expect(at(plan(text, { from: "0.24.0" }))).toEqual(["2 Scroller's smoothWheel default changed."])
		expect(at(plan(text, { from: "0.25.0" }))).toEqual([])
	})

	it("lists old values it would have to guess at, but not a comparison", () => {
		const text = `${IMPORT}const row = { tone: "edition" }\n<Badge tone={tones["edition"]} />\n<Badge tone={k === "edition" ? "1" : "2"} />`
		expect(at(plan(text))).toEqual([])
		expect(plan(text, { from: "0.9.0" }).findings.map((f: Item) => f.line).sort()).toEqual([2, 3])
	})

	it("gives lines in the file as written, or as it is in a dry run", () => {
		const text = 'import { Button, reiconIconSet, Scroller } from "@sableui/react"\n<Scroller />'
		expect(plan(text, { from: "0.6.0" }).findings[0].line).toBe(3)
		expect(plan(text, { from: "0.6.0", written: false }).findings[0].line).toBe(2)
	})
})

describe("the migration list and the release gate", () => {
	it("has every version once, in order, with steps the gate can read", () => {
		const versions = MIGRATIONS.map((m: { version: string }) => m.version)
		expect(new Set(versions).size).toBe(versions.length)
		expect(versions).toEqual([...versions].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })))
		for (const m of MIGRATIONS) for (const step of m.steps) expect(stepCovers(step).length, `${m.version} ${step.op}`).toBeGreaterThan(0)
	})

	it("offers only replacements this version has", () => {
		const now = JSON.parse(readFileSync(join(PKG_ROOT, "api-surface.json"), "utf8"))
		const ids = Object.keys(now)
		for (const { steps } of MIGRATIONS)
			for (const s of steps) {
				if (s.op === "rename-export") expect(ids.some((id) => id.startsWith("export:") && id.endsWith(`#${s.to}`)), s.to).toBe(true)
				if (s.op === "move-export") for (const n of s.names) expect(ids).toContain(`export:${s.to.replace("@sableui/react", ".")}#${n}`)
				if (s.op === "rename-prop") for (const c of s.components) expect(ids).toContain(`prop:${c}.${s.to}`)
				if (s.op === "rename-token") for (const t of Object.values(s.map)) expect(ids).toContain(`token:${t}`)
				if (s.op === "rename-theme") expect(ids).toContain(`theme:${s.to}`)
			}
	})

	it("finds removals, changed defaults and changed callbacks, and says each once", () => {
		const before = { "component:A": true, "prop:A.x": true, "value:A.x=1": true, "prop:B.y": true, "value:B.y=1": true, "value:B.z=1": true, "default:B.z": "1", "signature:B.onGo": "(a) => void", "export:.#A": true }
		const ids = (next: object) => surfaceBreaks(before, next).map((b: { id: string }) => b.id)
		expect(ids(before)).toEqual([])
		expect(ids({ "default:B.z": "2", "signature:B.onGo": "(a) => void or (b) => void" })).toEqual(["default:B.z", "export:.#A", "prop:B.y", "value:B.z=1"])
		expect(ids({ ...before, "signature:B.onGo": "(b) => void" })).toEqual(["signature:B.onGo"])
	})

	it("fails a removal nothing covers", () => {
		const breaks = [{ id: "prop:Button.size" }, { id: "value:Badge.tone=old" }]
		expect(uncovered(breaks, [])).toEqual(breaks)
		expect(uncovered(breaks, [{ steps: [{ op: "rename-prop", components: ["Button"], from: "size", to: "scale" }, { op: "rename-value", props: ["tone"], map: { old: "new" } }] }])).toEqual([])
		// A prefix is not a match.
		expect(uncovered([{ id: "prop:Button.sizes" }], [{ steps: [{ op: "remove-prop", components: ["Button"], prop: "size" }] }])).toHaveLength(1)
	})

	it("reads the names out of a registry", () => {
		const s = surfaceOf({ components: [{ name: "Badge", props: [{ name: "tone", type: '"a" | "b"', default: '"a"' }, { name: "x", type: '"a" | string' }] }], tokens: { semantic: [{ name: "card" }] } })
		expect(Object.keys(s).sort()).toEqual(["component:Badge", "default:Badge.tone", "prop:Badge.tone", "prop:Badge.x", "token:card", "value:Badge.tone=a", "value:Badge.tone=b"])
	})
})

describe("sable migrate on an app", () => {
	let root: string
	const write = (file: string, text: string) => {
		mkdirSync(dirname(join(root, file)), { recursive: true })
		writeFileSync(join(root, file), text)
	}
	const read = (file: string) => readFileSync(join(root, file), "utf8")
	const sable = (...args: string[]) => spawnSync(process.execPath, [BIN, ...args], { cwd: root, encoding: "utf8", env: { ...process.env, SABLE_NO_UPDATE_CHECK: "1" } })
	const OLD = `${IMPORT}export const App = () => <Badge tone="edition">New</Badge>\n`

	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "sable-migrate-"))
		write("package.json", JSON.stringify({ dependencies: { "@sableui/react": "file:x", react: "^19", "react-dom": "^19", tailwindcss: "^4" } }))
		write("src/App.tsx", OLD)
	})
	afterEach(() => rmSync(root, { recursive: true, force: true }))

	it("writes only the app's own source, and running it twice changes nothing more", () => {
		for (const f of ["node_modules/x/a.tsx", "dist/a.tsx", ".next/a.tsx", "packages/other/a.tsx"]) write(f, OLD)
		write("packages/other/package.json", "{}")
		expect(runMigrations(root).files).toEqual(["src/App.tsx"])
		expect(read("src/App.tsx")).toContain('tone="1"')
		expect(read("packages/other/a.tsx")).toBe(OLD)
		expect(runMigrations(root).changes).toEqual([])
	})

	it("leaves reference folders and git-ignored files alone, unless one is named", () => {
		const skipped = ["design/brand/old.tsx", "docs/a.tsx", "output/a.tsx", "archive/a.tsx", "research/a.tsx", "public/a.tsx", "shots/a.tsx", "tmp/deep/a.tsx", "src/gen/a.tsx", "src/x.local.tsx"]
		for (const f of skipped) write(f, OLD)
		write(".gitignore", "# scratch\nshots/\n/tmp/**\n*.local.tsx\n!src/keep.local.tsx\n")
		write("src/.gitignore", "/gen\n")
		// The same names inside the source are features and routes.
		const kept = ["src/App.tsx", "src/design/a.tsx", "src/docs/a.tsx", "src/keep.local.tsx"]
		for (const f of kept) write(f, OLD)
		const preview = runMigrations(root, { dryRun: true })
		expect(preview.files.sort()).toEqual(kept)
		expect(runMigrations(root, { paths: ["design"], dryRun: true }).files).toEqual(["design/brand/old.tsx"])
		expect(runMigrations(root, { paths: ["src/docs", "src/App.tsx"], dryRun: true }).files.sort()).toEqual(["src/App.tsx", "src/docs/a.tsx"])
		expect(runMigrations(root).files.sort()).toEqual(preview.files)
		for (const f of skipped) expect(read(f), f).toBe(OLD)
	})

	it("lists each file it would change, and refuses a path outside the project", () => {
		write("design/a.tsx", OLD)
		const preview = sable("migrate", "src", "--dry-run")
		expect(preview.stdout).toContain("would change 1 place(s) in 1 file(s):\n  src/App.tsx\n")
		expect(preview.stdout).not.toContain("design/")
		const outside = sable("migrate", "..", "--dry-run")
		expect(outside.status).toBe(1)
		expect(outside.stderr).toContain("Not a path in this project")
	}, 60_000)

	it("previews with --dry-run, then writes, and reports as data", () => {
		const preview = sable("migrate", "--from", "0.9.0", "--dry-run")
		expect(preview.status, preview.stderr).toBe(0)
		expect(preview.stdout).toMatch(/0\.10\.0 +src\/App\.tsx:2 +"edition" → "1"/)
		expect(read("src/App.tsx")).toBe(OLD)
		const { type, data } = JSON.parse(sable("migrate", "--json").stdout)
		expect([type, data.changes.length, data.files]).toEqual(["migrate", 1, ["src/App.tsx"]])
		expect(read("src/App.tsx")).toContain('tone="1"')
		expect(sable("migrate", "--from", "latest").status).toBe(1)
	}, 60_000)

	it("doctor fails on an old name, and --fix repairs it", () => {
		const check = (args: string[]) => JSON.parse(sable("doctor", ...args, "--json").stdout).data
		expect(check([]).checks.find((c: { name: string }) => c.name === "migrations")).toMatchObject({ status: "fail", detail: expect.stringContaining("src/App.tsx:2") })
		const fixed = check(["--fix", "--no-install"])
		expect(fixed.fixes.find((f: { check: string }) => f.check === "migrations")).toMatchObject({ status: "applied" })
		expect(fixed.checks.some((c: { name: string }) => c.name === "migrations")).toBe(false)
	}, 60_000)

	it("doctor only warns when the old name is in a stylesheet, which may not be loaded", () => {
		write("src/App.tsx", "export {}\n")
		write("src/theme.css", '@import "@sableui/react/styles.css";\n.x { --primary: blue; --tone-edition: red }\n')
		const { checks } = JSON.parse(sable("doctor", "--json").stdout).data
		expect(checks.find((c: { name: string }) => c.name === "migrations")).toMatchObject({ status: "warn" })
	}, 60_000)

	it("upgrade fixes the app before init, keeps --json one document, and can be told not to", () => {
		sable("upgrade", "--no-install", "--no-migrate", "--dry-run")
		expect(read("src/App.tsx")).toBe(OLD)
		expect(sable("upgrade", "--no-install", "--dry-run").stdout).toContain("would change 1 place(s)")
		const run = sable("upgrade", "--no-install", "--no-instructions", "--json")
		expect(JSON.parse(run.stdout).type).toBe("init")
		expect(run.stderr).toContain("changed 1 place(s)")
		expect(read("src/App.tsx")).toContain('tone="1"')
	}, 60_000)
})
