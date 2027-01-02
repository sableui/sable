import {
	SEMANTIC_TOKENS, MOTION_TOKENS, RADIUS_TOKENS, TYPE_SCALE_TOKENS,
	TYPE_REFINEMENT_TOKENS, TYPE_OVERLINE_TOKENS, DENSITY_TOKENS, RHYTHM_TOKENS,
	LAYERING_TOKENS, WORKSPACE_SURFACE_TOKENS, DERIVED_EDGE_TOKENS, FIELD_TOKENS, FLOATING_HOOKS, ROUND_INSET_HOOKS, APP_SHELL_TOKENS, MARK_TOKENS, BRAND_TEXT_TOKENS, TYPE_UI_TOKENS, ART_TOKENS, PALETTE_TOKENS,
	type ThemeManifest,
} from "../themes/_contract"
import { CONTRAST_FLOOR, contrastRatio, HAIRLINE_VISIBILITY_FLOOR, LABEL_CONTRAST_RULE, LABELLED_FILLS, checkLabelledFills, checkPrimaryMark, checkPrimaryText, parseColor, type LabelFinding, type PrimaryMarkFinding, type PrimaryTextFinding } from "../themes/contrast"

/** Label-on-fill contrast: build a preset's filled colours with these, not a lightness cut. */
export {
	BRAND_FILLS, LABEL_CONTRAST_RULE, LABELLED_FILLS, STATUS_FILLS, checkLabelledFills, fitFillToInk, inkFor, inkPolarity, labelContrast, MARK_FLOOR, markFor,
	type LabelFinding, type OklchColor, type PrimaryMarkFinding, type PrimaryTextFinding,
} from "../themes/contrast"

/**
 * Page widths: the inset and the role caps. A product sets their values, keeping
 * the role names; bundled themes already do. Opt-in, so a template or snapshot
 * leaves them out rather than copying defaults over widths an app set itself.
 */
export const PAGE_WIDTH_TOKENS = [
	"page-inset", "region-form", "region-feed", "region-content", "region-wide", "region-full",
] as const

/** The public theme vocabulary. Presets never need component overrides. */
export const PRESET_TOKEN_NAMES: readonly string[] = [...new Set([
	...SEMANTIC_TOKENS,
	...WORKSPACE_SURFACE_TOKENS.map(name => `theme-${name}`),
	...DERIVED_EDGE_TOKENS.map(name => `theme-${name}`),
	// The field's fill, outline and hover: optional — a preset without them keeps outlined fields.
	...FIELD_TOKENS.map(name => `theme-${name}`),
	// The material of controls over pictures: optional — a preset without them keeps the solid one.
	...FLOATING_HOOKS,
	// How far text stands from a round end: optional.
	...ROUND_INSET_HOOKS,
	// The inset frame's ground: optional — a preset without it keeps the derived step off the rail.
	...APP_SHELL_TOKENS.map(name => `theme-${name}`),
	// Graphic-strength status colours: optional — a preset without them derives them from its fills.
	...MARK_TOKENS.map(name => `theme-${name}`),
	// The brand as text: optional — a preset without it derives it from `primary`.
	...BRAND_TEXT_TOKENS.map(name => `theme-${name}`),
	// The control shape: optional — a preset without it keeps the theme's. The hook
	// rather than `button-radius` alone, which a density scope sets for itself.
	"theme-button-radius", "theme-corner-smoothing",
	// Art direction: optional hooks — a preset without them paints the default art.
	...ART_TOKENS.map(name => `theme-${name}`),
	...PALETTE_TOKENS.map(name => `theme-${name}`),
	...WORKSPACE_SURFACE_TOKENS, ...DERIVED_EDGE_TOKENS, ...FIELD_TOKENS, ...APP_SHELL_TOKENS, ...MARK_TOKENS, ...BRAND_TEXT_TOKENS,
	...RADIUS_TOKENS, ...MOTION_TOKENS, ...TYPE_SCALE_TOKENS,
	...TYPE_REFINEMENT_TOKENS, ...TYPE_OVERLINE_TOKENS, ...DENSITY_TOKENS, ...RHYTHM_TOKENS,
	...LAYERING_TOKENS, ...TYPE_UI_TOKENS,
	"font-sans", "font-mono", "font-display", "spacing",
	...PAGE_WIDTH_TOKENS,
	"theme-shadow-sm", "theme-shadow", "theme-shadow-md", "theme-shadow-lg", "theme-shadow-xl", "theme-shadow-color",
	// Chart series colours: optional — a preset without them inherits the Sable theme's validated set.
	"chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8",
])]

