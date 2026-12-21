/**
 * Writes api-surface.json: every name an app can depend on, one per line.
 *
 * Committed so a removal shows up as a deleted line in the diff, and so
 * check-breaking.mjs can compare it with the copy at the last release tag.
 * Contributor-only: it is not published.
 *
 *   node scripts/build-api-surface.mjs [--check]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { FORM_SEPARATOR, surfaceOf } from "./api-surface.mjs"

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const OUT = join(PKG_ROOT, "api-surface.json")
const read = (file) => JSON.parse(readFileSync(join(PKG_ROOT, file), "utf8"))
const TOO_MANY_VALUES = 24 // an icon name union on every component that takes one

/** Exports by import path, and each exported component's own props, unions and callbacks. */
function typeSurface(paths) {
	const ts = createRequire(join(PKG_ROOT, "package.json"))("typescript")
	const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(PKG_ROOT, "tsconfig.json"), ts.sys.readFile).config, ts.sys, PKG_ROOT)
	const typed = Object.entries(paths).filter(([, target]) => typeof target === "object" && /\.tsx?$/.test(target.types ?? ""))
	const program = ts.createProgram(typed.map(([, target]) => join(PKG_ROOT, target.types)), { ...config.options, noEmit: true })
	const checker = program.getTypeChecker()
	const own = (node) => /[\\/]packages[\\/]sable[\\/]src[\\/]/.test(node.getSourceFile().fileName)
	const out = {}
	for (const path of Object.keys(paths)) out[`path:${path}`] = true
	for (const [path, target] of typed) {
		const module = checker.getSymbolAtLocation(program.getSourceFile(join(PKG_ROOT, target.types)))
		for (const exported of module ? checker.getExportsOfModule(module) : []) {
			out[`export:${path}#${exported.name}`] = true
			if (!/^[A-Z]/.test(exported.name)) continue
			const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
			const decl = symbol.valueDeclaration
			if (!decl) continue
			const param = checker.getTypeOfSymbolAtLocation(symbol, decl).getCallSignatures()[0]?.getParameters()[0]
			if (!param) continue
			const props = checker.getTypeOfSymbolAtLocation(param, decl)
			for (const arm of props.isUnion() ? props.types : [props])
				for (const prop of checker.getPropertiesOfType(checker.getApparentType(arm))) {
					if (!prop.declarations?.some(own)) continue
					const id = `${exported.name}.${prop.name}`
					out[`prop:${id}`] = true
					const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, decl))
					if (/^on[A-Z]/.test(prop.name) && type.getCallSignatures().length) {
						// A props union can type one callback per arm (DatePicker's single and range).
						const forms = new Set(out[`signature:${id}`]?.split(FORM_SEPARATOR))
						out[`signature:${id}`] = [...forms.add(checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation))].sort().join(FORM_SEPARATOR)
					}
					const literals = type.isUnion() ? type.types.filter((t) => t.isStringLiteral()) : []
					if (literals.length <= TOO_MANY_VALUES) for (const t of literals) out[`value:${id}=${t.value}`] = true
				}
		}
	}
	return out
}

const surface = { ...surfaceOf(read("registry.json")), ...typeSurface(read("package.json").exports) }
const text = `${JSON.stringify(Object.fromEntries(Object.entries(surface).sort(([a], [b]) => (a < b ? -1 : 1))), null, "\t")}\n`

if (process.argv.includes("--check")) {
	if (!existsSync(OUT) || readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") !== text) {
		console.error("[api-surface] ✗ api-surface.json is OUT OF SYNC. Run `pnpm --filter @sableui/react build:registry` and commit the result.")
		process.exit(1)
	}
	console.log(`[api-surface] ✓ api-surface.json in sync (${Object.keys(surface).length} names).`)
} else {
	writeFileSync(OUT, text)
	console.log(`[api-surface] ✓ wrote api-surface.json (${Object.keys(surface).length} names).`)
}
