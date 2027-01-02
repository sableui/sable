import { describe, expect, it } from "vitest"
import { SEMANTIC_TOKENS } from "../themes/_contract"
import { LABELLED_FILLS, parsePreset, presetCss, presetLabelContrast, presetManifest, presetPrimaryMark, presetPrimaryText, presetSurfaceContrast, validatePreset, type SablePreset } from "./index"

const fixture = (): SablePreset => ({
	schemaVersion: 1, id: "clay", label: "Clay", revision: 1, sableVersion: "0.64.0",
	defaultMode: "dark", fonts: { sans: '"Figtree", sans-serif', mono: '"DM Mono", monospace' },
	direction: "Use clear product photography and a compact purchase flow.",
	tokens: {
		shared: { "theme-radius-md": "12px", "control-md": "40px" },
		light: Object.fromEntries(SEMANTIC_TOKENS.map(name => [name, "oklch(98% 0 0)"])),
		dark: Object.fromEntries(SEMANTIC_TOKENS.map(name => [name, "oklch(20% 0 0)"])),
	},
})

describe("surface contrast", () => {
	const withValues = (values: Record<string, string>) => {
		const preset = fixture()
		for (const mode of ["light", "dark"] as const) Object.assign(preset.tokens[mode], values)
		return preset
	}

	it("flags a control fill that vanishes on the surface beneath it", () => {
		const findings = presetSurfaceContrast(withValues({ secondary: "#1e232d", card: "#1a1f28", background: "#0d1017", muted: "#2e3440", accent: "#2e3440", popover: "#2e3440" }))
		const found = findings.find((f) => f.fill === "secondary" && f.surface === "card")
		expect(found?.ratio).toBeLessThan(1.1)
	})

	it("flags a popover that matches the card in dark mode, where its step is all that separates them", () => {
		const same = { card: "#1a1f28", popover: "#1a1f28" }
		const findings = presetSurfaceContrast(withValues(same)).filter((f) => f.fill === "popover")
		expect(findings.map((f) => f.mode)).toEqual(["dark"])
	})

	it("passes values it can tell apart, and skips what it cannot read", () => {
		const distinct = { secondary: "#e5e5e5", muted: "#e5e5e5", accent: "#e5e5e5", card: "#ffffff", background: "#ffffff", popover: "#2e3440" }
		expect(presetSurfaceContrast(withValues(distinct))).toEqual([])
		expect(presetSurfaceContrast(withValues({ ...distinct, secondary: "color-mix(in oklab, red, blue)" }))).toEqual([])
	})
})

