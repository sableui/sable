import { readFileSync } from "node:fs"
import { parse, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { LABEL_CONTRAST_RULE, parsePreset, presetCss, presetLabelContrast, presetPrimaryMark, presetPrimaryText, presetSurfaceContrast } from "../dist/presets/index.js"
import { parseFlags } from "./design-preferences.mjs"
import { packageManager } from "./agent-setup.mjs"

const packageRoot = fileURLToPath(new URL("../", import.meta.url))
const args = process.argv.slice(2)
const json = args.includes("--json")
function emit(type, data, output) { process.stdout.write(json ? JSON.stringify({ type, data }) + "\n" : output + "\n") }

/** -1, 0 or 1 for two semver strings; a prerelease sorts before its release. */
function compareVersions(a, b) {
	const parse = (v) => {
		const [core, pre] = String(v).split("-", 2)
		return { nums: core.split(".").map((n) => Number(n) || 0), pre: pre ?? null }
	}
	const x = parse(a), y = parse(b)
	for (let i = 0; i < 3; i++) if ((x.nums[i] ?? 0) !== (y.nums[i] ?? 0)) return (x.nums[i] ?? 0) < (y.nums[i] ?? 0) ? -1 : 1
	if (x.pre === y.pre) return 0
	if (x.pre === null) return 1
	if (y.pre === null) return -1
	return x.pre < y.pre ? -1 : 1
}

/**
 * A preset records the Sable it was authored with. Authored with a NEWER one
 * than is installed, it can name tokens and defaults this package does not have
 * yet; it still validates against the installed contract, so this warns rather
 * than fails — and says how to upgrade, with the project's own package manager.
 */
function versionWarnings(preset, installed) {
	if (compareVersions(preset.sableVersion, installed) <= 0) return []
	const pm = packageManager(parse(process.cwd()).root, process.cwd())
	const upgrade = { pnpm: "pnpm add @sableui/react@latest", yarn: "yarn add @sableui/react@latest", npm: "npm install @sableui/react@latest" }[pm]
	return [{
		code: "WARN_PRESET_NEWER_SABLE",
		message: `Preset ${preset.id} was authored with @sableui/react ${preset.sableVersion}, newer than the installed ${installed}. It validated against ${installed}; tokens or behaviour added after ${installed} will not apply until you upgrade.`,
		authoredWith: preset.sableVersion,
		installed,
		suggestion: upgrade,
	}]
}
/**
 * What each bundled theme looks like, in one line: the only part of the listing
 * the theme manifests do not carry. A test holds it to the registry's themes.
 */
const THEME_CHARACTER = {
	sable: "Quiet and neutral. Near-black ink on white or zinc, pill buttons and 12 to 16px corners, a purple highlight used sparingly.",
	ember: "Warm and dramatic. Near-black brown or cream grounds, one hot red-orange accent, large rounded corners, flat surfaces.",
	meridian: "Archival and exact. Warm grey paper, dark ink, square corners, hairlines, an orange accent for small marks.",
	poppy: "Playful and bold. Cream or deep plum grounds, chunky display headings, big soft corners, yellow highlights.",
	prism: "Technical and cool. Blue-tinted neutrals, a clear blue action colour, tight 4 to 6px corners, a serif for display.",
	verdant: "Editorial and calm. Forest ink on warm off-white, serif headlines, soft 12 to 16px corners.",
}

function listThemes() {
	const { themes } = JSON.parse(readFileSync(resolve(packageRoot, "registry.json"), "utf8"))
	const data = themes.available.map((theme) => {
		const isDefault = theme.id === themes.default
		return {
			id: theme.id,
			label: theme.label,
			default: isDefault,
			character: THEME_CHARACTER[theme.id] ?? "",
			fonts: theme.fonts,
			modes: theme.modes,
			defaultMode: theme.defaultMode,
			import: theme.import,
			apply: isDefault
				? ["Nothing to add: @sableui/react/styles.css carries it."]
				: [`@import "${theme.import}"; after @sableui/react/styles.css`, `<SableThemeProvider defaultThemeId="${theme.id}" defaultPreference="${theme.defaultMode}">`],
		}
	})
	emit(
		"preset.list",
		{ count: data.length, themes: data },
		[
			`${data.length} bundled themes. Each has a light and a dark mode. They are starting points: a brief with its own look deserves its own preset (sable docs creating-a-preset).`,
			...data.flatMap((t) => [
				"",
				`  ${t.id}${t.default ? " (default)" : ""}`,
				`      ${t.character}`,
				`      fonts: ${[t.fonts.display && `${t.fonts.display} for display`, `${t.fonts.sans} for text`, `${t.fonts.mono} for code`].filter(Boolean).join(", ")}`,
				`      modes: ${[...t.modes].sort().reverse().join(" and ")}, ${t.defaultMode} by default`,
				...t.apply.map((step, i) => `      ${i ? "       " : "apply: "}${step}`),
			]),
			"",
			"A theme names its fonts but does not load them. Add them to the document head.",
		].join("\n"),
	)
}

/** Sable's own tokens per mode, palette references resolved, under the names a preset may set. */
async function sableTokens() {
	const css = readFileSync(resolve(packageRoot, "dist/themes/sable/sable.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
	const groups = { light: {}, dark: {} }
	for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		const target = match[1].includes(".dark") ? groups.dark : groups.light
		for (const declaration of match[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) target[declaration[1]] = declaration[2].trim()
	}
	const { PAGE_WIDTH_TOKENS, PRESET_TOKEN_NAMES } = await import("../dist/presets/index.js")
	function tokens(mode) {
		const values = { ...groups.light, ...(mode === "dark" ? groups.dark : {}) }
		function resolveValue(value, chain = []) {
			return value.replace(/var\(--([\w-]+)\)/g, (_, name) => {
				if (name === "motion-scale") return "var(--motion-scale)"
				// Derived in styles.css from the preset's own ink, so it stays a reference.
				if (name === "shadow-tint") return "var(--shadow-tint)"
				if (chain.includes(name) || !values[name]) throw new Error(`Cannot resolve template variable --${name}.`)
				return resolveValue(values[name], [...chain, name])
			})
		}
		// Page widths are opt-in: copying the defaults would override any widths
		// an app already sets in its own CSS, since preset CSS loads after it.
		return Object.fromEntries(PRESET_TOKEN_NAMES.filter(name => values[name] && !PAGE_WIDTH_TOKENS.includes(name)).map(name => [name, resolveValue(values[name])]))
	}
	return { fonts: { sans: groups.light["font-sans"], mono: groups.light["font-mono"] }, light: tokens("light"), dark: tokens("dark") }
}

/**
 * The highlight a template starts with: the preset's own primary. Sable's is
 * purple, and copied into a template it stayed there in every preset whose
 * author never thought about it, painting search matches and marks in a hue
 * nobody chose. The contract requires the token, so it follows rather than
 * being left out; an author with a second accent replaces both halves.
 */
const TEMPLATE_HIGHLIGHT = { highlight: "var(--primary)", "highlight-foreground": "var(--primary-foreground)" }

/**
 * The first two category tones, for the same reason: Sable's are purple and
 * violet. tone-1 follows the preset's primary; tone-2 is its muted ink with the
 * page as label colour, a pair the contract already holds to AA. The tone-1 mark
 * is the primary itself, so the two stay apart even while primary is neutral;
 * the tone-2 mark is left out and derives from the tone.
 */
const TEMPLATE_TONES = {
	"tone-1": "var(--primary)", "tone-1-foreground": "var(--primary-foreground)", "theme-tone-1-mark": "var(--primary)",
	"tone-2": "var(--muted-foreground)", "tone-2-foreground": "var(--background)",
}
/** Sable's own field, written out: an outlined field on the card. Nobody found the filled one while the template said nothing about fields. */
const TEMPLATE_FIELDS = { "theme-field": "var(--card)", "theme-field-border": "var(--input)", "theme-field-hover": "var(--card)" }

function templateTokens(tokens) {
	// The font tokens come from `fonts`. Repeated here, they went stale the moment an author changed a typeface.
	const { "theme-tone-2-mark": _mark, "font-sans": _sans, "font-mono": _mono, "font-display": _display, ...own } = tokens
	return { ...own, ...TEMPLATE_HIGHLIGHT, ...TEMPLATE_TONES, ...TEMPLATE_FIELDS }
}

/** A preset that names a typeface twice, two ways: which tokens to drop, rather than that something differs. */
function fontDrift(input) {
	const drift = ["shared", "light", "dark"].flatMap((group) =>
		["sans", "mono", "display"].flatMap((role) => {
			const token = input?.tokens?.[group]?.[`font-${role}`]
			const declared = input?.fonts?.[role]
			return typeof token === "string" && typeof declared === "string" && token !== declared ? [{ group, role, token, declared }] : []
		}),
	)
	if (!drift.length) return null
	const first = (stack) => stack.split(",")[0].trim().replace(/^["']|["']$/g, "")
	const error = new Error(
		`fonts and the font tokens disagree:\n${drift.map((d) => `  tokens.${d.group}["font-${d.role}"] ${first(d.token) === first(d.declared) ? `lists other fallbacks than fonts.${d.role}` : `is ${first(d.token)}, and fonts.${d.role} is ${first(d.declared)}`}`).join("\n")}\nDelete ${drift.length === 1 ? "that token" : "those tokens"}: sable preset --css writes --font-sans, --font-mono and --font-display from fonts. Or set each to the same stack as fonts.`,
	)
	error.code = "ERR_PRESET_INVALID"
	error.data = { fontTokens: drift.map(({ group, role, declared }) => ({ path: `tokens.${group}.font-${role}`, set: declared })) }
	error.suggestions = [`Delete ${drift.map((d) => `tokens.${d.group}["font-${d.role}"]`).join(", ")}`, "sable docs creating-a-preset"]
	return error
}

/** Everything wrong with the file. When fonts are all that is wrong, the answer that fixes it. */
function readPreset(file) {
	const input = JSON.parse(readFileSync(resolve(file), "utf8"))
	try {
		return parsePreset(input)
	} catch (error) {
		const fonts = fontDrift(input)
		if (!fonts) throw error
		const others = String(error.message).split("\n").filter((line) => !/^font-\w+ differs from the declared font stack\.$/.test(line))
		if (others.length) fonts.message = `${others.join("\n")}\n${fonts.message}`
		throw fonts
	}
}

/** Warn when a preset has its own primary and still carries Sable's purple highlight: a leftover, not a choice. */
async function highlightWarnings(preset) {
	const sable = await sableTokens()
	const same = (a, b) => String(a).toLowerCase().replace(/\s+/g, "") === String(b).toLowerCase().replace(/\s+/g, "")
	const value = (mode, name) => preset.tokens[mode][name] ?? preset.tokens.shared[name]
	const modes = ["light", "dark"].filter((mode) => same(value(mode, "highlight"), sable[mode].highlight) && !same(value(mode, "primary"), sable[mode].primary))
	if (!modes.length) return []
	return [{
		code: "WARN_PRESET_DEFAULT_HIGHLIGHT",
		message: `Preset ${preset.id} sets its own primary, but highlight is still Sable's purple in ${modes.join(" and ")} mode. Search matches and marks will show it.`,
		modes,
		suggestion: `Set highlight and highlight-foreground to your own accent, or to "${TEMPLATE_HIGHLIGHT.highlight}" and "${TEMPLATE_HIGHLIGHT["highlight-foreground"]}" to follow primary.`,
	}]
}

try {
	const flags = parseFlags(args, ["--check", "--css"], ["--list", "--template", "--json"])
	const modes = ["--list", "--template", "--check", "--css"].filter(arg => flags.has(arg))
	if (modes.length !== 1) throw new Error("Choose --list, --template, --check <file.json>, or --css <file.json>.")
	const action = modes[0]
	if (action === "--list") listThemes()
	else if (action === "--template") {
		const manifest = JSON.parse(readFileSync(resolve(packageRoot, "package.json"), "utf8"))
		const { fonts, light, dark } = await sableTokens()
		const preset = parsePreset({ schemaVersion: 1, id: "my-preset", label: "My preset", revision: 1, sableVersion: manifest.version, defaultMode: "dark", fonts, direction: "Content-first composition with a clear primary action. Replace this guidance with the direction for your product.", tokens: { shared: {}, light: templateTokens(light), dark: templateTokens(dark) } })
		emit("preset.template", preset, JSON.stringify(preset, null, 2))
	} else {
		const file = flags.get(action)
		if (!file || file.startsWith("--")) throw new Error(`${action} requires a preset JSON path.`)
		const preset = readPreset(file)
		const installed = JSON.parse(readFileSync(resolve(packageRoot, "package.json"), "utf8")).version
		const warnings = [...versionWarnings(preset, installed), ...(action === "--check" ? await highlightWarnings(preset) : [])]
		const warningText = warnings.map((w) => `\nWarning: ${w.message}\n  → ${w.suggestion}`).join("")
		if (action === "--check") {
			// Labels on brand and status fills: Sable's opinion, enforced unless the preset
			// records that it declines it (`exceptions`), which is then reported.
			const labels = presetLabelContrast(preset)
			const pair = f => `${f.mode} ${f.fill}-foreground on ${f.fill}: ${f.ratio.toFixed(2)}:1, APCA Lc ${Math.abs(f.lc).toFixed(0)}`
			if (labels.open.length) {
				const exceptions = labels.open.map(f => JSON.stringify({ rule: LABEL_CONTRAST_RULE, mode: f.mode, token: f.fill, reason: "<why>" }))
				const err = new Error(
					"Labels on filled roles must clear 4.5:1 and APCA Lc 60. These fail the ratio or read muddy:\n" +
					labels.open.map(f => `  ${pair(f)} → try ${f.fill}: ${f.suggestion.fill}; ${f.fill}-foreground: ${f.suggestion.ink}`).join("\n") +
					`\nTo keep a pair as designed, record it in the preset: "exceptions": [${exceptions.join(", ")}]`,
				)
				err.code = "ERR_PRESET_CONTRAST"
				err.data = { findings: labels.open }
				err.suggestions = ["Apply the suggested fill/ink pairs", "Or add an exceptions entry with a reason", "sable docs creating-a-preset"]
				throw err
			}
			// The brand as a line or dot: a selected radio's ring is the only sign of the
			// choice, so this fails too. It is fixed without touching the brand fill.
			const marks = presetPrimaryMark(preset)
			if (marks.findings.length) {
				const err = new Error(
					"primary-mark, the brand colour as a line, dot, ring or bar, must clear 3:1 on background, card and muted:\n" +
					marks.findings.map(f => `  ${f.mode} ${f.source === "primary" ? "primary-mark (derived from primary)" : f.source} is ${f.surfaces.map(s => `${s.ratio.toFixed(2)}:1 on ${s.surface}`).join(", ")} → set tokens.${f.mode}["${f.source === "primary-mark" ? f.source : "theme-primary-mark"}"]: "${f.suggestion}"`).join("\n") +
					"\nprimary itself can stay as it is: it is the fill behind a label.",
				)
				err.code = "ERR_PRESET_PRIMARY_MARK"
				err.data = { findings: marks.findings }
				err.suggestions = ["Set the suggested theme-primary-mark in the mode that fails", "sable docs creating-a-preset"]
				throw err
			}
			// The brand as text: a link or a current title in `text-primary`. Same shape, at a text ratio.
			const brandText = presetPrimaryText(preset)
			if (brandText.findings.length) {
				const err = new Error(
					"primary-text, the brand colour as text (text-primary), must clear 4.5:1 on background, card and muted:\n" +
					brandText.findings.map(f => `  ${f.mode} ${f.source === "primary" ? "primary-text (derived from primary)" : f.source} is ${f.surfaces.map(s => `${s.ratio.toFixed(2)}:1 on ${s.surface}`).join(", ")} → set tokens.${f.mode}["${f.source === "primary-text" ? f.source : "theme-primary-text"}"]: "${f.suggestion}"`).join("\n") +
					"\nprimary itself can stay as it is: it is the fill behind a label.",
				)
				err.code = "ERR_PRESET_PRIMARY_TEXT"
				err.data = { findings: brandText.findings }
				err.suggestions = ["Set the suggested theme-primary-text in the mode that fails", "sable docs creating-a-preset"]
				throw err
			}
			const brandTextNote = brandText.unmeasured.length ? ` primary-text not measured (${brandText.unmeasured.join(", ")}).` : " primary-text clears 4.5:1."
			const markText = marks.unmeasured.length ? ` primary-mark not measured (${marks.unmeasured.join(", ")}).` : " primary-mark clears 3:1."
			const accepted = labels.accepted.map(f => `\n  accepted: ${pair(f)} — ${f.reason}`).join("")
			const unmeasured = labels.unmeasured.length ? `, ${labels.unmeasured.length} unmeasured (${labels.unmeasured.join(", ")})` : ""
			// Surfaces warn rather than fail: a quiet fill can be a design, and only the page can say.
			const surfaces = presetSurfaceContrast(preset)
			const surfaceText = surfaces.map((f) => f.fill.startsWith("app-")
				? `\nWarning: ${f.mode} ${f.fill} on ${f.surface} is ${f.ratio.toFixed(2)}:1, under ${f.floor}:1 at its closest colour. Text on that material is hard to read.\n  → Move the ink further from the ground, or keep text off the material.`
				: `\nWarning: ${f.mode} ${f.fill} on ${f.surface} is ${f.ratio.toFixed(2)}:1, under ${f.floor}:1. Controls using it can vanish on that surface.\n  → Move ${f.fill} further from ${f.surface}, then check chips and secondary buttons on a card.`).join("")
			const appTokens = [...new Set(["shared", "light", "dark"].flatMap((group) => Object.keys(preset.appTokens?.[group] ?? {})))].sort()
			// A passing check is the start of applying a preset, not the end: say what
			// makes the app use it, so a check does not read as "done".
			const fonts = [...new Set(Object.values(preset.fonts).filter(Boolean).map(stack => stack.split(",")[0].trim().replace(/^["']|["']$/g, "")))]
			const next = [
				`sable preset --css ${file} > <stylesheet>, imported after Sable's`,
				`load fonts: ${fonts.join(", ")}`,
				`SableThemeProvider defaultThemeId="${preset.id}" defaultPreference="${preset.defaultMode}" with the preset in customThemes`,
				"build the app, run sable check, review both modes (sable docs using-presets)",
			]
			emit(
				"preset.check",
				{ valid: true, id: preset.id, revision: preset.revision, authoredWith: preset.sableVersion, installed, warnings, surfaces, appTokens, labelContrast: { measured: labels.measured, accepted: labels.accepted, unmeasured: labels.unmeasured }, primaryMark: { unmeasured: marks.unmeasured }, primaryText: { unmeasured: brandText.unmeasured }, fonts, next },
				`Valid preset ${preset.id}, revision ${preset.revision}. Labels on filled roles: ${labels.measured} pairs measured${unmeasured}.${markText}${brandTextNote}${appTokens.length ? ` App tokens: ${appTokens.length}.` : ""}${accepted}${surfaceText}${warningText}\nReview rendered contrast and brief fit separately.\nTo apply it to an app:\n${next.map(step => `  - ${step}`).join("\n")}`,
			)
		} else {
			const css = presetCss(preset)
			// The CSS is the output, so in text mode the warning goes to stderr.
			if (!json && warningText) process.stderr.write(`${warningText.trim()}\n`)
			emit("preset.css", { id: preset.id, revision: preset.revision, css, warnings }, css)
		}
	}
} catch (error) {
	process.stderr.write(JSON.stringify({ type: "error", code: error.code ?? "ERR_PRESET_INVALID", message: error.message, ...(error.data ? { data: error.data } : {}), suggestions: error.suggestions ?? ["sable docs using-presets", "sable preset --template"] }) + "\n")
	process.exitCode = 1
}