export interface SablePreset {
	schemaVersion: 1
	id: string
	label: string
	revision: number
	sableVersion: string
	defaultMode: "light" | "dark"
	fonts: { sans: string; mono: string; display?: string }
	/** Apply alongside tokens: composition, imagery, interaction and motion guidance. */
	direction: string
	references?: { source: string; observation: string; method: "measured" | "estimated" | "derived" | "user-edited" }[]
	tokens: { shared: Record<string, string>; light: Record<string, string>; dark: Record<string, string> }
	/**
	 * The app's own tokens (`app-<material>-<part>`, without the `--`): materials
	 * Sable does not ship, such as a brushed metal, one value per mode. They
	 * compile into the theme's CSS beside Sable's tokens, so switching preset or
	 * mode swaps them too. `shared` holds what is the same in both.
	 */
	appTokens?: { shared?: Record<string, string>; light: Record<string, string>; dark: Record<string, string> }
	/**
	 * Sable's opinions the preset declines, on the record. A check reports an
	 * accepted finding with its reason instead of failing on it.
	 */
	exceptions?: PresetException[]
}

/** A deliberate departure from a Sable check — e.g. a brand that requires dark ink on its primary. */
export interface PresetException {
	rule: typeof LABEL_CONTRAST_RULE
	mode: "light" | "dark"
	/** The fill token, e.g. `primary`. */
	token: (typeof LABELLED_FILLS)[number]
	reason: string
}

const tokenNames = new Set(PRESET_TOKEN_NAMES)
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0
/** Variables styles.css derives from a preset's own tokens. A value may read one; a preset does not set it. */
const DERIVED_REFERENCES = new Set(["shadow-tint"])

