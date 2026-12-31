#!/usr/bin/env node
/**
 * grade — score a folder of generated code against the Sable contract.
 *
 *   node scripts/grade.mjs ../some-app/src
 *   node scripts/grade.mjs ./out --json
 *   node scripts/grade.mjs ./out --cli-log run.jsonl
 *
 * Why this exists: we have shipped a large amount of machinery aimed at making
 * agents write correct Sable code — the registry, llms.txt, the task docs, the
 * patterns tier, and now a retrieval CLI — and measured none of it. "Did that
 * help?" has been answered by reading diffs and forming an impression. This
 * turns the question into a number, with no model calls, so the same code can be
 * scored repeatedly and compared across conditions.
 *
 * It is deliberately NOT a typechecker. `tsc` already catches unknown imports
 * and bad prop types far better than any lexical pass, and a grader that
 * duplicated it would mostly measure whether the sample compiles. What it
 * measures instead is the stuff tsc structurally cannot see:
 *
 *   - class-string drift, which Tailwind silently no-ops (the design contract)
 *   - Radix idioms hallucinated into Base UI code (`asChild`)
 *   - the density ladder bypassed with a hardcoded pixel height
 *   - icons named outside the contract
 *   - pattern similarity as a diagnostic, never as a reward for copying a shell
 *
 * Every check is lexical and dependency-free. Scores are comparative
 * instruments, not grades in an absolute sense — a 78 means nothing on its own
 * and everything next to the same task scored 61.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { createHash } from "node:crypto"
import { basename, dirname, extname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { appColorFacts, compositionNotes, iconSetFacts, iconSuggestions, ignoreGlob, lintText, makeRules, partMirrors, surfaceInventory, typeUtilityNames } from "./lint-rules.mjs"
import { cssNotes, imageSpaceFacts, modeCoverage } from "./app-css.mjs"
import { projectFiles } from "./app-files.mjs"
import { appTokenFacts, artProject, artReport, artSummary, cssWithoutArt, materialReport, materialSummary, mentionsArt, projectSources, withoutArt } from "./app-extensions.mjs"
import { labelContrastScanner, statusTextDrift } from "./label-contrast.mjs"
import { skeletonize } from "./skeleton.mjs"
import { assessReview, reviewTemplate } from "./review-evidence.mjs"
import { adoptionReport, swapLines } from "./adoption.mjs"

const HERE = dirname(fileURLToPath(import.meta.url))
const PKG_ROOT = join(HERE, "..")
const CWD = process.cwd()

const argv = process.argv.slice(2)
const flags = new Map()
const targets = []
const ignores = []
const BOOLEAN_FLAGS = new Set(["json", "help", "template", "strict"])
const VALUE_FLAGS = new Set(["cli-log", "review", "icons"])
const JSON_OUT = argv.includes("--json")
function abort(message) {
	const error = { type: "error", code: "ERR_GRADE_INPUT", message, suggestions: ["sable grade --help", "sable grade --template"] }
	process.stderr.write(JSON_OUT ? `${JSON.stringify(error)}\n` : `[grade] ${message}\n`)
	process.exit(1)
}
for (let i = 0; i < argv.length; i++) {
	const a = argv[i]
	if (!a.startsWith("--")) targets.push(a)
	else if (a === "--ignore" || a.startsWith("--ignore=")) {
		const glob = a === "--ignore" ? argv[++i] : a.slice(9)
		if (!glob || glob.startsWith("--")) abort("--ignore requires a glob.")
		ignores.push(glob)
	} else if (BOOLEAN_FLAGS.has(a.slice(2))) flags.set(a.slice(2), true)
	else if (VALUE_FLAGS.has(a.slice(2))) {
		if (!argv[i + 1] || argv[i + 1].startsWith("--")) abort(`${a} requires a file path.`)
		flags.set(a.slice(2), argv[++i])
	} else abort(`Unknown flag ${a}.`)
}

if (flags.has("template")) {
	process.stdout.write(`${JSON.stringify(reviewTemplate(), null, 2)}\n`)
	process.exit(0)
}

if (flags.has("help") || !targets.length) {
	process.stdout.write(
		[
			"grade — check the static contract and recorded review evidence. No model calls.",
			"",
			"  sable grade <dir...> [--json] [--review <review.json>] [--icons <icons.json>] [--ignore <glob>] [--strict]",
			"",
			"  --json           machine-readable scorecard",
			"  --cli-log        a SABLE_CLI_LOG jsonl, to report whether the CLI was used at all",
			"  --template       print a review JSON template; fill after inspecting the rendered build",
			"  --review         validate evidence files and observations; paths are relative to this JSON",
			'  --icons          icon names the app adds with composeIconSets: { "names": [...] }. Default: .sable/icons.json',
			"  --ignore         skip matching paths in the checks, as sable-lint --ignore (repeatable)",
			"  --strict         exit 1 for static findings or a missing/incomplete/unresolved review",
			"",
			"Checks: design-contract violations · hallucinated components and props ·",
			"Radix idioms · hardcoded control heights · off-contract icon names ·",
			"pattern similarity (informational only; original compositions carry no penalty).",
			"A clean contract is not visual approval. This tool does not inspect screenshots.",
			"",
		].join("\n"),
	)
	process.exit(flags.has("help") ? 0 : 1)
}

/* ── The contract. ─────────────────────────────────────────────────────────── */

const REGISTRY = JSON.parse(readFileSync(join(PKG_ROOT, "registry.json"), "utf8"))
// Derived colours are real tokens too, as sable-lint reads them.
const semanticTokens = new Set([...(REGISTRY.tokens?.semantic ?? []), ...(REGISTRY.tokens?.derived ?? [])].map((t) => t.name))
const motionTokens = new Set(
	[
		...(REGISTRY.tokens?.motion?.durations ?? []).map((d) => `motion-duration-${d}`),
		...(REGISTRY.tokens?.motion?.easings ?? []).map((e) => `motion-ease-${e}`),
		REGISTRY.tokens?.motion?.scale,
	].filter(Boolean),
)
const RULES = makeRules({ semanticTokens, motionTokens, typeUtilities: typeUtilityNames(REGISTRY), labelContrast: await labelContrastScanner(PKG_ROOT, REGISTRY.themes?.default), statusText: (css) => statusTextDrift(css, REGISTRY.themes?.default), iconContract: REGISTRY.iconContract }).filter((r) => r.scope !== "package")
const PROP_SURFACE = REGISTRY.propSurface?.items ?? {}
const ICONS = new Set(REGISTRY.iconContract?.names ?? [])
/** Other sets' names <Icon> resolves to a contract name (`menu` → bars): they draw, so they are not off-contract. */
const ICON_ALIASES = REGISTRY.iconContract?.aliases ?? {}
const iconKnown = (n) => ICONS.has(n) || Boolean(ICON_ALIASES[n]) || Boolean(APP_ICONS?.names.has(n))
/** The contract names to offer for an unknown one: by meaning, never by spelling alone. */
const nearestIcons = (name) => iconSuggestions(name, [...ICONS], ICON_ALIASES)
/**
 * The names an app adds with `composeIconSets(appExtras, reiconIconSet)`. That is
 * the sanctioned way to extend the set, and the grade cannot read a set's names
 * out of a render function, so the app declares them once. Without this every
 * domain icon read as off-contract.
 */