describe("portable Sable presets", () => {
	it("accepts optional corner smoothing from round to fully smoothed", () => {
		const preset = fixture()
		for (const value of ["0", "0.35", "1"]) {
			preset.tokens.shared["theme-corner-smoothing"] = value
			expect(presetCss(parsePreset(preset))).toContain(`--theme-corner-smoothing: ${value};`)
		}
		for (const value of ["-1", "2", "50%", "sharp"]) {
			preset.tokens.shared["theme-corner-smoothing"] = value
			expect(validatePreset(preset).join(" ")).toContain("theme-corner-smoothing")
		}
	})

	it("keeps nominal durations connected to the live motion policy without scaling references twice", () => {
		const preset = fixture()
		preset.tokens.shared["motion-duration-enter"] = "240ms"
		preset.tokens.shared["motion-duration-fast"] = "calc(120ms * var(--motion-scale))"
		preset.tokens.shared["motion-duration-exit"] = "var(--motion-duration-fast)"
		const css = presetCss(preset)
		expect(css).toContain("--motion-duration-enter: calc((240ms) * var(--motion-scale, 1));")
		expect(css).toContain("--motion-duration-fast: calc(120ms * var(--motion-scale));")
		expect(css).toContain("--motion-duration-exit: var(--motion-duration-fast);")
	})
	it("carries a base type size, which rebuilds the scale and the rhythm in the preset's scope", () => {
		const preset = fixture()
		preset.tokens.shared["type-base"] = "14"
		const css = presetCss(parsePreset(JSON.parse(JSON.stringify(preset))))
		expect(css).toContain("--type-base: 14;")
		expect(css).toContain('[data-sable-theme="clay"]')
	})
	it("round-trips JSON and produces scoped CSS and a provider manifest", () => {
		const preset = parsePreset(JSON.parse(JSON.stringify(fixture())))
		expect(presetManifest(preset)).toMatchObject({ id: "clay", modes: ["light", "dark"], defaultMode: "dark" })
		const css = presetCss(preset)
		expect(css).toContain('[data-sable-theme="clay"]')
		expect(css).toContain('.dark [data-sable-theme="clay"]:not(.light)')
		expect(css).toContain('--background: oklch(20% 0 0);')
		expect(css).toContain('--control-md: 40px;')
		expect(css).not.toContain(":root")
	})
	it("carries a product's page widths: the inset and the role caps, under their names", () => {
		const preset = fixture()
		preset.tokens.shared["page-inset"] = "clamp(16px, 3vw, 40px)"
		preset.tokens.shared["region-wide"] = "1440px"
		expect(validatePreset(preset)).toEqual([])
		const css = presetCss(preset)
		expect(css).toContain("--page-inset: clamp(16px, 3vw, 40px);")
		expect(css).toContain("--region-wide: 1440px;")
		// The legacy cap stays out: a preset sets the roles agents are told to pick.
		preset.tokens.shared["region-ultrawide"] = "1800px"
		expect(validatePreset(preset)).toEqual([expect.stringContaining("Unknown Sable token in shared: region-ultrawide")])
	})
	it("keeps a 0.5 preset working: a missing status text token takes its fill, as text did then", () => {
		const preset = fixture()
		preset.tokens.dark.destructive = "oklch(58% 0.2 25)"
		for (const name of ["destructive-text", "success-text", "tone-warning-text", "tone-info-text"]) {
			delete preset.tokens.light[name]
			delete preset.tokens.dark[name]
		}
		expect(validatePreset(preset)).toEqual([])
		const parsed = parsePreset(preset)
		expect(parsed.tokens.dark["destructive-text"]).toBe("oklch(58% 0.2 25)")
		expect(presetCss(preset)).toContain("--destructive-text: oklch(58% 0.2 25);")
		// The input is not rewritten in place.
		expect(preset.tokens.dark["destructive-text"]).toBeUndefined()
	})
	it("reads a preset saved before 0.10 under the numbered tone names", () => {
		const preset = fixture()
		for (const mode of ["light", "dark"] as const) {
			for (const [from, to] of [["tone-edition", "tone-1"], ["tone-collectible", "tone-2"], ["tone-standard", "tone-3"]]) {
				for (const suffix of ["", "-foreground"]) {
					preset.tokens[mode][`${from}${suffix}`] = preset.tokens[mode][`${to}${suffix}`]
					delete preset.tokens[mode][`${to}${suffix}`]
				}
			}
		}
		preset.tokens.dark.highlight = "var(--tone-edition)"
		expect(validatePreset(preset)).toEqual([])
		const parsed = parsePreset(preset)
		expect(parsed.tokens.dark["tone-1"]).toBe("oklch(20% 0 0)")
		expect(parsed.tokens.dark["tone-edition"]).toBeUndefined()
		expect(presetCss(preset)).toContain("--highlight: var(--tone-1);")
	})
	it("requires both complete semantic modes and refuses unknown library tokens", () => {
		const preset = fixture()
		delete preset.tokens.dark.foreground
		preset.tokens.shared["invented-token"] = "12px"
		expect(validatePreset(preset)).toEqual(expect.arrayContaining([
			"Missing dark semantic token: foreground.",
			expect.stringContaining("Unknown Sable token"),
		]))
		expect(() => presetCss(preset)).toThrow("Unknown Sable token")
	})
	it.each(['red; } body { display: none', 'url(https://example.com/x)', '</style><script>', '\\75rl(x)', 'red !important'])("rejects unsafe token values: %s", value => {
		const preset = fixture()
		preset.tokens.light.primary = value
		expect(() => parsePreset(preset)).toThrow("Unsafe")
	})
	it("rejects unresolved internal palette variables and inconsistent fonts", () => {
		const preset = fixture()
		preset.tokens.light.primary = "var(--private-palette-500)"
		preset.tokens.shared["font-sans"] = "serif"
		expect(validatePreset(preset)).toEqual(expect.arrayContaining([expect.stringContaining("unportable variable"), expect.stringContaining("differs from the declared font")]))
	})
	it("rejects unsupported schema versions and malformed reference evidence", () => {
		expect(validatePreset({ ...fixture(), schemaVersion: 2, references: [{ source: "a screenshot", observation: "animation lasts 100ms", method: "proved" }] })).toEqual(expect.arrayContaining([expect.stringContaining("schemaVersion"), expect.stringContaining("reference observation")]))
	})
})

