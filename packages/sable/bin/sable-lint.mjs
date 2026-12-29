#!/usr/bin/env node
/**
 * sable-lint — run Sable's design contract against YOUR app.
 *
 *   npx sable-lint                        # lints ./src and root HTML
 *   npx sable-lint app components         # lints those directories instead
 *   npx sable-lint --ignore 'src/data/**' # skip paths (repeatable)
 *   npx sable-lint --rules                # list the rules and exit
 *
 * Exits 1 on any violation, so it drops straight into a build script or CI.
 *
 * Why this exists: the contract used to be enforceable only inside the Sable repo,
 * while every task doc instructed consuming agents to run it. That gap let a
 * converted app ship raw palette utilities for weeks with nothing to catch them.
 *
 * The token contract is read from the installed package's `registry.json`, so this
 * validates against the EXACT tokens your installed version ships — upgrade Sable
 * and the linter's vocabulary moves with it. Zero dependencies.
 *
 * What it does NOT do: this is a lexical linter over your source text, not a type
 * checker or an AST pass. It catches the class-string drift that TypeScript cannot
 * see (Tailwind silently no-ops a typo'd token — no compile error, just an
 * invisible style). It is not a substitute for `tsc`.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { appTokenFacts, artProject, artReport, mentionsArt, projectSources } from "../scripts/app-extensions.mjs"
import { projectRoots, SKIP_DIRS as SHARED_SKIP_DIRS } from "../scripts/app-files.mjs"
import { appColorFacts, iconSetFacts, ignoreGlob, lintText, makeRules, report, typeUtilityNames } from "../scripts/lint-rules.mjs"
import { labelContrastScanner, statusTextDrift } from "../scripts/label-contrast.mjs"

const HERE = dirname(fileURLToPath(import.meta.url))
const PKG_ROOT = join(HERE, "..")
const CWD = process.cwd()

/* ── The contract, from the installed package's registry.json. ──────────────── */
const registryPath = join(PKG_ROOT, "registry.json")
if (!existsSync(registryPath)) {
	console.error(
		"[sable-lint] Could not find registry.json inside the installed @sableui/react.\n" +
			"This shouldn't happen — please report it.",
	)
	process.exit(1)
}
const REGISTRY = JSON.parse(readFileSync(registryPath, "utf8"))

// Derived colours (`tone-warning-mark`, `field`, `shell-ground`…) are real tokens
// too: every theme gets them, so a utility naming one is not a typo.
const semanticTokens = new Set(
	[...(REGISTRY.tokens?.semantic ?? []), ...(REGISTRY.tokens?.derived ?? [])].map((t) => (typeof t === "string" ? t : t.name)),
)
// Motion token NAMES are reassembled from the registry's durations/easings lists.
// A test in the package asserts this reconstruction equals _contract.ts exactly,
// so the consumer linter can never validate against a drifted vocabulary.
const motionTokens = new Set([
	...(REGISTRY.tokens?.motion?.durations ?? []).map((d) => `motion-duration-${d}`),
	...(REGISTRY.tokens?.motion?.easings ?? []).map((e) => `motion-ease-${e}`),
	REGISTRY.tokens?.motion?.scale,
].filter(Boolean))

const rules = makeRules({ semanticTokens, motionTokens, typeUtilities: typeUtilityNames(REGISTRY), labelContrast: await labelContrastScanner(PKG_ROOT, REGISTRY.themes?.default), statusText: (css) => statusTextDrift(css, REGISTRY.themes?.default), iconContract: REGISTRY.iconContract }).filter((r) => r.scope !== "package")

/* ── Args. ─────────────────────────────────────────────────────────────────── */
const args = process.argv.slice(2)
/* --json: agents and `sable check` read the result instead of scraping the
   report. The skill told agents to run `sable lint <paths> --json` while this
   printed the text report regardless. */
