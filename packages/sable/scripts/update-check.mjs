/**
 * Is a newer Sable out? Asked by `sable doctor`, at most once a day.
 *
 * Everything else in the CLI is offline. This is the one question the installed
 * package cannot answer about itself, and nobody remembers to ask it: an app
 * stayed on an old release until someone thought to run `sable upgrade`. So
 * doctor asks, and since init, check and the Stop hook all run doctor, the
 * answer reaches whoever is building without a new habit.
 *
 * What it sends: one GET for the public package's `latest` record on the npm
 * registry and, only when the project is behind, one GET for that release's
 * CHANGELOG.md from jsDelivr. No identifiers, nothing about the project.
 *
 * What keeps it out of the way:
 *   - the answer is cached for a day (a failed lookup for an hour) in the OS
 *     temp directory, never in the project;
 *   - it is skipped in CI, and wherever SABLE_NO_UPDATE_CHECK or the common
 *     NO_UPDATE_NOTIFIER is set;
 *   - offline or slow, it gives up after a few seconds and says nothing;
 *   - lookups never install anything. Interactive check asks before upgrading.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const PACKAGE = "@sableui/react"
const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000
const MAX_HEADLINES = 6

export const UPDATE_CACHE = join(tmpdir(), "sable-update-check.json")

export function compareVersions(a, b) {
	const x = String(a).split(/[.-]/).map((n) => Number(n) || 0)
	const y = String(b).split(/[.-]/).map((n) => Number(n) || 0)
	for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0) ? -1 : 1
	return 0
}

/** Why the check is off here, or null when it may run. */
export function updateCheckDisabled(env = process.env) {
	if (env.SABLE_NO_UPDATE_CHECK) return "SABLE_NO_UPDATE_CHECK is set"
	if (env.NO_UPDATE_NOTIFIER) return "NO_UPDATE_NOTIFIER is set"
	if (env.CI) return "running in CI"
	return null
}