describe("labels on preset brand and status fills", () => {
	const withPrimary = (dark: [string, string]) => {
		const preset = fixture()
		// Every measured fill reads; then dark primary takes the pair under test.
		for (const mode of ["light", "dark"] as const) for (const fill of LABELLED_FILLS) {
			preset.tokens[mode][fill] = "oklch(55% 0.2 30)"
			preset.tokens[mode][`${fill}-foreground`] = "oklch(98.5% 0.01 30)"
		}
		Object.assign(preset.tokens.dark, { primary: dark[0], "primary-foreground": dark[1] })
		return preset
	}

	it("reports a muddy dark pair with the fix that keeps the brand's white label", () => {
		const { open, accepted } = presetLabelContrast(withPrimary(["oklch(70% 0.18 30)", "oklch(20% 0.03 30)"]))
		expect(accepted).toEqual([])
		expect(open).toHaveLength(1)
		expect(open[0]).toMatchObject({ mode: "dark", fill: "primary" })
		expect(open[0].suggestion.ink).toMatch(/^oklch\(98\.5%/)
		expect(open[0].suggestion.fill).toMatch(/^oklch\(5\d\.\d% /)
	})

	it("accepts a pair the preset declines on the record, and reports it with the reason", () => {
		const preset = withPrimary(["oklch(70% 0.18 30)", "oklch(20% 0.03 30)"])
		preset.exceptions = [{ rule: "label-contrast", mode: "dark", token: "primary", reason: "Brand book: dark ink on the bright fill." }]
		const { open, accepted } = presetLabelContrast(parsePreset(JSON.parse(JSON.stringify(preset))))
		expect(open).toEqual([])
		expect(accepted).toMatchObject([{ mode: "dark", fill: "primary", reason: "Brand book: dark ink on the bright fill." }])
	})

	it("requires a reason and a known token for an exception", () => {
		const preset = fixture()
		preset.exceptions = [{ rule: "label-contrast", mode: "dark", token: "primary", reason: " " }]
		expect(validatePreset(preset).join()).toMatch(/Invalid exception 1/)
		preset.exceptions = [{ rule: "label-contrast", mode: "dark", token: "card" as "primary", reason: "x" }]
		expect(validatePreset(preset).join()).toMatch(/Invalid exception 1/)
	})

	it("follows a var() to another public token before measuring", () => {
		const preset = withPrimary(["oklch(55% 0.2 30)", "oklch(98.5% 0.01 30)"])
		preset.tokens.dark["primary-foreground"] = "var(--background)"
		preset.tokens.dark.background = "oklch(99% 0 0)"
		expect(presetLabelContrast(preset).open).toEqual([])
	})
})

describe("the brand as a mark", () => {
	it("measures what the preset sets, following var(), or what Sable derives", () => {
		const preset = fixture()
		// Near-black surfaces under a near-black primary: the derivation lifts it.
		preset.tokens.light.primary = "oklch(20% 0 0)"
		expect(presetPrimaryMark(preset)).toEqual({ findings: [], unmeasured: [] })
		preset.tokens.dark["theme-primary-mark"] = "var(--primary)"
		expect(presetPrimaryMark(preset).findings).toMatchObject([{ mode: "dark", source: "theme-primary-mark" }])
		preset.tokens.dark["theme-primary-mark"] = presetPrimaryMark(preset).findings[0].suggestion
		expect(presetPrimaryMark(parsePreset(preset)).findings).toEqual([])
		expect(presetCss(preset)).toContain("--theme-primary-mark:")
	})
})

describe("the brand as text", () => {
	it("measures what the preset sets, or what Sable derives, and offers a value that passes", () => {
		const preset = fixture()
		preset.tokens.light.primary = "oklch(20% 0 0)"
		expect(presetPrimaryText(preset)).toEqual({ findings: [], unmeasured: [] })
		preset.tokens.dark["theme-primary-text"] = "var(--primary)"
		expect(presetPrimaryText(preset).findings).toMatchObject([{ mode: "dark", source: "theme-primary-text" }])
		preset.tokens.dark["theme-primary-text"] = presetPrimaryText(preset).findings[0].suggestion
		expect(presetPrimaryText(parsePreset(preset)).findings).toEqual([])
		expect(presetCss(preset)).toContain("--theme-primary-text:")
	})
})

describe("app tokens", () => {
	const withApp = (appTokens: unknown) => ({ ...fixture(), appTokens }) as SablePreset
	const texture = `url("data:image/svg+xml,%3Csvg xmlns='x'%3E;%3C/svg%3E")`
	it("compile beside Sable's, per mode, and survive a round trip", () => {
		const preset = parsePreset(JSON.parse(JSON.stringify(withApp({ shared: { "app-metal-texture": texture }, light: { "app-metal-ink": "oklch(20% 0 0)" }, dark: { "app-metal-ink": "var(--foreground)" } }))))
		const [base, dark, light] = presetCss(preset).split(/^\}$/m)
		expect(base).toContain(`--app-metal-texture: ${texture};`)
		expect(base).toContain("--app-metal-ink: oklch(20% 0 0);")
		expect(dark).toContain("--app-metal-ink: var(--foreground);")
		expect(light).toContain("--app-metal-ink: oklch(20% 0 0);")
	})
	it("need both modes, the app prefix, known references and safe values", () => {
		const issues = (app: unknown) => validatePreset(withApp(app)).join("\n")
		expect(issues({ light: { "app-x": "red" }, dark: { "app-x": "blue" } })).toBe("")
		expect(issues({ light: { "app-x": "red" }, dark: {} })).toContain("has no dark value")
		expect(issues({ light: { "metal-x": "red" }, dark: { "metal-x": "red" } })).toContain("Invalid app token")
		expect(issues({ shared: { "app-x": "var(--nope)" }, light: {}, dark: {} })).toContain("unknown variable: --nope")
		for (const value of ["red; } body { color: red", 'url("https://example.com/a.png")', "url(data:image/png,x)"]) expect(issues({ shared: { "app-x": value }, light: {}, dark: {} }), value).toContain("Unsafe")
		expect(issues([])).not.toBe("")
	})
	it("warn when a material's ink is hard to read on its ground", () => {
		const material = (ink: string) => presetSurfaceContrast(withApp({ shared: { "app-metal-ground": "linear-gradient(#eeeeee, #888888)", "app-metal-ink": ink }, light: {}, dark: {} })).filter((f) => f.fill.startsWith("app-"))
		expect(material("#777777")).toHaveLength(2)
		expect(material("#777777")[0]).toMatchObject({ fill: "app-metal-ink", surface: "app-metal-ground", floor: 4.5 })
		expect(material("#000000")).toEqual([])
	})
})