const APP_ICONS = (() => {
	const explicit = flags.get("icons")
	const path = resolve(CWD, explicit ?? ".sable/icons.json")
	if (!existsSync(path)) {
		if (explicit) abort(`Not found: ${explicit}`)
		return null
	}
	let names
	try { names = JSON.parse(readFileSync(path, "utf8")).names }
	catch (error) { abort(`Cannot read ${relative(CWD, path)}: ${error.message}`) }
	if (!Array.isArray(names) || !names.every((n) => typeof n === "string" && n)) abort(`${relative(CWD, path)} must be { "names": ["icon-name", …] }.`)
	return { file: relative(CWD, path).replaceAll("\\", "/"), names: new Set(names) }
})()
const PATTERNS = REGISTRY.patterns?.items ?? []
/** Every documented entry with a props table, by name. Layout primitives were left out once, so a Stack could carry any prop and grade 100. */
const CONTRACTS = new Map([...(REGISTRY.layoutPrimitives?.primitives ?? []), ...(REGISTRY.providers?.items ?? []), ...(REGISTRY.components ?? [])].map((c) => [c.name, c]))

/**
 * Everything importable from the package. Read from the real barrel where it is
 * available, because the registry describes components and misses the hooks,
 * providers and helpers a page legitimately imports (`cn`, `useSableTheme`,
 * `Presence`, …) — grading those as hallucinations would be worse than useless.
 */
function exportSurface() {
	const names = new Set()
	for (const c of REGISTRY.components ?? []) {
		names.add(c.name)
		for (const s of c.subcomponents ?? []) names.add(typeof s === "string" ? s : s.name)
	}
	for (const m of REGISTRY.layoutPrimitives?.primitives ?? []) names.add(m.name)
	for (const p of PATTERNS) names.add(p.name)
	for (const n of REGISTRY.motionLayer?.policy ?? []) names.add(n)
	for (const n of REGISTRY.motionLayer?.primitives ?? []) names.add(n)

	const root = SUBPATHS.get("")
	if (root) for (const n of root.names) names.add(n)
	return names
}

/**
 * The export surface of every published subpath, read from the package's own
 * `exports` map (src in the workspace, dist .d.ts once published) by following
 * each entry's `export … from` / `export *` chain.
 *
 * It has to be per subpath. Judging every `@sableui/react/<anything>` import
 * against the root barrel reported `SignInBlock` from `/blocks`,
 * `presetManifest` from `/presets` and `reiconIconSet` from `/icons/reicon` as
 * hallucinations — 25 of them in Sable's own docs app — and a check that cries
 * wolf on correct code is a check people learn to skip.
 *
 * A surface is `complete: false` when a chain leaves the package (`export * from
 * "some-dep"`); names imported from it are then not judged rather than guessed.
 */
