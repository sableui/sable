/**
 * Does the stylesheet an app imports still match the preset it was compiled from?
 *
 * A preset lives twice in an app: the JSON in `.sable/presets/`, and the CSS
 * `sable preset --css` wrote from it, which is the file the app actually loads.
 * Sable renames a token, the JSON is read under the new name and
 * `sable preset --check` passes, and the stylesheet keeps declaring the old
 * names, which nothing reads any more. An app's tones went grey that way with
 * every check green.
 *
 * So doctor compiles each preset again with the installed Sable and compares
 * the result, token by token, with any stylesheet that declares that preset's
 * theme selector.
 * A difference is a warning: the stylesheet may have been edited on purpose.
 * An app token (`--app-…`) the preset does not carry is the app's own, never drift.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { cssRules } from "./app-css.mjs"

export const PRESETS_DIR = join(".sable", "presets")

const posix = (p) => p.split("\\").join("/")
const squash = (s) => s.replace(/\s+/g, " ").trim()

/**
 * The tokens a stylesheet sets for theme `id`, by mode: { base, light, dark },
 * each token name → value, and the selectors that set them. Read by name, so
 * neither the order nor how a selector is written counts as a difference: a
 * preset compiled before a selector was added once read as "167 missing".
 * Only a rule on the theme itself counts; one that styles something under it
 * (`[data-sable-theme="x"] .player`) is the app's own.
 */
export function presetTokens(css, id) {
	const theme = new RegExp(`\\[data-sable-theme\\s*=\\s*(["']?)${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\1\\s*\\]`, "g")
	const out = { base: new Map(), light: new Map(), dark: new Map(), selectors: new Set() }
	for (const rule of cssRules(String(css))) {
		if (rule.context.some((outer) => !outer.startsWith("@layer"))) continue
		const modes = new Set()
		for (const part of rule.selector.split(/,(?![^()]*\))/).map(squash)) {
			if (part.search(theme) === -1) continue
			const plain = part.replace(theme, "").replace(/:not\([^)]*\)/g, "")
			if (plain.replace(/\.(?:dark|light)(?![\w-])|:root|\bhtml\b|\s/g, "")) continue
			modes.add(/\.dark(?![\w-])/.test(plain) ? "dark" : /\.light(?![\w-])/.test(plain) ? "light" : "base")
			out.selectors.add(part.replace(theme, `[data-sable-theme="${id}"]`))
		}
		for (const d of rule.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) for (const mode of modes) out[mode].set(d[1], squash(d[2]))
	}
	return out
}

/** What the theme sets with no mode class, in light and in dark: a token a mode does not set keeps its base value. */
const effective = (tokens) => [tokens.base, new Map([...tokens.base, ...tokens.light]), new Map([...tokens.base, ...tokens.dark])]
/** The names in any mode that pass `test`, once each. */
const namesWhere = (modes, test) => [...new Set(modes.flatMap((mode, i) => [...mode.keys()].filter((name) => test(name, i))))]

/** Compile one preset with the installed Sable. Returns its CSS, or null when it does not validate. */
export function compilePreset(pkgRoot, file) {
	const run = spawnSync(process.execPath, [join(pkgRoot, "scripts", "design-presets.mjs"), "--css", file, "--json"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 })
	if (run.status !== 0) return null
	try {
		return JSON.parse(run.stdout).data.css
	} catch {
		return null
	}
}

const some = (list) => `${list.slice(0, 4).join(", ")}${list.length > 4 ? ", …" : ""}`

/**
 * One doctor check per stylesheet compiled from a preset in `.sable/presets`.
 * `sheets` is every stylesheet in the project, as { path, text }.
 */
export function presetDriftChecks(pkgRoot, root, sheets, compile = compilePreset) {
	const dir = join(root, PRESETS_DIR)
	if (!existsSync(dir)) return []
	const checks = []
	for (const name of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
		const file = join(dir, name)
		let id
		try {
			id = JSON.parse(readFileSync(file, "utf8")).id
		} catch {
			continue
		}
		if (typeof id !== "string" || !id) continue
		const compiled = sheets.filter((s) => s.text.includes(`[data-sable-theme="${id}"]`))
		if (!compiled.length) continue
		const css = compile(pkgRoot, file)
		// An invalid preset is `sable preset --check`'s to report, with the reason.
		if (css == null) continue
		const wanted = presetTokens(css, id)
		const want = effective(wanted)
		const total = namesWhere(want, () => true).length
		const preset = posix(relative(root, file))
		for (const sheet of compiled) {
			const found = presetTokens(sheet.text, id)
			const have = effective(found)
			// A compiled copy carries the preset's tokens. A stylesheet that only
			// styles something under the theme selector, or sets a few tokens
			// there, is the app's own and is not compared.
			if (namesWhere(have, () => true).length < total / 4) continue
			const stale = namesWhere(have, (name, mode) => !want[mode].has(name) && !name.startsWith("--app-"))
			const missing = namesWhere(want, (name, mode) => !have[mode].has(name))
			const changed = namesWhere(want, (name, mode) => have[mode].has(name) && have[mode].get(name) !== want[mode].get(name))
			const unwritten = [...wanted.selectors].filter((selector) => !found.selectors.has(selector))
			const where = posix(relative(root, sheet.path))
			if (!stale.length && !missing.length && !changed.length && unwritten.length) {
				checks.push({
					status: "info",
					name: `preset:${id}`,
					detail: `${where} sets the same tokens and values as ${preset}, without ${unwritten.length === 1 ? "a selector" : `${unwritten.length} selectors`} the preset now writes (${some(unwritten)}), which cover a colour mode set on a nested element.`,
					fix: `sable preset --css ${preset} > ${where}`,
				})
				continue
			}
			if (!stale.length && !missing.length && !changed.length) {
				checks.push({ status: "pass", name: `preset:${id}`, detail: `${where} matches ${preset}.` })
				continue
			}
			const parts = [
				stale.length ? `${stale.length} token${stale.length === 1 ? "" : "s"} the preset no longer writes (${some(stale)})` : "",
				missing.length ? `${missing.length} it now writes that the stylesheet lacks (${some(missing)})` : "",
				changed.length ? `${changed.length} with another value (${some(changed)})` : "",
			].filter(Boolean)
			checks.push({
				status: "warn",
				name: `preset:${id}`,
				detail: `${where} no longer matches ${preset}: ${parts.join("; ")}.`,
				fix: `sable preset --css ${preset} > ${where}, then review both modes. If the stylesheet was edited by hand on purpose, move the change into the preset.`,
			})
		}
	}
	return checks
}