const safeCss = (value: string) => value.length <= 2048 && !/[;{}<>\\@]|\/\*|\*\/|!important|url\s*\(|expression\s*\(|REPLACE/i.test(value)

/** The app's own namespace. No Sable token starts with it, and none will. */
const APP_TOKEN_NAME = /^app-[a-z0-9]+(?:-[a-z0-9]+)*$/
/** A texture may be an image written into the value. Quoted, and nothing that could close the string or fetch. */
const EMBEDDED_IMAGE = /url\(\s*(?:"data:image\/[^"\\<>{}@]*"|'data:image\/[^'\\<>{}@]*')\s*\)/g
const safeAppCss = (value: string) => value.length <= 16384 && safeCss(value.replace(EMBEDDED_IMAGE, "none"))

/** Problems with a preset's own tokens. Every one needs a value in both modes, or a mode switch leaves the other's behind. */
function appTokenIssues(app: unknown, sable: Record<string, unknown>): string[] {
	if (!record(app)) return ["appTokens must be an object with light and dark, and optionally shared."]
	const issues: string[] = []
	const groups = { shared: app.shared === undefined ? {} : app.shared, light: app.light, dark: app.dark }
	for (const [group, values] of Object.entries(groups)) {
		if (!record(values)) { issues.push(`appTokens.${group} must be an object.`); continue }
		for (const [name, value] of Object.entries(values)) {
			if (!APP_TOKEN_NAME.test(name)) issues.push(`Invalid app token in ${group}: ${name}. Use app-<material>-<part>, without the -- prefix.`)
			if (!text(value) || !safeAppCss(value)) issues.push(`Unsafe or empty CSS value for appTokens.${group}.${name}.`)
		}
	}
	const { shared, light, dark } = groups
	if (!record(shared) || !record(light) || !record(dark)) return issues
	for (const [mode, own, other] of [["dark", dark, light], ["light", light, dark]] as const)
		for (const name of Object.keys(other)) if (!(name in own) && !(name in shared)) issues.push(`App token ${name} has no ${mode} value. Set it in both modes, or once in shared.`)
	for (const mode of ["light", "dark"] as const) {
		const values = { ...shared, ...groups[mode] as Record<string, unknown> }
		for (const [name, value] of Object.entries(values)) {
			if (typeof value !== "string") continue
			for (const [, ref] of value.matchAll(/var\(\s*--([\w-]+)/g))
				if (!tokenNames.has(ref) && !DERIVED_REFERENCES.has(ref) && !(ref in values) && !(ref in sable)) issues.push(`appTokens ${mode}.${name} depends on an unknown variable: --${ref}. Refer to a Sable token or another app token in this preset. A value that differs per item (a cover's color) is not read from here: give ${name} a plain default, and set --${name} itself on the item's element.`)
		}
	}
	return issues
}

/** Structural/contract validation; visual contrast and brief fit still need review. */
/**
 * The status text tokens arrived in 0.6.0. Before them, `text-destructive`,
 * `border-destructive` and the rest read the fill, so a preset saved on 0.5
 * that lacks one takes its fill: it paints exactly as it did, instead of
 * failing every check and vanishing from a browser's saved presets.
 */
const STATUS_TEXT_FROM_FILL = {
	"destructive-text": "destructive",
	"success-text": "success",
	"tone-warning-text": "tone-warning",
	"tone-info-text": "tone-info",
} as const

/**
 * The extra tones were named for one product (edition, collectible, standard)
 * until 0.10, when they became numbered. A preset saved before then is read
 * under the new names, its own `var(--tone-…)` references included.
 */
const TONE_RENAMES: [RegExp, string][] = [
	[/\btone-edition\b/g, "tone-1"],
	[/\btone-collectible\b/g, "tone-2"],
	[/\btone-standard\b/g, "tone-3"],
]
const renameTones = (name: string) => TONE_RENAMES.reduce((out, [from, to]) => out.replace(from, to), name)

/**
 * A copy of `input` under the current token names, with any missing status
 * text token filled from its fill, per mode.
 */
function upgradePreset(input: unknown): unknown {
	if (!record(input) || !record(input.tokens)) return input
	const tokens: Record<string, unknown> = { ...input.tokens }
	for (const group of ["shared", "light", "dark"] as const) {
		const values = tokens[group]
		if (!record(values)) continue
		tokens[group] = Object.fromEntries(Object.entries(values).map(([name, value]) => [renameTones(name), typeof value === "string" ? renameTones(value) : value]))
	}
	const shared = record(tokens.shared) ? tokens.shared : {}
	const upgraded: Record<string, unknown> = { ...tokens }
	for (const mode of ["light", "dark"] as const) {
		const values = tokens[mode]
		if (!record(values)) continue
		const next: Record<string, unknown> = { ...values }
		for (const [name, fill] of Object.entries(STATUS_TEXT_FROM_FILL)) {
			const value = values[fill] ?? shared[fill]
			if (!text(values[name]) && !text(shared[name]) && text(value)) next[name] = value
		}
		upgraded[mode] = next
	}
	return { ...input, tokens: upgraded }
}

export function validatePreset(raw: unknown): string[] {
	const input = upgradePreset(raw)
	if (!record(input)) return ["Preset must be a JSON object."]
	const issues: string[] = []
	if (input.schemaVersion !== 1) issues.push("Unsupported preset schemaVersion; expected 1.")
	if (typeof input.id !== "string" || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(input.id) || input.id.length > 64) issues.push("id must be a lowercase slug of at most 64 characters.")
	if (!text(input.label) || input.label.length > 120) issues.push("label must contain 1–120 characters.")
	if (!Number.isSafeInteger(input.revision) || Number(input.revision) < 1) issues.push("revision must be a positive integer.")
	if (typeof input.sableVersion !== "string" || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(input.sableVersion)) issues.push("sableVersion must record the package version used to author the preset.")
	if (!["light", "dark"].includes(String(input.defaultMode))) issues.push("defaultMode must be light or dark.")
	if (!text(input.direction) || input.direction.length > 16000) issues.push("direction must contain design guidance, at most 16000 characters.")
	if (!record(input.fonts) || !text(input.fonts.sans) || !text(input.fonts.mono)) issues.push("fonts must declare sans and mono stacks; the app loads their files.")
	else for (const [role, stack] of Object.entries(input.fonts)) {
		if (!["sans", "mono", "display"].includes(role) || !text(stack) || !safeCss(stack)) issues.push(`Invalid font stack: ${role}.`)
	}
	if (input.references !== undefined) {
		if (!Array.isArray(input.references) || input.references.length > 50) issues.push("references must be an array of at most 50 observations.")
		else input.references.forEach((item, index) => {
			if (!record(item) || !text(item.source) || !text(item.observation) || !["measured", "estimated", "derived", "user-edited"].includes(String(item.method))) issues.push(`Invalid reference observation ${index + 1}.`)
		})
	}
	if (input.exceptions !== undefined) {
		if (!Array.isArray(input.exceptions) || input.exceptions.length > 50) issues.push("exceptions must be an array of at most 50 entries.")
		else input.exceptions.forEach((item, index) => {
			if (!record(item) || item.rule !== LABEL_CONTRAST_RULE || !["light", "dark"].includes(String(item.mode)) || !(LABELLED_FILLS as readonly unknown[]).includes(item.token) || !text(item.reason) || item.reason.length > 500)
				issues.push(`Invalid exception ${index + 1}: needs rule "${LABEL_CONTRAST_RULE}", mode light|dark, token (${LABELLED_FILLS.join(", ")}) and a reason.`)
		})
	}
	if (input.appTokens !== undefined) issues.push(...appTokenIssues(input.appTokens, record(input.tokens) && record(input.tokens.shared) ? input.tokens.shared : {}))
	if (!record(input.tokens)) return [...issues, "tokens must contain shared, light, and dark objects."]
	const groups = input.tokens
	for (const group of ["shared", "light", "dark"] as const) {
		const values = groups[group]
		if (!record(values)) { issues.push(`tokens.${group} must be an object.`); continue }
		for (const [name, value] of Object.entries(values)) {
			if (!tokenNames.has(name)) issues.push(`Unknown Sable token in ${group}: ${name}. Use names without the -- prefix.`)
			if (!text(value) || !safeCss(value)) issues.push(`Unsafe or empty CSS value for ${group}.${name}.`)
			else if (name === "theme-corner-smoothing" && (!/^(?:\d*\.)?\d+$/.test(value.trim()) || Number(value) > 1))
				issues.push(`${group}.${name} must be a number between 0 and 1.`)
		}
	}
	for (const mode of ["light", "dark"] as const) {
		if (!record(groups[mode])) continue
		for (const name of SEMANTIC_TOKENS) {
			if (!text(groups[mode][name])) issues.push(`Missing ${mode} semantic token: ${name}.`)
		}
		const values = { ...(record(groups.shared) ? groups.shared : {}), ...groups[mode] }
		for (const [name, value] of Object.entries(values)) {
			if (typeof value !== "string") continue
			for (const match of value.matchAll(/var\(\s*--([\w-]+)/g)) {
				if (!tokenNames.has(match[1]) && !DERIVED_REFERENCES.has(match[1])) issues.push(`${mode}.${name} depends on an unportable variable: --${match[1]}. Resolve palette values before saving.`)
			}
		}
	}
	if (record(input.fonts)) {
		for (const [role, stack] of Object.entries(input.fonts)) for (const group of ["shared", "light", "dark"]) {
			const values = groups[group]
			if (record(values) && values[`font-${role}`] !== undefined && values[`font-${role}`] !== stack) issues.push(`font-${role} differs from the declared font stack.`)
		}
	}
	return issues
}

export function parsePreset(raw: unknown): SablePreset {
	const issues = validatePreset(raw)
	if (issues.length) throw new Error(issues.join("\n"))
	return upgradePreset(raw) as SablePreset
}

export function presetManifest(input: SablePreset): ThemeManifest {
	const preset = parsePreset(input)
	return { id: preset.id, label: preset.label, modes: ["light", "dark"], defaultMode: preset.defaultMode, fonts: preset.fonts }
}

/** Scoped CSS can coexist with built-in presets. Never changes :root globally. */
export function presetCss(input: SablePreset): string {
	const preset = parsePreset(input)
	const selector = `[data-sable-theme="${preset.id}"]`
	const declarations = (values: Record<string, string>) => Object.entries(values).sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => {
		// Snapshot durations are nominal times. Retain the live accessibility
		// policy instead of freezing a resolved time into every motion recipe.
		const scaled = name.startsWith("motion-duration-") && !/var\(\s*--motion-(?:scale|duration-)/.test(value)
		return `\t--${name}: ${scaled ? `calc((${value}) * var(--motion-scale, 1))` : value};`
	}).join("\n")
	// The app's own tokens sit in the same three rules, so they switch with the theme and the mode.
	const app = { shared: {}, light: {}, dark: {}, ...preset.appTokens }
	const light = { ...preset.tokens.light, ...app.light }
	const shared = { ...preset.tokens.shared, ...app.shared, "font-sans": preset.fonts.sans, "font-mono": preset.fonts.mono, "font-display": preset.fonts.display ?? preset.fonts.sans }
	return `${selector} {\n${declarations({ ...shared, ...light })}\n}\n\n${selector}.dark, ${selector} .dark, .dark ${selector}:not(.light) {\n${declarations({ ...preset.tokens.dark, ...app.dark })}\n}\n\n${selector}.light, ${selector} .light {\n${declarations(light)}\n}\n`
}

/**
 * A fill that sits on a surface: if the two nearly match, the control disappears.
 * The floor is the one a hairline has to clear, and every bundled theme clears it.
 */
const CONTROL_FILLS: [fill: string, surface: string][] = [
	["secondary", "card"],
	["secondary", "background"],
	["muted", "card"],
	["accent", "card"],
]
/**
 * How far a floating panel has to sit from a card in dark mode, where its step
 * is what separates them. Not checked in light mode: every bundled theme sets
 * `popover` equal to `card` there and leaves the shadow to lift the panel.
 */
const POPOVER_FLOOR = 1.05

export interface SurfaceFinding {
	mode: "light" | "dark"
	fill: string
	surface: string
	ratio: number
	floor: number
}

/**
 * An app material's `-ink` on its `-ground` (`app-metal-ink`, `app-metal-ground`):
 * the lowest contrast over the opaque colours the ground is made of. Translucent
 * stops and textures show only on the page, where `sable inspect` measures them.
 */
function materialContrast(mode: "light" | "dark", all: Record<string, string>): SurfaceFinding[] {
	const resolve = (value: string, depth = 0): string =>
		depth > 10 ? value : value.replace(/var\(\s*--([\w-]+)\s*\)/g, (reference, name: string) => (all[name] ? resolve(all[name], depth + 1) : reference))
	return Object.keys(all).flatMap((fill): SurfaceFinding[] => {
		const surface = /^app-.+-ink$/.test(fill) ? fill.replace(/-ink$/, "-ground") : ""
		const ink = parseColor(resolve(all[fill]))
		if (!all[surface] || !ink) return []
		const opaque = (resolve(all[surface]).match(/#[0-9a-fA-F]{6}\b|\boklch\([^()/]*\)/g) ?? []).flatMap((colour) => {
			const parsed = parseColor(colour)
			return parsed ? [contrastRatio(ink, parsed)] : []
		})
		const ratio = Math.min(...opaque)
		return ratio < CONTRAST_FLOOR ? [{ mode, fill, surface, ratio, floor: CONTRAST_FLOOR }] : []
	})
}

/**
 * Fills that nearly vanish on the surface beneath them. A warning rather than a
 * failure: the numbers cannot tell a mistake from a quiet design, but a chip or
 * a secondary button that disappears on a card shows only on the rendered page.
 */
export function presetSurfaceContrast(input: SablePreset): SurfaceFinding[] {
	const preset = parsePreset(input)
	const findings: SurfaceFinding[] = []
	for (const mode of ["light", "dark"] as const) {
		const all: Record<string, string> = { ...preset.tokens.shared, ...preset.tokens[mode] }
		const resolve = (value: string | undefined, depth = 0): string | undefined =>
			value === undefined || depth > 10 ? value : (/^var\(\s*--([\w-]+)\s*\)$/.exec(value)?.[1] ? resolve(all[value.replace(/^var\(\s*--|\s*\)$/g, "")], depth + 1) : value)
		const measure = (fill: string, surface: string, floor: number) => {
			const a = parseColor(resolve(all[fill]) ?? "")
			const b = parseColor(resolve(all[surface]) ?? "")
			if (!a || !b) return
			const ratio = contrastRatio(a, b)
			if (ratio < floor) findings.push({ mode, fill, surface, ratio, floor })
		}
		for (const [fill, surface] of CONTROL_FILLS) measure(fill, surface, HAIRLINE_VISIBILITY_FLOOR)
		if (mode === "dark") measure("popover", "card", POPOVER_FLOOR)
		findings.push(...materialContrast(mode, { ...all, ...preset.appTokens?.shared, ...preset.appTokens?.[mode] }))
	}
	return findings
}

/** A preset's tokens for one mode, each value followed through `var()` to another of its tokens. */
function resolvedTokens(preset: SablePreset, mode: "light" | "dark"): Record<string, string> {
	const all: Record<string, string> = { ...preset.tokens.shared, ...preset.tokens[mode] }
	const resolve = (value: string, depth = 0): string =>
		depth > 10 ? value : value.replace(/^var\(\s*--([\w-]+)\s*\)$/, (m, name: string) => (all[name] ? resolve(all[name], depth + 1) : m))
	return Object.fromEntries(Object.entries(all).map(([name, value]) => [name, resolve(value)]))
}

/**
 * The brand colour as a mark, at 3:1 on background, card and muted in both
 * modes: what the preset sets, or what Sable derives from `primary` when it
 * sets nothing. Each failing mode comes back with the nearest value that passes.
 */
export function presetPrimaryMark(input: SablePreset): { findings: PrimaryMarkFinding[]; unmeasured: string[] } {
	const preset = parsePreset(input)
	return checkPrimaryMark({ light: resolvedTokens(preset, "light"), dark: resolvedTokens(preset, "dark") })
}

/** The brand colour as text (`text-primary`), measured the same way at 4.5:1. */
export function presetPrimaryText(input: SablePreset): { findings: PrimaryTextFinding[]; unmeasured: string[] } {
	const preset = parsePreset(input)
	return checkPrimaryText({ light: resolvedTokens(preset, "light"), dark: resolvedTokens(preset, "dark") })
}

/**
 * Labels on the preset's brand and status fills (contrast.ts, "Labels on fills"): each
 * failing pair with the nearest pair that reads. Findings the preset accepts in
 * `exceptions` come back under `accepted` with their reason — reported, not
 * failed, because the choice is the preset author's to make.
 */
export function presetLabelContrast(input: SablePreset): {
	open: LabelFinding[]
	accepted: (LabelFinding & { reason: string })[]
	measured: number
	unmeasured: string[]
} {
	const preset = parsePreset(input)
	const { findings, measured, unmeasured } = checkLabelledFills({ light: resolvedTokens(preset, "light"), dark: resolvedTokens(preset, "dark") })
	const reasonFor = (f: LabelFinding) =>
		preset.exceptions?.find((e) => e.rule === LABEL_CONTRAST_RULE && e.mode === f.mode && e.token === f.fill)?.reason
	return {
		open: findings.filter((f) => !reasonFor(f)),
		accepted: findings.flatMap((f) => {
			const reason = reasonFor(f)
			return reason ? [{ ...f, reason }] : []
		}),
		measured,
		unmeasured,
	}
}