/** The lead of every changelog bullet, newest release first: [{ version, lead }]. */
export function changelogHeadlines(text) {
	const out = []
	for (const section of String(text).split(/^## /m).slice(1)) {
		const version = section.split(/\s/, 1)[0]
		if (!/^\d+\.\d+\.\d+/.test(version)) continue
		for (const bullet of section.split(/\n(?=- )/)) {
			const lead = /^- \*\*(.+?)\*\*/s.exec(bullet)?.[1]
			if (lead) out.push({ version, lead: lead.replace(/\s+/g, " ").replace(/\.$/, "") })
		}
	}
	return out
}

/**
 * The changelog entries an upgrade can break an app on: every bullet that says
 * Breaking or Migration (and everything under a `### Breaking` heading), for
 * releases after `after` up to and including `through`. Newest first:
 * [{ version, text }]. Read from the installed package, so it needs no network.
 *
 * `sable upgrade` prints these after the install. An app moved 22 releases in
 * one step, every check passed, and three of the roughly twenty entries had
 * broken it: nobody reads 2,500 lines of changelog to find the four that apply.
 */
export function changelogBreaking(text, { after, through } = {}) {
	const out = []
	for (const section of String(text).replace(/\r\n/g, "\n").split(/^## /m).slice(1)) {
		const version = section.split(/\s/, 1)[0]
		if (!/^\d+\.\d+\.\d+/.test(version)) continue
		if (after && compareVersions(version, after) <= 0) continue
		if (through && compareVersions(version, through) > 0) continue
		// Under a "### Breaking" heading every bullet counts; elsewhere the bullet says so itself.
		for (const part of section.split(/^### /m)) {
			const underBreaking = /^(?:Breaking|Migration)/i.test(part)
			for (const bullet of part.split(/\n(?=- )/)) {
				if (!bullet.startsWith("- ")) continue
				if (!underBreaking && !/\bBreaking\b|\bMigrat(?:ion|e)\b|\b(?:breaking|migration):/.test(bullet)) continue
				out.push({ version, text: bullet.slice(2).replace(/\s+/g, " ").trim() })
			}
		}
	}
	return out
}

/** Use both sources. A migration can require review even if the changelog omits it. */
export function upgradeNotes(log, from, to, migrations) {
	const entries = changelogBreaking(log, { after: from, through: to })
	const reasons = []
	const headings = new Set([...log.matchAll(/^## (\d+\.\d+\.\d+)(?=\s|$)/gm)].map(match => match[1]))
	if (![from, to].every(v => headings.has(v)) || compareVersions(from, to) >= 0)
		reasons.push("The changelog does not cover this upgrade.")
	if (from.split(".")[0] !== to.split(".")[0]) reasons.push("Major version change.")
	if (entries.length) reasons.push("Breaking or migration notes.")
	for (const change of migrations) {
		if (compareVersions(change.version, from) > 0 && compareVersions(change.version, to) <= 0)
			reasons.push(`${change.version} ${change.summary}`)
	}
	return { from, to, entries, reasons, autoMerge: !reasons.length }
}

export function breakingNotes(entries, { from, to }) {
	if (!entries.length) return `No breaking or migration entries between ${from} and ${to}.`
	return [
		`${entries.length} breaking or migration ${entries.length === 1 ? "entry" : "entries"} between ${from} and ${to}. sable check catches only some of these: read each against the app's code.`,
		...entries.map((e) => `\n  ${e.version}  ${e.text}`),
	].join("\n")
}

/**
 * Ask the network, in a child process so the CLI stays synchronous and a hung
 * socket cannot hold it past the timeout. Returns { latest, changelog } or null.
 */
function fetchLatest(installed) {
	const script = `
		const get = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(2500) }); if (!r.ok) throw new Error(String(r.status)); return r };
		const cmp = (a, b) => { const x = a.split(/[.-]/).map(Number), y = b.split(/[.-]/).map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1; return 0 };
		(async () => {
			const latest = (await (await get("https://registry.npmjs.org/${PACKAGE}/latest")).json()).version;
			let changelog = "";
			if (cmp(${JSON.stringify(installed)}, latest) < 0) {
				try { changelog = await (await get("https://cdn.jsdelivr.net/npm/${PACKAGE}@" + latest + "/CHANGELOG.md")).text() } catch {}
			}
			process.stdout.write(JSON.stringify({ latest, changelog }));
		})().catch(() => process.exit(1));
	`
	const run = spawnSync(process.execPath, ["-e", script], { encoding: "utf8", timeout: 7000, maxBuffer: 8 * 1024 * 1024 })
	if (run.status !== 0) return null
	try {
		const out = JSON.parse(run.stdout)
		return typeof out.latest === "string" ? out : null
	} catch {
		return null
	}
}

function readCache(file) {
	try {
		return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null
	} catch {
		return null
	}
}

/**
 * The latest release against the installed one, or null when the check is off
 * or the network gave no answer. `fresh` skips the cache (sable upgrade --check).
 *
 *   { installed, latest, behind, headlines: [{ version, lead }], more }
 */
export function updateCheck({ installed, env = process.env, now = Date.now(), cacheFile = UPDATE_CACHE, lookup = fetchLatest, fresh = false }) {
	if (!fresh && updateCheckDisabled(env)) return null
	let cache = fresh ? null : readCache(cacheFile)
	const age = cache ? now - cache.checked : Infinity
	if (!cache || age < 0 || age > (cache.latest ? DAY : HOUR)) {
		const found = lookup(installed)
		cache = {
			checked: now, latest: found?.latest ?? null, headlines: found?.changelog ? changelogHeadlines(found.changelog) : [],
			releases: found?.changelog?.match(/^## \d+\.\d+\.\d+/gm)?.map(h => h.slice(3)) ?? [],
			breaks: found?.changelog ? changelogBreaking(found.changelog).map(item => item.version) : [],
		}
		try {
			writeFileSync(cacheFile, JSON.stringify(cache))
		} catch {
			/* A read-only temp directory costs a lookup next time, nothing else. */
		}
	}
	if (!cache.latest) return null
	const behind = compareVersions(installed, cache.latest) < 0
	const since = behind ? (cache.headlines ?? []).filter((h) => compareVersions(h.version, installed) > 0 && compareVersions(h.version, cache.latest) <= 0) : []
	const breaking = cache.releases?.includes(installed) && cache.releases.includes(cache.latest)
		? cache.breaks.some(version => compareVersions(version, installed) > 0 && compareVersions(version, cache.latest) <= 0)
		: null
	return { installed, latest: cache.latest, behind, breaking, headlines: since.slice(0, MAX_HEADLINES), more: Math.max(0, since.length - MAX_HEADLINES) }
}

/** Only an interactive check can offer an install. The registry version will
 * be passed to the package manager, so require a stable numeric release. */
export function canOfferUpgrade(update, { tty, json, flags, env = process.env }) {
	return Boolean(tty && !json && !flags.has("stop-hook") && !flags.has("no-prompt") &&
		!updateCheckDisabled(env) && update?.behind && /^\d+\.\d+\.\d+$/.test(update.latest))
}

export async function confirmUpgrade(update, input = process.stdin, output = process.stdout) {
	const { createInterface } = await import("node:readline/promises")
	const rl = createInterface({ input, output })
	try {
		const warning = update.breaking == null ? "Release notes unavailable." : update.breaking ? "Breaking changes or migrations listed. Review before updating." : "No breaking changes listed."
		const answer = await rl.question(`\nSable ${update.installed} → ${update.latest}.${updateSummary(update)}\n${warning}\nInstall this release, migrate the app, refresh setup and rerun checks? [Y/n] `)
		return /^(y|yes)?$/i.test(answer.trim())
	} finally {
		rl.close()
	}
}

export function updateSummary(u) {
	if (!u.headlines.length) return ""
	return ` Since ${u.installed}: ${u.headlines.map((h) => `${h.lead} (${h.version})`).join(" | ")}${u.more ? ` | … ${u.more} more` : ""}.`
}