function subpathSurfaces() {
	const pkg = JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf8"))
	const exportsMap = pkg.exports ?? {}
	const out = new Map()
	const typesFile = (entry) => {
		const v = typeof entry === "string" ? entry : (entry?.types ?? entry?.import?.types ?? entry?.default ?? entry?.import)
		if (typeof v !== "string" || !/\.(?:d\.)?[cm]?[jt]sx?$/.test(v)) return null
		return join(PKG_ROOT, v)
	}
	const candidates = (base) => {
		const stem = base.replace(/\.(?:d\.)?[cm]?[jt]sx?$/, "")
		return [base, `${stem}.d.ts`, `${stem}.ts`, `${stem}.tsx`, `${stem}.d.mts`, join(base, "index.d.ts"), join(base, "index.ts"), join(base, "index.tsx")]
	}
	const collect = (file, names, seen, state) => {
		if (seen.has(file)) return
		seen.add(file)
		const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1")
		for (const m of src.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
			for (const raw of m[1].split(",")) {
				const name = raw.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()?.trim()
				if (name && name !== "default" && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
			}
		}
		for (const m of src.matchAll(/export\s+(?:declare\s+)?(?:default\s+)?(?:abstract\s+)?(?:const|let|var|function\*?|class|type|interface|enum|namespace)\s+([\w$]+)/g)) names.add(m[1])
		for (const m of src.matchAll(/export\s+\*\s+as\s+([\w$]+)\s+from/g)) names.add(m[1])
		for (const m of src.matchAll(/export\s+\*\s+from\s+["']([^"']+)["']/g)) {
			if (!m[1].startsWith(".")) { state.complete = false; continue }
			const next = candidates(resolve(dirname(file), m[1])).find((c) => existsSync(c) && statSync(c).isFile())
			if (next) collect(next, names, seen, state)
			else state.complete = false
		}
	}
	for (const [key, entry] of Object.entries(exportsMap)) {
		const sub = key === "." ? "" : key.replace(/^\.\//, "")
		const file = typesFile(entry)
		if (!file) {
			out.set(sub, { names: new Set(), complete: true, asset: true })
			continue
		}
		const names = new Set()
		const state = { complete: true }
		const start = candidates(file).find((c) => existsSync(c) && statSync(c).isFile())
		if (start) collect(start, names, new Set(), state)
		else state.complete = false
		out.set(sub, { names, complete: state.complete })
	}
	return out
}
const SUBPATHS = subpathSurfaces()
const EXPORTS = exportSurface()

/**
 * What one file imports from Sable: local name → { name, from }. Aliases
 * (`Button as SableButton`) map back to the Sable name, and a component the app
 * defines itself under a Sable name (its own `PageHeader`) is simply absent, so
 * the prop and icon checks below never judge it against Sable's contract.
 */
/**
 * The text with every template literal's literal part blanked (newlines kept,
 * so line numbers hold). A docs page or a code-preview builder carries JSX as
 * DATA — `<RadioCard value="post" …>` inside a backtick string, `<Icon
 * name="${glyph}" />` assembled for display — and judging that as rendered JSX
 * reported attributes like `n` (from a `\n` escape) and an icon named
 * `${glyph}`. `${…}` expressions are kept, since they are code.
 */
function maskTemplates(text) {
	let out = ""
	const stack = [] // "t" = inside a template literal, number = brace depth of a ${ } expression
	let quote = null
	for (let i = 0; i < text.length; i++) {
		const c = text[i]
		const top = stack[stack.length - 1]
		if (top === "t") {
			if (c === "\\") { out += text[i + 1] === "\n" ? " \n" : "  "; i++; continue }
			if (c === "`") { stack.pop(); out += c; continue }
			if (c === "$" && text[i + 1] === "{") { stack.push(0); out += "${"; i++; continue }
			out += c === "\n" ? "\n" : " "
			continue
		}
		if (quote) {
			if (c === "\\") { out += c + (text[i + 1] ?? ""); i++; continue }
			if (c === quote || c === "\n") quote = null
			out += c
			continue
		}
		if (c === "/" && text[i + 1] === "/") {
			const nl = text.indexOf("\n", i)
			const end = nl === -1 ? text.length : nl
			out += text.slice(i, end)
			i = end - 1
			continue
		}
		if (c === "/" && text[i + 1] === "*") {
			const end = text.indexOf("*/", i + 2)
			const stop = end === -1 ? text.length : end + 2
			out += text.slice(i, stop)
			i = stop - 1
			continue
		}
		if (c === "'" || c === '"') { quote = c; out += c; continue }
		if (c === "`") { stack.push("t"); out += c; continue }
		if (typeof top === "number") {
			if (c === "{") stack[stack.length - 1]++
			else if (c === "}") {
				if (top === 0) { stack.pop(); out += c; continue }
				stack[stack.length - 1]--
			}
		}
		out += c
	}
	return out
}

const SABLE_IMPORT =/import\s+(?:type\s+)?(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*["'](@sableui\/react(?:\/[^"']*)?)["']/g
function sableImports(text) {
	const out = new Map()
	for (const m of text.matchAll(SABLE_IMPORT)) {
		for (const raw of m[1].split(",")) {
			const [name, local] = raw.trim().replace(/^type\s+/, "").split(/\s+as\s+/).map((s) => s?.trim())
			if (name) out.set(local || name, { name, from: m[2], index: m.index })
		}
	}
	return out
}

/** Props any element legitimately takes, so they never read as hallucinated. */
const UNIVERSAL_PROPS = new Set([
	"key", "ref", "className", "style", "id", "role", "tabIndex", "title", "hidden", "slot", "children",
	"render", "asChild", "dir", "lang", "translate", "draggable", "contentEditable", "spellCheck",
	"inert", "popover", "form", "name", "value", "defaultValue", "checked", "defaultChecked",
	"disabled", "required", "readOnly", "placeholder", "type", "href", "target", "rel", "src", "alt",
	"width", "height", "colSpan", "rowSpan", "htmlFor", "autoFocus", "autoComplete", "maxLength",
	"minLength", "min", "max", "step", "rows", "cols", "open", "selected", "multiple", "loading",
	// Media attributes, for components that spread onto <video>/<audio>/<img> (Video, Image).
	"autoPlay", "muted", "loop", "playsInline", "preload", "crossOrigin", "decoding", "fetchPriority", "srcSet", "sizes",
	// Input attributes the form contract asks for (the numeric keypad, the
	// return key's label), on components that spread onto <input>.
	"inputMode", "enterKeyHint", "autoCapitalize", "autoCorrect", "pattern", "list", "accept", "capture",
	// The rest of what HTML allows on every element. `color`, `content` and
	// `prefix` type-check as well, but on a component they read as a prop it lacks.
	"accessKey", "nonce", "is", "part", "exportparts", "itemProp", "itemScope", "itemType", "itemID", "itemRef",
	"popoverTarget", "popoverTargetAction", "suppressHydrationWarning", "suppressContentEditableWarning", "dangerouslySetInnerHTML",
])

/**
 * Native attributes only some elements take, judged by the element a component
 * renders. The prop surface leaves React's DOM attributes out, so without this
 * `<TableHead scope="row">` read as invented while tsc accepted it. Presentational
 * leftovers (`align`, `border`, `bgcolor`) stay out: Sable's classes override them.
 */
const FORM_SUBMIT = ["formAction", "formEncType", "formMethod", "formNoValidate", "formTarget"]
const LINK_PROPS = ["download", "hrefLang", "media", "ping", "referrerPolicy"]
const MEDIA_PROPS = ["controls", "controlsList", "mediaGroup"]
const ELEMENT_PROPS = {
	a: LINK_PROPS,
	audio: MEDIA_PROPS,
	blockquote: ["cite"],
	button: FORM_SUBMIT,
	col: ["span"],
	colgroup: ["span"],
	del: ["cite", "dateTime"],
	form: ["acceptCharset", "action", "encType", "method", "noValidate"],
	iframe: ["allow", "allowFullScreen", "referrerPolicy", "sandbox", "srcDoc"],
	img: ["referrerPolicy", "useMap"],
	input: [...FORM_SUBMIT, "size"],
	ins: ["cite", "dateTime"],
	meter: ["high", "low", "optimum"],
	ol: ["reversed", "start"],
	optgroup: ["label"],
	option: ["label"],
	q: ["cite"],
	select: ["size"],
	table: ["cellPadding", "cellSpacing", "summary"],
	td: ["abbr", "headers", "scope"],
	textarea: ["dirName", "wrap"],
	th: ["abbr", "headers", "scope"],
	time: ["dateTime"],
	video: [...MEDIA_PROPS, "poster", "disablePictureInPicture", "disableRemotePlayback"],
}

/**
 * The element(s) whose props a component takes, read from its own types
 * (`ComponentPropsWithRef<"th">`): src in the workspace, the shipped .d.ts once
 * installed. A component typed by any other Base UI part resolves to nothing, and
 * then only the attributes every element takes are assumed.
 */
let typeHeads = null
const elementCache = new Map()
function renderedElements(component) {
	if (elementCache.has(component)) return elementCache.get(component)
	if (!typeHeads) {
		typeHeads = new Map()
		const add = (name, head) => typeHeads.set(name, `${typeHeads.get(name) ?? ""} ${head}`)
		for (const file of walk(join(PKG_ROOT, existsSync(join(PKG_ROOT, "src")) ? "src" : "dist"))) {
			if (!/\.tsx?$/.test(file) || /\.(?:test|meta)\.tsx?$/.test(file)) continue
			const src = readFileSync(file, "utf8")
			for (const m of src.matchAll(/\binterface\s+([A-Z][\w$]*)(?:<[^{]*?>)?\s+extends\s+([^{]+)\{/g)) add(m[1], m[2])
			for (const m of src.matchAll(/\btype\s+([A-Z][\w$]*)(?:<[^=]*>)?\s*=\s*([\s\S]*?)(?=\n(?:export|declare|type|interface|function|const|\/\*|\/\/)|\n\n|$)/g)) add(m[1], m[2])
			// The parameter list: up to the body in source, or the `;` in a declaration file.
			for (const m of src.matchAll(/\bfunction\s+([A-Z]\w*)[^(]*\(([\s\S]*?)\)\s*(?::[^\n]*;|:[^\n{]*\{|\{)\r?\n/g)) add(m[1], m[2])
		}
	}
	const tags = new Set()
	const seen = new Set()
	const visit = (name) => {
		if (seen.has(name) || seen.size > 40) return
		seen.add(name)
		const head = typeHeads.get(name) ?? ""
		for (const m of head.matchAll(/\bComponentProps(?:WithRef|WithoutRef)?<\s*"([a-z][a-z0-9]*)"/g)) tags.add(m[1])
		// Base UI names its anchor parts (`Toolbar.Link.Props`, `typeof Menu.LinkItem`).
		if (/\.Link(?:Item)?\b/.test(head)) tags.add("a")
		for (const m of head.matchAll(/\b([A-Z]\w*Props(?:\$\d+)?)(?![\w$])/g)) visit(m[1])
	}
	visit(component)
	elementCache.set(component, tags)
	return tags
}
const isElementProp = (component, attr) => [...renderedElements(component)].some((tag) => ELEMENT_PROPS[tag]?.includes(attr))
const isEventProp = (p) => /^on[A-Z]/.test(p)
const isPassthrough = (p) => p.startsWith("data-") || p.startsWith("aria-") || p.startsWith("--")

/* ── Walk. ─────────────────────────────────────────────────────────────────── */

const SKIP = new Set(["node_modules", ".next", ".nuxt", "dist", "build", "out", "coverage", ".git", ".turbo"])
const CODE = /\.(tsx|ts|jsx|js|css|scss|html)$/
function* walk(dir) {
	for (const name of readdirSync(dir)) {
		if (SKIP.has(name)) continue
		const full = join(dir, name)
		const st = statSync(full)
		if (st.isDirectory()) yield* walk(full)
		else if (CODE.test(name) && !/\.(test|spec)\./.test(name)) yield full
	}
}

const snapshotFiles = []
for (const t of targets) {
	const abs = resolve(CWD, t)
	if (!existsSync(abs)) abort(`Not found: ${t}`)
	if (!statSync(abs).isDirectory()) snapshotFiles.push(abs)
	else for (const file of projectFiles(abs, SKIP)) {
		if (!/\.(test|spec)\./.test(basename(file))) snapshotFiles.push(file)
	}
}
snapshotFiles.splice(0, snapshotFiles.length, ...new Set(snapshotFiles.sort()))
/* --ignore takes the same globs sable-lint does, so the grade judges the same
   files the lint does. A data layer (palette fixtures, document colours) is
   skipped by the checks but still fingerprinted: it is part of the build. */
const ignoreRes = ignores.map(ignoreGlob)
const isIgnored = (file) => ignoreRes.some((re) => re.test(relative(CWD, file).replaceAll("\\", "/")))
const ignoredFiles = snapshotFiles.filter((file) => CODE.test(file) && isIgnored(file))
const files = snapshotFiles.filter((file) => CODE.test(file) && !isIgnored(file))
if (!files.length) abort("No source files found.")
if (!files.some((file) => readFileSync(file, "utf8").trim().length > 0)) abort("No non-empty source content found.")
// Git checkouts may use CRLF on Windows and LF in CI. Normalize only known text
// formats for reproducible source identity; binary assets retain byte identity.
const TEXT_FILE = /\.(?:[cm]?[jt]sx?|css|scss|html?|json|md|mdx|txt|ya?ml|svg|xml|csv|tsv|map)$/i
function fingerprintBytes(file) {
	const bytes = readFileSync(file)
	return TEXT_FILE.test(file) ? bytes.toString("utf8").replace(/\r\n/g, "\n") : bytes
}
// Include the actual library implementation, not just its version string: a
// workspace library can change before its version is bumped. Installed consumers
// fingerprint dist; contributors fingerprint src (which their bundler uses).
const runtimeRoot = join(PKG_ROOT, existsSync(join(PKG_ROOT, "src")) ? "src" : "dist")
const packageFingerprint = createHash("sha256")
const packageFiles = [join(PKG_ROOT, "registry.json"), join(HERE, "lint-rules.mjs"), join(HERE, "app-css.mjs"), join(HERE, "app-extensions.mjs"), ...(existsSync(runtimeRoot) ? walk(runtimeRoot) : [])].sort()
for (const file of packageFiles) packageFingerprint.update(relative(PKG_ROOT, file).replaceAll("\\", "/")).update("\0").update(fingerprintBytes(file)).update("\0")
const packageHash = packageFingerprint.digest("hex")
const fingerprint = createHash("sha256")
fingerprint.update(packageHash).update("\0")
// Asset bytes inside supplied targets matter too. Pass public/ alongside src/
// when images or fonts live there; remote resources cannot be fingerprinted.
for (const file of snapshotFiles) fingerprint.update(relative(CWD, file).replaceAll("\\", "/")).update("\0").update(fingerprintBytes(file)).update("\0")
const sourceHash = fingerprint.digest("hex")

/* ── Checks. ───────────────────────────────────────────────────────────────── */

const findings = { contract: [], hallucinatedComponent: [], hallucinatedProp: [], radixIdiom: [], hardcodedControl: [], offContractIcon: [] }
let loc = 0
const routeSkeletons = []
/* App-owned surfaces: intrinsic elements wearing a surface's or a shape's
   classes. Never scored — a review list for the reuse inventory, so the agent
   accounts for each one (compose the named component, or say why not) instead
   of listing from memory. The lookalike-* lint rules fail the unambiguous
   cases; this lists the rest. */
const inventory = []
/** UI sources for the adoption report: how much of the app is built from Sable. */
const uiSources = []
/** The app's own stylesheets, read for what its TSX does not show (app-css.mjs). */
const cssSources = []
/**
 * Rebuilt parts and overrides: elements whose class names mirror a Sable part,
 * and what the app's CSS does to Sable from outside. Notes for the reuse
 * inventory, never scored: each is answered there ("used the part" or "kept
 * mine, because …").
 */
const rebuiltParts = []
const PART_NAMES = new Set((REGISTRY.components ?? []).flatMap((c) => [c.name, ...(c.subcomponents ?? []).map((s) => (typeof s === "string" ? s : s.name))]))

/**
 * Attribute names on one JSX open tag, stopping at the tag's own `>`.
 *
 * Comments are skipped explicitly. A `//` line comment is legal *inside* a JSX
 * open tag and Sable's own patterns use them to explain a prop — without this,
 * every word of the prose scans as a prop name and the component appears to be
 * carrying five hallucinated props.
 */
function attrsOf(source, from) {
	const out = []
	let depth = 0
	let quote = null
	for (let i = from; i < source.length; i++) {
		const c = source[i]
		if (quote) {
			if (c === quote) quote = null
			continue
		}
		if (c === "/" && source[i + 1] === "/") {
			const nl = source.indexOf("\n", i)
			if (nl === -1) break
			i = nl
			continue
		}
		if (c === "/" && source[i + 1] === "*") {
			const end = source.indexOf("*/", i + 2)
			if (end === -1) break
			i = end + 1
			continue
		}
		if (c === '"' || c === "'" || c === "`") { quote = c; continue }
		if (c === "{") depth++
		else if (c === "}") depth--
		else if (c === ">" && depth === 0) break
		else if (depth === 0 && /[A-Za-z_]/.test(c)) {
			const m = source.slice(i).match(/^([A-Za-z_][\w:-]*)\s*(=)?/)
			if (m) {
				out.push(m[1])
				i += m[1].length - 1
			}
		}
	}
	return out
}

const APP_TEXTS = files.map((file) => readFileSync(file, "utf8"))
const own = files.map((file, i) => ({ rel: relative(CWD, file).replaceAll("\\", "/"), text: APP_TEXTS[i] }))
const APP_FACTS = { ...iconSetFacts(APP_TEXTS), ...appColorFacts(APP_TEXTS), ...appTokenFacts(APP_TEXTS), ...imageSpaceFacts(own) }
/* App-owned art (app-extensions.mjs): drawn objects, reported on their own and
   left out of the inventories below. `relaxed` is what lint would have said
   about them, so the exemption is a number someone can question. */
const ART_PARTS = { names: new Map(), problems: new Map() }
const artNamesFor = (rel) => (ART_PARTS.problems.has(rel) ? null : ART_PARTS.names)
const ART = (() => {
	const all = own.some((s) => mentionsArt(s.text)) ? projectSources(targets.map((t) => resolve(CWD, t)), CWD, /\.(?:tsx|jsx)$/) : own
	Object.assign(ART_PARTS, artProject([...new Map([...all, ...own].map((s) => [s.rel, s])).values()]))
	return { ...artReport(own, all), relaxed: 0 }
})()
for (const file of files) {
	const rel = relative(CWD, file).split(/[\\/]/).join("/")
	const text = readFileSync(file, "utf8")
	loc += text.split("\n").length

	/* 1. Same contract as sable-lint. An illustration exception uses the shared
	      reasoned disable syntax; the presence of a gradient cannot exempt an
	      unrelated inline color elsewhere on that source line. */
	const ctx = { isStylesheet: /\.(css|scss)$/.test(rel), artOverreach: ART.overreach?.file === rel ? ART.overreach : null, artProblem: ART_PARTS.problems.get(rel), artNames: artNamesFor(rel), ...APP_FACTS }
	const violations = lintText(text, RULES, ctx)
	for (const v of violations) findings.contract.push({ ...v, file: rel })
	if (mentionsArt(text)) ART.relaxed += lintText(text, RULES, { ...ctx, art: false }).length - violations.length

	if (ctx.isStylesheet) {
		cssSources.push({ rel, text })
		for (const n of cssNotes(cssWithoutArt(text))) rebuiltParts.push({ file: rel, ...n })
	}

	if (!/\.(tsx|jsx|ts|js)$/.test(extname(file) ? file : "")) continue

	/* 2. Imports that name something the subpath they come from does not export.
	      Each import is judged against ITS subpath's surface; an unpublished
	      subpath is itself the finding. */
	const imported = sableImports(text)
	for (const { name, from, index } of imported.values()) {
		const sub = from === "@sableui/react" ? "" : from.slice("@sableui/react/".length)
		const surface = SUBPATHS.get(sub)
		if (!surface) {
			findings.hallucinatedComponent.push({ file: rel, name, from, reason: "not a published subpath", line: lineOf(text, index) })
			continue
		}
		const known = surface.names.has(name) || (sub === "" && EXPORTS.has(name))
		if (!known && surface.complete) findings.hallucinatedComponent.push({ file: rel, name, from, line: lineOf(text, index) })
	}

	/* 3. Props set on a Sable component that its contract does not declare.
	      The contract is the component's real type (registry → propSurface),
	      which includes what it forwards to Base UI — Toggle's `pressed`,
	      Combobox's `filter` — plus its documented table. Only tags the file
	      imports from Sable are judged: an app's own `PageHeader` is not ours. */
	const code = maskTemplates(text)
	for (const m of code.matchAll(/<([A-Z][\w]*)[\s/>]/g)) {
		const sableName = imported.get(m[1])?.name
		if (!sableName) continue
		const contract = CONTRACTS.get(sableName)
		const surface = PROP_SURFACE[sableName]
		if (!contract?.props?.length && !surface) continue
		const declared = new Set([...(contract?.props ?? []).map((p) => p.name), ...(surface ?? [])])
		for (const sub of contract?.subcomponents ?? []) {
			if (typeof sub !== "string") for (const p of sub.props ?? []) declared.add(p.name)
		}
		for (const attr of attrsOf(code, m.index + m[0].length - 1)) {
			// `render` is Sable's composition prop on the parts that take it, and
			// nothing at all on the ones that don't: a Stack drops it silently.
			const universal = UNIVERSAL_PROPS.has(attr) && !(attr === "render" && surface)
			if (declared.has(attr) || universal || isEventProp(attr) || isPassthrough(attr) || isElementProp(sableName, attr)) continue
			findings.hallucinatedProp.push({ file: rel, component: sableName, prop: attr, line: lineOf(text, m.index) })
		}
	}

	/* 4. Radix idioms. `asChild` is the single most-documented hallucination
	      against Base UI code — Sable composes with `render`. */
	for (const m of text.matchAll(/\basChild\b/g)) findings.radixIdiom.push({ file: rel, what: "asChild", line: lineOf(text, m.index) })
	for (const m of text.matchAll(/from\s*["'](@radix-ui\/[^"']+|@base-ui\/react[^"']*)["']/g)) {
		findings.radixIdiom.push({ file: rel, what: `direct import ${m[1]}`, line: lineOf(text, m.index) })
	}

	/* 5. Hardcoded control heights — bypassing the density ladder means the
	      component cannot follow a `data-density` scope, which stays invisible
	      until someone opens the workspace register.
	      Bounded to the ladder's actual range (24-44px, widened to 20-56 for
	      slack). An unbounded `h-[\d+px]` flags every media box and collage strip
	      on the page: `h-[380px]` is an illustration, not a control. */
	const ui = withoutArt(text, artNamesFor(rel))
	for (const m of ui.matchAll(/\bh-\[(\d+)px\]/g)) {
		const px = Number(m[1])
		if (px >= 20 && px <= 56) findings.hardcodedControl.push({ file: rel, match: m[0], line: lineOf(text, m.index) })
	}

	/* 6. Icon names outside the contract render nothing at all — unless the app
	      supplies them itself and has declared them (APP_ICONS). Only Sable's
	      <Icon> (under whatever local name it was imported as) is judged. */
	for (const [local, { name }] of imported) {
		if (name !== "Icon") continue
		for (const m of code.matchAll(new RegExp(`<${local}\\s+[^>]*name=["']([^"']+)["']`, "g"))) {
			if (!iconKnown(m[1])) findings.offContractIcon.push({ file: rel, name: m[1], suggest: nearestIcons(m[1]), line: lineOf(text, m.index) })
		}
	}

	/* 7. Surfaces the app built itself (informational). */
	if (/\.(tsx|jsx)$/.test(file)) {
		uiSources.push({ rel, text })
		for (const { index, ...s } of surfaceInventory(ui)) inventory.push({ file: rel, line: lineOf(text, index), ...s })
		for (const m of partMirrors(ui, PART_NAMES))
			rebuiltParts.push({ file: rel, line: lineOf(text, m.index), kind: "rebuilt part", what: `<${m.tag} className="${m.token}">`, consider: `${m.part}${m.hint ? ` (${m.hint})` : ""}` })
		for (const n of compositionNotes(text, PART_NAMES))
			rebuiltParts.push({ file: rel, line: lineOf(text, n.index), kind: "composition", what: n.what, consider: n.consider })
		// Arrow-key handling written by hand: list navigation is behaviour Sable
		// owns (roving focus, active descendant, typeahead), and the storefront
		// search wrote its own. A note, since a canvas or a game has its own keys.
		const arrows = /\bonKeyDown\b[\s\S]{0,600}?["'`]Arrow(?:Up|Down)["'`]|["'`]Arrow(?:Up|Down)["'`][\s\S]{0,600}?\bonKeyDown\b/.exec(text)
		if (arrows) {
			const at = text.indexOf("Arrow", arrows.index)
			inventory.push({ file: rel, line: lineOf(text, at), tag: "onKeyDown", kind: "keyboard", classes: "ArrowUp / ArrowDown handled by hand", consider: "CommandMenu, Combobox, Menu, Select, Toolbar or Tabs, whose keyboard model is built and tested" })
		}
	}

	/* 8. Composition. Anything exporting a component that returns a big tree is
	      treated as a route worth comparing against the canonical shells. */
	if (/\.(tsx|jsx)$/.test(file) && /export\s+(default\s+)?function\s+[A-Z]/.test(text)) {
		const { tree } = skeletonize(text)
		if (tree.split("\n").length >= 6) routeSkeletons.push({ file: rel, tree })
	}
}

/* 6b. Icon names that reach <Icon> through the app's own wrapper. A work tracker
      wrote `function Glyph({ name }) { return <Icon name={aliases[name] || name} /> }`
      and passed it `users`, `menu`, `columns`: nine names the set lacks, each an
      icon that rendered nothing, none of them visible to the check above, which
      reads only literal `<Icon name="…">`. A component that forwards one of its
      props into Icon's `name` (or into another wrapper's) is a wrapper; the
      literals passed to it are judged, after its alias map if it has one. An
      alias map is itself a note: it renames names the set does not have. */
const iconAliasNotes = []
{
	const DECL = /(?:^|\n)[ \t]*(?:export\s+(?:default\s+)?)?(?:function\s+([A-Z]\w*)\s*\(\s*\{([^}]*)\}|const\s+([A-Z]\w*)\s*(?::[^=\n]+)?=\s*\(\s*\{([^}]*)\}[^\n]*?=>)/g
	const wrappers = new Map() // name → { prop, target, aliases, file, line }
	const sources = uiSources.map(({ rel, text }) => {
		const icons = [...sableImports(text)].filter(([, v]) => v.name === "Icon").map(([local]) => local)
		const decls = [...text.matchAll(DECL)].map((m) => ({ name: m[1] ?? m[3], params: (m[2] ?? m[4]).split(",").map((p) => p.trim().split(/[\s:=]/)[0]).filter(Boolean), index: m.index }))
		return { rel, text, icons, decls }
	})
	const forwardsTo = (body, target, prop, params) => {
		for (const m of body.matchAll(new RegExp(`<${target}\\b[^>]*?\\b${prop}=\\{([^}]*)\\}`, "g"))) {
			const param = params.find((p) => new RegExp(`\\b${p}\\b`).test(m[1]))
			if (param) return { param, expr: m[1] }
		}
		return null
	}
	for (let round = 0; round < 3; round++) {
		for (const { rel, text, icons, decls } of sources) {
			decls.forEach((d, i) => {
				if (wrappers.has(d.name)) return
				const body = text.slice(d.index, decls[i + 1]?.index ?? text.length)
				const targets = [...icons.map((t) => [t, "name"]), ...[...wrappers].map(([w, v]) => [w, v.prop])]
				for (const [target, prop] of targets) {
					const hit = forwardsTo(body, target, prop, d.params)
					if (!hit) continue
					// `aliases[name] || name`: the object literal it indexes, read as pairs.
					const mapName = /\b(\w+)\s*\[\s*\w+\s*\]/.exec(hit.expr)?.[1]
					const literal = mapName ? new RegExp(`\\b${mapName}\\b[^=\\n]*=\\s*\\{([^{}]*)\\}`).exec(body)?.[1] : null
					const aliases = literal ? new Map([...literal.matchAll(/["']?([\w-]+)["']?\s*:\s*["']([\w-]+)["']/g)].map((p) => [p[1], p[2]])) : null
					wrappers.set(d.name, { prop: hit.param, target, aliases, file: rel, line: lineOf(text, d.index) })
					break
				}
			})
		}
	}
	const known = iconKnown
	/** A literal passed to a wrapper, followed through its alias map to the name Icon gets. */
	const resolveIcon = (wrapper, value) => {
		let name = value
		for (let w = wrappers.get(wrapper), hops = 0; w && hops < 5; w = wrappers.get(w.target), hops++) name = w.aliases?.get(name) ?? name
		return name
	}
	for (const [name, w] of wrappers) {
		if (!w.aliases) continue
		const renamed = [...w.aliases].filter(([from, to]) => !ICONS.has(from) && !APP_ICONS?.names.has(from) && known(to))
		for (const [from, to] of w.aliases) if (!known(to)) findings.offContractIcon.push({ file: w.file, name: to, via: `${name} alias map (${from})`, suggest: nearestIcons(to), line: w.line })
		if (renamed.length)
			iconAliasNotes.push({ file: w.file, line: w.line, kind: "icon aliases", what: `${name} renames ${renamed.length} icon name(s) the set does not have: ${renamed.slice(0, 6).map(([a, b]) => `${a}→${b}`).join(", ")}${renamed.length > 6 ? ", …" : ""}`, consider: "the set's own names (sable icon <name> says which exist), or composeIconSets to add the glyphs; a stand-in glyph (archive→inbox) makes two different things look the same" })
	}
	for (const { rel, text } of sources) {
		for (const [name, w] of wrappers) {
			for (const m of text.matchAll(new RegExp(`<${name}\\b[^>]*?\\b${w.prop}=["']([^"']+)["']`, "g"))) {
				const resolved = resolveIcon(name, m[1])
				if (!known(resolved)) findings.offContractIcon.push({ file: rel, name: m[1], via: name, suggest: nearestIcons(resolved), line: lineOf(text, m.index) })
			}
		}
	}
}
rebuiltParts.push(...iconAliasNotes)
{
	// One line per mirrored class per file (`crumb` ×4 is one finding), and the
	// parts first: what to swap before what to retune.
	const ORDER = ["rebuilt part", "composition", "icon aliases", "override", "fixed height"]
	const grouped = new Map()
	for (const r of rebuiltParts) {
		const key = r.kind === "rebuilt part" ? `${r.file}|${r.what}` : `${r.file}|${r.line}|${r.what}`
		const seen = grouped.get(key)
		if (seen) seen.count = (seen.count ?? 1) + 1
		else grouped.set(key, { ...r })
	}
	rebuiltParts.splice(0, rebuiltParts.length, ...[...grouped.values()].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.file.localeCompare(b.file) || a.line - b.line))
}

/* 9. Both colour modes. An app that retints Sable on :root and writes nothing
      for .dark ships a dark mode nobody designed: Sable's dark palette under the
      app's light accents. A warning, not a score: one mode can be the brief, but
      then the app should say so by never offering the other. */
const SEMANTIC = new Set((REGISTRY.tokens?.semantic ?? []).map((t) => t.name))
const coverage = modeCoverage(cssSources, SEMANTIC)
const MODE_CONTROL = /^(?:ThemeSwitcher|ThemeSelector|useSableTheme)$/
const modeControl = uiSources.some(({ text }) => [...sableImports(text).values()].some((v) => MODE_CONTROL.test(v.name)))
const modes = {
	informationalOnly: true,
	lightTokens: coverage.light,
	darkTokens: coverage.dark,
	lightOnly: coverage.lightOnly,
	modeControl,
	status: coverage.lightOnly.length >= 3 ? "warn" : "ok",
	meaning: "Color tokens the app sets for light with no dark value, and whether it ships a light/dark control. Not scored.",
	fix: 'Put both modes in a preset (sable preset --template, then sable preset --css), and mount ThemeSwitcher under SableThemeProvider so both can be reviewed. A light-only brief pins light (SableThemeProvider defaultPreference="light") and says so.',
}

function lineOf(text, index) {
	return text.slice(0, index).split("\n").length
}

/* ── Pattern conformance. ──────────────────────────────────────────────────── */

/**
 * How close a page's composition is to the nearest canonical shell.
 *
 * This is the measurement nothing else in the ecosystem takes. Every other
 * signal here asks "is this line legal"; this one asks "is this page SHAPED
 * like the system's own answer to this problem" — the documented gap where an
 * agent produces a pile of individually-correct components in the wrong
 * arrangement. Half structural vocabulary (which primitives appear at all),
 * half order (do they nest and sequence the same way).
 */
/**
 * Only SABLE primitives count toward composition. Including raw html would score
 * two pages as similar for both containing many `div`s — the question is whether
 * the page reaches for the system's vocabulary in the system's arrangement, and
 * `div`/`span`/`p` carry no signal about that either way.
 */
const tagsOf = (tree) =>
	tree
		.split("\n")
		.map((l) => l.trim().match(/^<([A-Za-z][\w.]*)/)?.[1])
		.filter((t) => t && EXPORTS.has(t))

function lcs(a, b) {
	const prev = new Array(b.length + 1).fill(0)
	for (let i = 1; i <= a.length; i++) {
		let diag = 0
		for (let j = 1; j <= b.length; j++) {
			const tmp = prev[j]
			prev[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(prev[j], prev[j - 1])
			diag = tmp
		}
	}
	return prev[b.length]
}

function similarity(a, b) {
	if (!a.length || !b.length) return 0
	const sa = new Set(a)
	const sb = new Set(b)
	const inter = [...sa].filter((x) => sb.has(x)).length
	const jaccard = inter / (sa.size + sb.size - inter)
	const order = (2 * lcs(a, b)) / (a.length + b.length)
	return 0.5 * jaccard + 0.5 * order
}

const patternTags = PATTERNS.map((p) => ({ name: p.name, tags: tagsOf(skeletonize(p.code).tree) }))
const conformance = routeSkeletons.map((r) => {
	const tags = tagsOf(r.tree)
	let best = { name: null, score: 0 }
	for (const p of patternTags) {
		const s = similarity(tags, p.tags)
		if (s > best.score) best = { name: p.name, score: s }
	}
	return { file: r.file, nearest: best.name, score: +best.score.toFixed(3), depth: r.tree.split("\n").length }
})
const meanConformance = conformance.length
	? +(conformance.reduce((s, c) => s + c.score, 0) / conformance.length).toFixed(3)
	: null

/* ── Did the agent use the retrieval surface at all? ───────────────────────── */

let cliUsage = null
const logPath = flags.get("cli-log")
if (typeof logPath === "string" && existsSync(resolve(CWD, logPath))) {
	const lines = readFileSync(resolve(CWD, logPath), "utf8").split("\n").filter(Boolean)
	const byCommand = {}
	/* What the CLI printed, in bytes: the share of the agent's context the
	 * retrieval surface cost. Null for a log written before the CLI recorded it. */
	const bytesByCommand = {}
	let bytes = null
	for (const l of lines) {
		try {
			const e = JSON.parse(l)
			const name = e.command ?? "?"
			byCommand[name] = (byCommand[name] ?? 0) + 1
			if (typeof e.bytes === "number") {
				bytes = (bytes ?? 0) + e.bytes
				bytesByCommand[name] = (bytesByCommand[name] ?? 0) + e.bytes
			}
		} catch {}
	}
	cliUsage = { invocations: lines.length, byCommand, bytes, bytesByCommand }
}

/* ── Score. ────────────────────────────────────────────────────────────────── */

const per100 = (n) => (loc ? +((n / loc) * 100).toFixed(2) : 0)
const counts = Object.fromEntries(Object.entries(findings).map(([k, v]) => [k, v.length]))

/*
 * Weights are a judgment, stated here rather than buried: a hallucinated
 * component or a Radix idiom does not compile or does not render, so it costs
 * most; a contract violation renders but wrong. Shell similarity is diagnostic
 * only: copying a pattern cannot compensate for a defect, and original
 * compositions must be able to pass the contract without resembling fixtures.
 */
const penalties = {
	hallucinatedComponent: counts.hallucinatedComponent * 10, // does not compile
	radixIdiom: counts.radixIdiom * 10, // compiles, silently does nothing
	offContractIcon: counts.offContractIcon * 6, // renders nothing at all
	hallucinatedProp: counts.hallucinatedProp * 3, // ignored prop
	hardcodedControl: counts.hardcodedControl * 2, // breaks the register
	contract: counts.contract * 1.5, // renders, but off-token
}
const deduction = Math.min(60, Object.values(penalties).reduce((a, b) => a + b, 0))
const score = Math.max(0, Math.min(100, Math.round(100 - deduction)))
let reviewDocument = null
let reviewSizes = null
const reviewPath = flags.get("review")
if (reviewPath) {
	try { reviewDocument = JSON.parse(readFileSync(resolve(CWD, reviewPath), "utf8")) }
	catch (error) { abort(`Cannot read review ${reviewPath}: ${error.message}`) }
	// Use the same supported windows as inspect and capture, including kiosks.
	const { readSizes } = await import("./design-inspect.mjs")
	try { reviewSizes = readSizes(CWD) } catch (error) { abort(error.message) }
}
const review = assessReview(reviewDocument, { baseDir: reviewPath ? dirname(resolve(CWD, reviewPath)) : CWD, sourceHash, sizes: reviewSizes })
const clean = !Object.values(counts).some(Boolean)
let appDeps = null
try {
	const pkg = JSON.parse(readFileSync(join(CWD, "package.json"), "utf8"))
	appDeps = { ...pkg.dependencies, ...pkg.devDependencies }
} catch { /* no package.json here: imports alone decide */ }
const adoption = adoptionReport({ files: uiSources.map((s) => ({ ...s, text: withoutArt(s.text, artNamesFor(s.rel)) })), components: REGISTRY.components ?? [], deps: appDeps })
const exitCode = flags.has("strict") && (!clean || review.status !== "review-recorded") ? 1 : 0

const result = {
	version: REGISTRY.version,
	sourceHash,
	fingerprint: { algorithm: "sha256", files: snapshotFiles.length, packageHash, coverage: "Non-test files in supplied targets outside git-ignored paths, plus Sable runtime sources, registry, and lint contract. Known text formats normalize CRLF to LF; binary assets retain their bytes. Pass public/ for external asset directories; remote resources are not covered." },
	files: files.length,
	ignored: { globs: ignores, files: ignoredFiles.length },
	loc,
	score,
	scoreMeaning: "Static contract only. Pattern similarity does not affect this score; visual quality is not scored.",
	contract: { status: clean ? "pass" : "fail", score },
	review,
	counts,
	per100loc: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, per100(v)])),
	conformance: { informationalOnly: true, mean: meanConformance, routes: conformance },
	inventory: {
		informationalOnly: true,
		meaning: "App-owned surfaces to account for in the reuse inventory: compose the named Sable component, or record why the app owns it. Not scored.",
		total: inventory.length,
		byKind: Object.fromEntries(["surface", "media frame", "round"].map((k) => [k, inventory.filter((s) => s.kind === k).length])),
		surfaces: inventory,
	},
	adoption,
	rebuiltParts: { informationalOnly: true, meaning: "Elements and styles that stand in for a Sable part or reach into one: use the part (or its variant or prop), or record why the app keeps its own. Not scored.", total: rebuiltParts.length, items: rebuiltParts },
	art: { meaning: "Drawn objects the app marked with data-sable-art, and the CSS that can only paint inside them. Not part of adoption, the inventories or the score. relaxed: surface and color findings the regions set aside.", ...ART },
	materials: { meaning: "App tokens (--app-<material>-<part>) declared on a theme scope. oneMode: a color written for one mode only. Not scored.", ...materialReport(cssSources) },
	modes,
	cliUsage,
	appIcons: APP_ICONS ? { file: APP_ICONS.file, names: APP_ICONS.names.size } : null,
	findings,
}

if (JSON_OUT) {
	process.stdout.write(`${JSON.stringify(result, null, 1)}\n`)
	process.exit(exitCode)
}

/* ── Report. ───────────────────────────────────────────────────────────────── */

const L = (s = "") => process.stdout.write(`${s}\n`)
L()
L(`  grade — ${files.length} files, ${loc} lines, against @sableui/react ${REGISTRY.version}${ignoredFiles.length ? ` (${ignoredFiles.length} ignored)` : ""}`)
L(`  ${"─".repeat(66)}`)
const row = (label, n, note = "") =>
	L(`  ${label.padEnd(26)}${String(n).padStart(4)}${note ? `   ${note}` : ""}`)
row("contract violations", counts.contract, counts.contract ? `${per100(counts.contract)}/100 loc` : "clean")
row("hallucinated components", counts.hallucinatedComponent)
row("hallucinated props", counts.hallucinatedProp)
row("Radix idioms", counts.radixIdiom, counts.radixIdiom ? "asChild / direct primitive imports" : "")
row("hardcoded control heights", counts.hardcodedControl)
row("off-contract icon names", counts.offContractIcon, APP_ICONS ? `+${APP_ICONS.names.size} app icons from ${APP_ICONS.file}` : counts.offContractIcon ? "app-supplied? list them in .sable/icons.json" : "")
L()
if (conformance.length) {
	L(`  pattern similarity (informational) — ${conformance.length} route-like file(s), mean ${meanConformance}`)
	for (const c of conformance) {
		const bar = "█".repeat(Math.round(c.score * 20)).padEnd(20, "·")
		L(`    ${bar} ${String(c.score).padEnd(6)} ${c.nearest ?? "—"}   ${c.file}`)
	}
} else {
	L("  composition                 no route-like files found")
}
if (inventory.length) {
	const kinds = ["surface", "media frame", "round", "keyboard"].map((k) => [k, inventory.filter((s) => s.kind === k).length]).filter(([, n]) => n)
	L()
	L(`  app-owned surfaces (notes, not scored; keeping your own is fine) — ${inventory.length}: ${kinds.map(([k, n]) => `${n} ${k}`).join(" · ")}`)
	for (const s of inventory.slice(0, 12)) L(`    ${s.file}:${s.line}  <${s.tag}> ${s.kind} (${s.classes}) → Sable has ${s.consider}`)
	if (inventory.length > 12) L(`    … ${inventory.length - 12} more (--json lists every one)`)
}
if (rebuiltParts.length) {
	L()
	L(`  rebuilt parts and overrides (notes, not scored) — ${rebuiltParts.length}`)
	for (const r of rebuiltParts.slice(0, 12)) L(`    ${r.file}:${r.line}  ${r.what}${r.count ? ` ×${r.count}` : ""} → ${r.consider}`)
	if (rebuiltParts.length > 12) L(`    … ${rebuiltParts.length - 12} more (--json → rebuiltParts.items)`)
}
if (result.art.total) {
	L()
	L(`  app-owned art (not scored) — ${artSummary(result.art)}`)
	for (const a of result.art.names) L(`    ${a.name}: ${a.markup} markup, ${a.css} CSS — ${a.files.join(", ")}`)
	if (result.art.overreach) L(`    warning: ${result.art.overreach.message} (${result.art.overreach.file}:${result.art.overreach.line})`)
}
if (result.materials.total) {
	L()
	L(`  app materials (not scored) — ${materialSummary(result.materials)}`)
}
if (modes.status === "warn" || !modeControl) {
	L()
	if (modes.status === "warn") L(`  color modes (warning, not scored) — ${modes.lightOnly.length} color token(s) set for light only: ${modes.lightOnly.slice(0, 6).map((t) => `--${t.name}`).join(", ")}${modes.lightOnly.length > 6 ? ", …" : ""}`)
	if (!modeControl) L("  color modes — no ThemeSwitcher, ThemeSelector or useSableTheme: nothing lets anyone switch modes to review both")
	L(`    ${modes.fix}`)
}
if (adoption.level !== "empty") {
	L()
	L(`  adoption (notes, not scored) — ${adoption.level}: ${adoption.summary}`)
	L(`    ${adoption.recommendation}`)
	for (const line of swapLines(adoption, 12, "    ")) L(line)
}
if (cliUsage) {
	L()
	const kb = (n) => `${(n / 1024).toFixed(1)} KB`
	L(`  sable CLI                   ${cliUsage.invocations} invocation(s)${cliUsage.bytes === null ? "" : `, ${kb(cliUsage.bytes)} read`}`)
	for (const [c, n] of Object.entries(cliUsage.byCommand)) L(`    ${String(n).padStart(3)}× ${c}${cliUsage.bytesByCommand[c] === undefined ? "" : `  ${kb(cliUsage.bytesByCommand[c])}`}`)
}
L()
L(`  static contract ${score}/100 · ${clean ? "pass" : "fail"}`)
L(`  visual review: ${review.status}`)
for (const issue of review.issues) L(`    ${issue}`)
for (const issue of review.openIssues ?? []) L(`    open: ${typeof issue === "string" ? issue : JSON.stringify(issue)}`)
L(`  sourceHash: ${sourceHash}`)
L(`  ${"─".repeat(66)}`)
if (!JSON_OUT && Object.values(counts).some(Boolean)) {
	L()
	for (const [kind, list] of Object.entries(findings)) {
		if (!list.length) continue
		L(`  ${kind}:`)
		for (const f of list.slice(0, 8)) {
			const what = f.name ?? f.prop ?? f.what ?? f.match ?? f.ruleId
			L(`    ${f.file}:${f.line ?? "?"}  ${f.component ? `<${f.component}> ` : ""}${what}`)
		}
		if (list.length > 8) L(`    … ${list.length - 8} more`)
		L()
	}
}
L("  Static compliance is not visual approval. This tool does not inspect screenshots.")
L()
process.exit(exitCode)
