import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { describe, expect, it, vi } from "vitest"

// Cases start the real command, which is slow when every suite runs at once.
vi.setConfig({ testTimeout: 60_000 })

const cli = resolve(import.meta.dirname, "../../bin/sable.mjs")
const template = () => JSON.parse(execFileSync(process.execPath, [cli, "preset", "--template", "--json"], { encoding: "utf8" })).data

describe("preset CLI", () => {
	it("lists every shipped theme with its character, fonts, modes and how to apply it", () => {
		const registry = JSON.parse(readFileSync(resolve(import.meta.dirname, "../../registry.json"), "utf8"))
		const { type, data } = JSON.parse(execFileSync(process.execPath, [cli, "preset", "--list", "--json"], { encoding: "utf8" }))
		expect(type).toBe("preset.list")
		expect(data.themes.map((theme: { id: string }) => theme.id)).toEqual(registry.themes.available.map((theme: { id: string }) => theme.id))
		for (const theme of data.themes) {
			expect(theme.character?.length, theme.id).toBeGreaterThan(20)
			expect(theme.fonts.sans, theme.id).toBeTruthy()
			expect(theme.modes.length, theme.id).toBeGreaterThan(0)
			expect(theme.apply.length, theme.id).toBeGreaterThan(0)
		}
		const text = execFileSync(process.execPath, [cli, "preset", "--list"], { encoding: "utf8" })
		for (const theme of data.themes) expect(text).toContain(theme.character)
	})
	it("validates its complete template and compiles scoped CSS from a project file", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		try {
			const preset = template()
			preset.id = "my-shop"
			const file = join(root, "my-shop.json")
			writeFileSync(file, JSON.stringify(preset))
			const checked = JSON.parse(execFileSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" }))
			expect(checked.data).toMatchObject({ valid: true, id: "my-shop", revision: 1 })
			const css = execFileSync(process.execPath, [cli, "preset", "--css", file], { cwd: root, encoding: "utf8" })
			expect(css).toContain('[data-sable-theme="my-shop"]')
			expect(css).toContain("--primary:")
			expect(css).not.toMatch(/var\(--(?:zinc|white|torch-red)/)
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it("names the path when the file is not there", () => {
		for (const flag of ["--check", "--css"]) {
			const r = spawnSync(process.execPath, [cli, "preset", flag, "presets/none.json"], { encoding: "utf8" })
			expect(r.status).toBe(1)
			expect(JSON.parse(r.stderr)).toMatchObject({ code: "ERR_PRESET_INVALID", message: "No preset file at presets/none.json." })
		}
	})
	it("takes a change of typeface in one place, and says which token is stale when a file has two", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		const file = join(root, "p.json")
		const run = (...args: string[]) => spawnSync(process.execPath, [cli, "preset", ...args], { cwd: root, encoding: "utf8" })
		try {
			const preset = template()
			for (const group of ["shared", "light", "dark"]) expect(Object.keys(preset.tokens[group]).filter((name) => name.startsWith("font-"))).toEqual([])
			preset.fonts = { ...preset.fonts, sans: '"Barlow", sans-serif' }
			writeFileSync(file, JSON.stringify(preset))
			expect(run("--check", file).status).toBe(0)
			expect(run("--css", file).stdout).toContain('--font-sans: "Barlow", sans-serif')
			// A file made from the older template still carries the tokens.
			preset.tokens.light["font-sans"] = '"Figtree", sans-serif'
			writeFileSync(file, JSON.stringify(preset))
			const stale = run("--check", file)
			expect(stale.status).toBe(1)
			const error = JSON.parse(stale.stderr)
			expect(error.message).toContain('tokens.light["font-sans"] is Figtree, and fonts.sans is Barlow')
			expect(error.suggestions[0]).toBe('Delete tokens.light["font-sans"]')
			expect(error.data.fontTokens).toEqual([{ path: "tokens.light.font-sans", set: '"Barlow", sans-serif' }])
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it("warns, without failing, when the preset was authored with a newer Sable than is installed", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		try {
			writeFileSync(join(root, "pnpm-lock.yaml"), "")
			const preset = template()
			const installed = preset.sableVersion
			const [major, minor] = installed.split(".").map(Number)
			const file = join(root, "newer.json")
			writeFileSync(file, JSON.stringify({ ...preset, sableVersion: `${major}.${minor + 1}.0` }))
			const checked = spawnSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })
			expect(checked.status).toBe(0)
			const { data } = JSON.parse(checked.stdout)
			expect(data.valid).toBe(true)
			expect(data.warnings).toEqual([
				expect.objectContaining({ code: "WARN_PRESET_NEWER_SABLE", authoredWith: `${major}.${minor + 1}.0`, installed, suggestion: "pnpm add @sableui/react@latest" }),
			])
			const text = execFileSync(process.execPath, [cli, "preset", "--check", file], { cwd: root, encoding: "utf8" })
			expect(text).toContain(`authored with @sableui/react ${major}.${minor + 1}.0, newer than the installed ${installed}`)
			// Authored with this version or an older one: no warning.
			writeFileSync(file, JSON.stringify(preset))
			expect(JSON.parse(execFileSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })).data.warnings).toEqual([])
			writeFileSync(file, JSON.stringify({ ...preset, sableVersion: "0.1.0" }))
			expect(JSON.parse(execFileSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })).data.warnings).toEqual([])
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it("starts a template's highlight from its own primary, and says when Sable's purple is left behind", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		try {
			const preset = template()
			for (const mode of ["light", "dark"]) {
				expect(preset.tokens[mode].highlight).toBe("var(--primary)")
				expect(preset.tokens[mode]["highlight-foreground"]).toBe("var(--primary-foreground)")
			}
			const file = join(root, "shop.json")
			const warnings = (tokens: typeof preset.tokens) => {
				writeFileSync(file, JSON.stringify({ ...preset, tokens }))
				return JSON.parse(execFileSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })).data.warnings
			}
			const purple = { highlight: "oklch(43% 0.23 309)", "highlight-foreground": "oklch(98% 0 0)" }
			const green = { primary: "oklch(35% 0.09 150)", "primary-foreground": "oklch(98% 0 0)" }
			const { light, dark, shared } = preset.tokens
			// Following primary, or Sable's own pair together: nothing to say.
			expect(warnings({ shared, dark, light: { ...light, ...green } })).toEqual([])
			expect(warnings({ shared, dark, light: { ...light, ...purple } })).toEqual([])
			expect(warnings({ shared, dark, light: { ...light, ...green, ...purple } })).toEqual([expect.objectContaining({ code: "WARN_PRESET_DEFAULT_HIGHLIGHT", modes: ["light"] })])
			expect(execFileSync(process.execPath, [cli, "preset", "--check", file], { cwd: root, encoding: "utf8" })).toContain("highlight is still Sable's purple in light mode")
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it("starts a template's first two tones from its own colours, not Sable's purple and violet", () => {
		const { tokens } = template()
		for (const mode of ["light", "dark"]) {
			expect(tokens[mode]).toMatchObject({
				"tone-1": "var(--primary)", "tone-1-foreground": "var(--primary-foreground)", "theme-tone-1-mark": "var(--primary)",
				"tone-2": "var(--muted-foreground)", "tone-2-foreground": "var(--background)",
			})
			// Left out, so styles.css derives it from tone-2.
			expect(tokens[mode]).not.toHaveProperty("theme-tone-2-mark")
		}
	})
	it("stops on a brand mark too faint to draw a control with, naming the token and value that fix it", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		try {
			const preset = template()
			Object.assign(preset.tokens.dark, { primary: "oklch(46% 0.077 208)", "primary-foreground": "oklch(98% 0.008 208)" })
			const file = join(root, "keel.json")
			const check = () => {
				writeFileSync(file, JSON.stringify(preset))
				return spawnSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })
			}
			expect(check().status).toBe(0)
			preset.tokens.dark["theme-primary-mark"] = "var(--primary)"
			const failed = check()
			expect(failed.status).toBe(1)
			const error = JSON.parse(failed.stderr)
			expect(error.code).toBe("ERR_PRESET_PRIMARY_MARK")
			expect(error.message).toContain('set tokens.dark["theme-primary-mark"]')
			preset.tokens.dark["theme-primary-mark"] = error.data.findings[0].suggestion
			expect(check().status).toBe(0)
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it("stops on brand text too faint to read, naming the token and value that fix it", () => {
		const root = mkdtempSync(join(tmpdir(), "sable-preset-cli-"))
		try {
			const preset = template()
			Object.assign(preset.tokens.dark, { primary: "oklch(46% 0.077 208)", "primary-foreground": "oklch(98% 0.008 208)" })
			const file = join(root, "keel.json")
			const check = () => {
				writeFileSync(file, JSON.stringify(preset))
				return spawnSync(process.execPath, [cli, "preset", "--check", file, "--json"], { cwd: root, encoding: "utf8" })
			}
			expect(check().status).toBe(0)
			preset.tokens.dark["theme-primary-text"] = "var(--primary)"
			const failed = check()
			expect(failed.status).toBe(1)
			const error = JSON.parse(failed.stderr)
			expect(error.code).toBe("ERR_PRESET_PRIMARY_TEXT")
			expect(error.message).toContain('set tokens.dark["theme-primary-text"]')
			preset.tokens.dark["theme-primary-text"] = error.data.findings[0].suggestion
			expect(check().status).toBe(0)
		} finally { rmSync(root, { recursive: true, force: true }) }
	})
	it.each([["--template", "--unknown"], ["--check"], ["--template", "--css", "x.json"]])("reports invalid flags and missing input: %j", (...args) => {
		const result = spawnSync(process.execPath, [cli, "preset", ...args, "--json"], { encoding: "utf8" })
		expect(result.status).toBe(1)
		expect(JSON.parse(result.stderr)).toMatchObject({ type: "error", code: "ERR_PRESET_INVALID" })
	})
})
