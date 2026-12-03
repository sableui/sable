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
 * the result with any stylesheet that declares that preset's theme selector.
 * A difference is a warning: the stylesheet may have been edited on purpose.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"

export const PRESETS_DIR = join(".sable", "presets")

const posix = (p) => p.split("\\").join("/")
const squash = (s) => s.replace(/\s+/g, " ").trim()

/** `selector|--token` → value, for the rules a compiled preset writes for `id`. */
export function presetDeclarations(css, id) {
	const theme = `[data-sable-theme="${id}"]`
	const out = new Map()
	const plain = String(css).replace(/\/\*[\s\S]*?\*\//g, "")
	for (const rule of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		const selector = squash(rule[1])
		if (!selector.includes(theme)) continue
		for (const d of rule[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out.set(`${selector}|${d[1]}`, squash(d[2]))
	}
	return out
}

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

const names = (keys) => [...new Set(keys.map((k) => k.split("|")[1]))]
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
		const want = presetDeclarations(css, id)
		const wantNames = new Set(names([...want.keys()]))
		const preset = posix(relative(root, file))
		for (const sheet of compiled) {
			const have = presetDeclarations(sheet.text, id)
			// A compiled copy carries the preset's tokens. A stylesheet that only
			// styles something under the theme selector, or sets a few tokens
			// there, is the app's own and is not compared.
			if (names([...have.keys()]).length < wantNames.size / 4) continue
			// Only the rules a preset writes are compared; an app's own rules under the theme selector are its own.
			const selectors = new Set([...want.keys()].map((k) => k.split("|")[0]))
			const stale = names([...have.keys()].filter((k) => selectors.has(k.split("|")[0]) && !want.has(k)))
			const missing = names([...want.keys()].filter((k) => !have.has(k)))
			const changed = names([...want.keys()].filter((k) => have.has(k) && have.get(k) !== want.get(k)))
			const where = posix(relative(root, sheet.path))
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
