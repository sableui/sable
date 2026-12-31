/**
 * Which files in a project are the app's own source.
 *
 * `sable migrate` once rewrote an archived stylesheet in a design folder, and
 * doctor named a design preview as the app's stylesheet. Both walked every
 * folder. The commands that read or write app files share this one answer.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve } from "node:path"

/**
 * Dependencies and build output. `.sable` holds Sable's own records (presets,
 * review captures, backups an agent parked there), never app source: a copy of
 * a stylesheet kept in it failed the wiring check for the real one.
 */
export const SKIP_DIRS = new Set(["node_modules", ".next", ".nuxt", "dist", "build", "out", "coverage", ".git", ".turbo", ".sable"])

/** Folders beside the source that hold references, exports and static files. */
const NOT_SOURCE = new Set(["design", "docs", "output", "archive", "research", "public"])
/** Inside these the same names are app code: `src/docs/` is a feature, `app/docs/` a route. */
const SOURCE_ROOTS = new Set(["src", "app", "pages", "components", "lib"])

const posix = (path) => path.split("\\").join("/")
const read = (file) => (existsSync(file) ? readFileSync(file, "utf8") : null)

/** Is the folder at `rel` (from the project root) one of the not-source ones? */
function notSourceDir(rel) {
	const parts = rel.split("/")
	if (!NOT_SOURCE.has(parts.at(-1))) return false
	const above = parts.slice(0, -1)
	// `apps/docs` and `packages/design` are workspace packages.
	return !above.some((part) => SOURCE_ROOTS.has(part)) && !/^(?:apps|packages)$/.test(above.at(-1) ?? "")
}

/** False for a file under a not-source folder. `rel` is relative to the project root. */
export function isAppPath(rel) {
	const parts = posix(rel).split("/")
	return !parts.slice(0, -1).some((_, i) => notSourceDir(parts.slice(0, i + 1).join("/")))
}

/* ── .gitignore. Read directly, so it works in a copy that has no repository. ── */