const JSON_OUT = args.includes("--json")
if (args.includes("--help") || args.includes("-h")) {
	console.log(
		[
			"sable-lint — run Sable's design contract against your app.",
			"",
			"  sable-lint [path...]       lint files or directories (default: src and root HTML)",
			"  sable-lint --ignore <glob> skip matching paths (repeatable)",
			"  sable-lint --rules         list the rules",
			"  sable-lint --since <ver>   what the contract added since that version",
			'  sable-lint --json          print { type: "lint", data } instead of the report',
			"",
			`Contract: @sableui/react ${REGISTRY.version} (${semanticTokens.size} semantic tokens)`,
			"",
			"Suppress a genuine exception with an auditable reason:",
			"  // design-lint-disable-next-line <ruleId> -- <why it is necessary>",
		].join("\n"),
	)
	process.exit(0)
}
if (args.includes("--rules")) {
	for (const r of rules) console.log(`\n● ${r.id}${r.since ? `  (new in ${r.since})` : ""}\n  ${r.why}`)
	process.exit(0)
}

/* ── --since: what the contract added while you were away. ───────────────────
 * The rules travel with the package, so `pnpm up @sableui/react` silently
 * widens what counts as a violation — which is the point, but it leaves an app
 * unable to tell a brand-new requirement from drift it has been carrying for
 * months. Both need fixing; only one is a regression, and treating a new rule as
 * a regression is how a team decides the linter is noise and pins the version. */
{
	const i = args.findIndex((a) => a === "--since" || a.startsWith("--since="))
	if (i !== -1) {
		const from = args[i].includes("=") ? args[i].split("=")[1] : args[i + 1]
		if (!from) {
			console.error("[sable-lint] --since needs a version, e.g. --since 0.1.0")
			process.exit(1)
		}
		const cmp = (a, b) => {
			const pa = String(a).split(".").map(Number)
			const pb = String(b).split(".").map(Number)
			for (let k = 0; k < 3; k++) if ((pa[k] ?? 0) !== (pb[k] ?? 0)) return (pa[k] ?? 0) - (pb[k] ?? 0)
			return 0
		}
		const added = rules.filter((r) => r.since && cmp(r.since, from) > 0)
		console.log(
			`Contract changes between ${from} and ${REGISTRY.version}:\n` +
				(added.length
					? added.map((r) => `\n● ${r.id}  (new in ${r.since})\n  ${r.why}`).join("\n")
					: "\n  No new lint rules. Component-level changes (new components, deprecations,\n" +
						"  motion declarations) are not lint rules — see llms/tasks/auditing-an-app.md."),
		)
		process.exit(0)
	}
}

/* ── --ignore. The rules police STYLE, and a codebase also contains DATA that
   looks like style: a `color_palette: ["#8C9B82", …]` in a prompt fixture is not
   a design decision, and a linter that flags it teaches people to disable the
   linter. Per-line `design-lint-disable` covers the odd case; this covers a whole
   data/fixture layer. Deliberately not a config file — an ignore you can't see in
   the command is an ignore nobody re-examines. ─────────────────────────────── */
const ignores = []
for (let i = 0; i < args.length; i++) {
	if (args[i] === "--ignore") ignores.push(args[++i])
	else if (args[i]?.startsWith("--ignore=")) ignores.push(args[i].slice(9))
}
const ignoreRes = ignores.filter(Boolean).map(ignoreGlob)
const isIgnored = (rel) => ignoreRes.some((re) => re.test(rel))

const targets = args.filter((a, i) => !a.startsWith("-") && args[i - 1] !== "--ignore")
const entries = targets.length ? targets : readdirSync(CWD).filter(name => /\.html?$/i.test(name))
if (!targets.length && (!entries.length || existsSync(resolve(CWD, "src")))) entries.unshift("src")
const dirs = entries.map(d => resolve(CWD, d))
const missing = dirs.filter((d) => !existsSync(d))
if (missing.length) {
	if (JSON_OUT) {
		const message = `Not found: ${missing.map((d) => relative(CWD, d)).join(", ")}`
		process.stdout.write(
			`${JSON.stringify({ type: "error", code: "ERR_LINT_INPUT", message, suggestions: ["Pass the directories to lint, e.g. sable lint app components"] })}\n`,
		)
		process.exit(1)
	}
	console.error(
		`[sable-lint] Not found: ${missing.map((d) => relative(CWD, d)).join(", ")}\n` +
			"Pass the directories to lint, e.g. `sable-lint app components`.",
	)
	process.exit(1)
}

