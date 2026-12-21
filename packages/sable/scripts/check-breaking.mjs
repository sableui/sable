/**
 * The release gate for breaking changes: fails when something the last release
 * had is gone and `sable migrate` would not say so.
 *
 * Compares api-surface.json with the copy at the last release tag. Every
 * removed name, changed default and changed callback needs a step in
 * scripts/migrations.mjs, under a version newer than that tag, and each of
 * those versions needs a Breaking or Migration entry in the changelog.
 *
 *   pnpm breaking:check [--base v0.32.1]
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { surfaceBreaks, surfaceOf } from "./api-surface.mjs"
import { MIGRATIONS, uncovered } from "./migrations.mjs"
import { changelogBreaking, compareVersions } from "./update-check.mjs"

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const read = (file) => readFileSync(join(PKG_ROOT, file), "utf8")
const git = (...args) => execFileSync("git", args, { cwd: PKG_ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] })
const fail = (message) => {
	console.error(`[breaking] ✗ ${message}`)
	process.exit(1)
}

/** The newest release before this commit. The release job runs on the new tag itself, so that one is not it. */
function lastRelease() {
	const here = git("tag", "--points-at", "HEAD").split("\n")
	const { version } = JSON.parse(read("package.json"))
	return git("tag", "--list", "v*").split("\n")
		.filter((t) => /^v\d+\.\d+\.\d+$/.test(t) && !here.includes(t) && compareVersions(t.slice(1), version) <= 0)
		.sort((a, b) => compareVersions(b.slice(1), a.slice(1)))[0]
}

const flag = process.argv.indexOf("--base")
const base = flag === -1 ? lastRelease() : process.argv[flag + 1]
if (!base) fail("No release tag to compare with. Run `git fetch --tags` (in CI, check out with fetch-depth: 0).")

/** The surface at the tag. Releases before 0.33.0 have only the registry, so their export paths and callbacks go unchecked. */
function surfaceAt(tag) {
	try {
		return JSON.parse(git("show", `${tag}:./api-surface.json`))
	} catch {
		try {
			return surfaceOf(JSON.parse(git("show", `${tag}:./registry.json`)))
		} catch {
			return fail(`Could not read the API at ${tag}.`)
		}
	}
}

const breaks = surfaceBreaks(surfaceAt(base), JSON.parse(read("api-surface.json")))
const since = MIGRATIONS.filter((m) => compareVersions(m.version, base.slice(1)) > 0)
const missing = uncovered(breaks, since)
if (missing.length)
	fail(
		`${missing.length} breaking change(s) since ${base} that sable migrate does not handle:\n` +
			missing.map((b) => `    - ${b.id}${b.change === "changed" ? `\n        was ${b.from}\n        now ${b.to}` : " (removed)"}`).join("\n") +
			"\n  Restore it, or add a step for it to scripts/migrations.mjs under the version that ships it. CONTRIBUTING.md → Breaking changes.",
	)

const documented = new Set(changelogBreaking(read("CHANGELOG.md")).map((e) => e.version))
const silent = since.filter((m) => m.steps.some((s) => s.op !== "compatible") && !documented.has(m.version))
if (silent.length) fail(`CHANGELOG.md has no Breaking or Migration entry under ${silent.map((m) => m.version).join(", ")}, which migrations.mjs has steps for.`)

console.log(`[breaking] ✓ ${breaks.length ? `${breaks.length} breaking change(s) since ${base}, each with a migration` : `no breaking changes since ${base}`}.`)