function ignoreRules(dir) {
	const rules = []
	for (const raw of (read(join(dir, ".gitignore")) ?? "").split(/\r?\n/)) {
		let line = raw.replace(/(?<!\\)\s+$/, "")
		if (!line || line.startsWith("#")) continue
		const negated = line.startsWith("!")
		if (negated) line = line.slice(1)
		const dirOnly = line.endsWith("/")
		if (dirOnly) line = line.slice(0, -1)
		const anchored = line.includes("/")
		const body = line
			.replace(/^\//, "")
			.replace(/^\\(?=[#!])/, "")
			.replace(/[.+^${}()|\\]/g, "\\$&")
			.replace(/^\*\*\//, "\u0001")
			.replace(/\/\*\*\//g, "/\u0001")
			.replace(/\/\*\*$/, "/\u0002")
			.replace(/\*+/g, "[^/]*")
			.replace(/\?/g, "[^/]")
			.replace(/\[!/g, "[^")
			.replace(/\u0001/g, "(?:.*/)?")
			.replace(/\u0002/g, ".*")
		try {
			rules.push({ dir, negated, dirOnly, pattern: new RegExp(`^${anchored ? "" : "(?:.*/)?"}${body}$`) })
		} catch {
			/* A pattern this cannot read ignores nothing. */
		}
	}
	return rules
}

/** The last rule that matches decides, as in git. */
function ignored(rules, full, isDir) {
	let hit = false
	for (const rule of rules) if ((!rule.dirOnly || isDir) && rule.pattern.test(posix(relative(rule.dir, full)))) hit = !rule.negated
	return hit
}

/** Rules from the folders above the project, up to its repository root. */
function rulesAbove(root) {
	const dirs = []
	for (let dir = resolve(root); !existsSync(join(dir, ".git")); ) {
		const up = dirname(dir)
		if (up === dir) return [] // not in a repository
		dirs.unshift((dir = up))
	}
	const rules = dirs.flatMap(ignoreRules)
	// A project that is itself ignored (a scratch copy) is still the project asked about.
	return ignored(rules, resolve(root), true) ? [] : rules
}

/** Does a .gitignore in the project, or above it in its repository, already cover `rel`? A trailing slash marks a folder. */
export function isIgnored(root, rel) {
	const rules = [...rulesAbove(root), ...ignoreRules(resolve(root))]
	const parts = rel.replace(/\/$/, "").split("/")
	return parts.some((_, i) => ignored(rules, resolve(root, parts.slice(0, i + 1).join("/")), i < parts.length - 1 || rel.endsWith("/")))
}

/**
 * Lint and grade include markup, assets and nested packages in a named target.
 * Apply ignore rules before reading any bytes, including in a repository copy.
 * An explicitly named file remains inspectable even when its folder is ignored.
 */
export function* projectFiles(dir, skip, inherited = rulesAbove(dir)) {
	const rules = [...inherited, ...ignoreRules(dir)]
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (skip.has(entry.name)) continue
		const full = join(dir, entry.name)
		if (ignored(rules, full, entry.isDirectory())) continue
		if (entry.isDirectory()) yield* projectFiles(full, skip, rules)
		else if (entry.isFile()) yield full
	}
}

/** Is this folder inside a git repository? */
export function inRepository(root) {
	for (let dir = resolve(root); ; dir = dirname(dir)) {
		if (existsSync(join(dir, ".git"))) return true
		if (dirname(dir) === dir) return false
	}
}

/**
 * The app's own files whose name passes `match`: no dependencies, build output,
 * dot folders, nested packages, not-source folders or git-ignored files. With
 * `paths`, only what is under them; naming a folder is how to include one that
 * is skipped by default.
 */
export function appFiles(root, match, paths = []) {
	const out = new Set()
	const walk = (dir, inherited) => {
		const rules = [...inherited, ...ignoreRules(dir)]
		for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
			if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue
			const full = join(dir, entry.name)
			if (ignored(rules, full, entry.isDirectory())) continue
			if (entry.isDirectory()) {
				if (!notSourceDir(posix(relative(root, full))) && !existsSync(join(full, "package.json"))) walk(full, rules)
			} else if (entry.isFile() && match(entry.name)) out.add(full)
		}
	}
	const above = rulesAbove(root)
	for (const start of paths.length ? paths.map((path) => resolve(root, path)) : [root]) {
		if (!statSync(start).isDirectory()) {
			if (match(start)) out.add(start)
			continue
		}
		// The .gitignore files between the project and a named folder still apply.
		const between = []
		for (let dir = start; dir !== resolve(root) && dirname(dir) !== dir; ) between.unshift((dir = dirname(dir)))
		walk(start, [...above, ...(start === resolve(root) ? [] : between.flatMap(ignoreRules))])
	}
	return [...out]
}

/** The nearest package.json folder at or above each target (a file or a folder), each once. */
export function projectRoots(targets) {
	const roots = new Set()
	for (const target of targets) {
		let at = statSync(target).isFile() ? dirname(target) : target
		while (!existsSync(join(at, "package.json")) && dirname(at) !== at) at = dirname(at)
		if (existsSync(join(at, "package.json"))) roots.add(at)
	}
	return [...roots]
}

/* ── The app's stylesheets. ─────────────────────────────────────────────────── */

const EXTENSIONS = ["tsx", "jsx", "ts", "js"]
const ENTRIES = ["src/main", "src/index", "app/layout", "src/app/layout", "pages/_app", "src/pages/_app"].flatMap((base) => EXTENSIONS.map((ext) => `${base}.${ext}`))
const STYLESHEETS = ["src/index.css", "src/app.css", "src/styles.css", "src/main.css", "src/App.css", "app/globals.css", "src/app/globals.css", "styles/globals.css", "src/styles/globals.css"]

/** The stylesheets the app's entry loads, in order: linked by index.html, or imported by the file that renders the app. */
function entryStylesheets(root) {
	const html = (read(join(root, "index.html")) ?? "").replace(/<!--[\s\S]*?-->/g, "")
	const local = (spec) => join(root, spec.replace(/^[./]+/, ""))
	const linked = [...html.matchAll(/<link\b[^>]*\bhref=["']([^"':]+\.s?css)["']/g)].map((m) => local(m[1]))
	const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"':]+)["']/g)].map((m) => local(m[1]))
	const imported = [...scripts, ...ENTRIES.map((file) => join(root, file))].flatMap((file) =>
		[...(read(file) ?? "").matchAll(/^[ \t]*import\s+(?:[\w$]+\s+from\s+)?["']([^"']+\.s?css)["']/gm)].flatMap(([, spec]) => {
			if (spec.startsWith(".")) return [resolve(dirname(file), spec)]
			// The usual alias. A package's stylesheet is not the app's.
			return /^[@~]\//.test(spec) ? [join(root, "src", spec.slice(2)), join(root, spec.slice(2))] : []
		}),
	)
	return [...linked, ...imported]
}

/**
 * The app's own stylesheets out of `files` ({ path, text }, absolute paths),
 * the one its entry loads first. A file in a not-source folder counts only when
 * something the app loads imports it.
 */
export function appStylesheets(root, files) {
	const byPath = new Map(files.map((file) => [resolve(file.path), file]))
	// appFiles skips reference folders. Follow an explicit local import into
	// one of them without scanning every preview, export and archived build.
	const lookup = (path) => {
		if (byPath.has(path)) return byPath.get(path)
		const rel = posix(relative(root, path))
		if (isAbsolute(rel) || rel.startsWith("../") || isAppPath(rel) || !/\.s?css$/.test(rel)) return
		if (rel.split("/").some(part => part.startsWith(".") || SKIP_DIRS.has(part))) return
		if (!existsSync(path) || !statSync(path).isFile()) return
		const file = { path, text: readFileSync(path, "utf8") }
		byPath.set(path, file)
		return file
	}
	const order = [...entryStylesheets(root), ...STYLESHEETS.map((file) => join(root, file)), ...[...byPath.keys()].filter((path) => isAppPath(relative(root, path)))]
	const out = new Set()
	const queue = order.map((path) => lookup(resolve(path))).filter(Boolean)
	// Growing while it is read: what an import reaches goes to the end.
	for (const file of queue) {
		if (out.has(file)) continue
		out.add(file)
		for (const [, spec] of file.text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@import\s+(?:url\(\s*)?["'](\.[^"']+)["']/g)) {
			const next = lookup(resolve(dirname(file.path), spec))
			if (next) queue.push(next)
		}
	}
	return [...out]
}