/* ── Walk. Skips the usual build/vendor noise and non-source files. ────────── */
const SKIP_DIRS = new Set([...SHARED_SKIP_DIRS, ".svelte-kit"])
function* walk(dir) {
	for (const name of readdirSync(dir)) {
		if (SKIP_DIRS.has(name)) continue
		const full = join(dir, name)
		const st = statSync(full)
		if (st.isDirectory()) yield* walk(full)
		// Markup and stylesheets count. Restricting this to .ts/.tsx/.js/.jsx was a
		// hole big enough to drive an app through: a converting agent's `index.html`
		// carried `bg-zinc-950 text-zinc-100` on <body> while this tool reported
		// "✓ 29 files clean — the contract holds." They proved it by moving the same
		// string into a .tsx, where it produced three violations. The gap landed
		// hardest on converting-an-app.md, which is largely about migrating an app's
		// CSS and told you to grep it by hand.
		else if (
			/\.(ts|tsx|js|jsx|html|htm|css|scss|vue|svelte|astro|mdx)$/.test(name) &&
			!/\.(test|spec)\.[jt]sx?$/.test(name)
		)
			yield full
	}
}

/* ── Run. ──────────────────────────────────────────────────────────────────── */
const violations = []
let filesScanned = 0
// A path may name one file (`sable lint src/app.tsx`) as well as a folder; walking
// a file threw ENOTDIR. A file is linted as named, extension and all.
const LINTABLE = /\.(ts|tsx|js|jsx|html|htm|css|scss|vue|svelte|astro|mdx)$/
const filesIn = (target) => (statSync(target).isFile() ? (LINTABLE.test(target) ? [target] : []) : walk(target))
// Read first, lint second: a few rules ask something only the whole set of
// files answers (is the solid icon set composed anywhere?).
const sources = []
const seen = new Set()
for (const dir of dirs) {
	for (const file of filesIn(dir)) {
		const rel = relative(CWD, file).split(sep).join("/")
		if (isIgnored(rel) || seen.has(rel)) continue
		seen.add(rel)
		sources.push({ rel, text: readFileSync(file, "utf8") })
	}
}
const texts = sources.map((s) => s.text)
const lintAll = (facts) =>
	sources.flatMap(({ rel, text }) => lintText(text, rules, { isStylesheet: /\.(css|scss)$/.test(rel), artOverreach: overreach?.file === rel ? overreach : null, artProblem: parts.problems.get(rel), artNames: parts.problems.has(rel) ? null : parts.names, ...facts }).map((v) => ({ ...v, file: rel })))
filesScanned = sources.length
// How much of the app its art regions wrap is a fact about the whole project,
// so it is read from there, and only when there is a region to ask about.
const project = sources.some((s) => mentionsArt(s.text)) ? projectSources(dirs, CWD, /\.(?:tsx|jsx)$/) : []
const overreach = project.length ? artReport(sources, project).overreach : null
// So is whether a file of parts belongs to a region: the region is in another file.
const parts = artProject([...new Map([...project, ...(project.length ? sources : [])].map((s) => [s.rel, s])).values()])
let found = lintAll({ ...iconSetFacts(texts), ...appColorFacts(texts), ...appTokenFacts(texts) })
// A name the app defines is only known from its stylesheets, and `sable lint
// src/app.tsx` reads none. Before calling a utility unknown, read the app's own.
if (found.some((v) => v.ruleId === "unknown-color-utility" || v.ruleId === "unknown-type-utility" || (v.ruleId === "palette-ref" && v.match.startsWith("--app-")))) {
	const css = projectRoots(dirs).flatMap((root) => [...walk(root)].filter((f) => /\.(css|scss)$/.test(f)).map((f) => readFileSync(f, "utf8")))
	if (css.length) found = lintAll({ ...iconSetFacts(texts), ...appColorFacts([...texts, ...css]), ...appTokenFacts([...texts, ...css]) })
}
violations.push(...found)

if (JSON_OUT) {
	const data = { version: REGISTRY.version, filesScanned, failed: violations.length > 0, violations }
	process.stdout.write(`${JSON.stringify({ type: "lint", data }, null, 1)}\n`)
	process.exit(violations.length ? 1 : 0)
}

process.exit(
	report(
		"sable-lint",
		violations,
		filesScanned,
		"Fix by using a semantic token or motion recipe — `npx sable-lint --rules` explains each one,\n" +
			"and the token list with intent is in node_modules/@sableui/react/llms.txt.\n" +
			"For a genuine rare exception: `// design-lint-disable-next-line <ruleId> -- <reason>`.",
	),
)
