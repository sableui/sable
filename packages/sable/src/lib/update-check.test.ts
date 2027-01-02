import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { PassThrough } from "node:stream"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
// @ts-expect-error Plain JS tool shipped with the CLI.
import { canOfferUpgrade, confirmUpgrade, upgradeNotes, breakingNotes, changelogBreaking, changelogHeadlines, updateCheck, updateCheckDisabled, updateSummary } from "../../scripts/update-check.mjs"

const CHANGELOG = [
	"# What's new",
	"",
	"## 0.28.0",
	"",
	"- **Doctor says when a newer\n  release is out.** Body.",
	"- **A second thing.** Body.",
	"",
	"## 0.27.0",
	"",
	"- **`sable gap`: a part Sable lacks goes on record.** Body.",
	"",
	"## 0.26.0",
	"",
	"- **SliderField.** Body.",
	"",
].join("\n")

const HOUR = 60 * 60 * 1000
let dir: string
let cacheFile: string

/** A lookup that counts its calls and answers with `latest`, or with nothing. */
function network(latest: string | null) {
	const calls: string[] = []
	const lookup = (installed: string) => {
		calls.push(installed)
		return latest ? { latest, changelog: CHANGELOG } : null
	}
	return { calls, lookup }
}

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "sable-update-"))
	cacheFile = join(dir, "cache.json")
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe("update offers", () => {
	const update = { installed: "0.26.0", latest: "0.28.0", behind: true, headlines: [] }
	it("only prompts in a human terminal for a stable newer release", () => {
		const terminal = { tty: true, json: false, flags: new Set(), env: {} }
		expect(canOfferUpgrade(update, terminal)).toBe(true)
		for (const options of [{ tty: false }, { json: true }, { flags: new Set(["stop-hook"]) }, { flags: new Set(["no-prompt"]) }, { env: { CI: "true" } }])
			expect(canOfferUpgrade(update, { ...terminal, ...options })).toBe(false)
		for (const other of [null, { ...update, behind: false }, { ...update, latest: "1.0.0-beta" }])
			expect(canOfferUpgrade(other, terminal)).toBe(false)
	})

	it.each([["yes", true], ["Y", true], ["", true], ["n", false], ["typo", false]] as const)("handles %j at the prompt", async (answer, accepted) => {
		const input = new PassThrough()
		const output = new PassThrough()
		const result = confirmUpgrade(update, input, output)
		input.end(answer + "\n")
		expect(await result).toBe(accepted)
		expect(output.read().toString()).toContain("0.26.0 → 0.28.0")
	})

	it("reserves missing history, major releases, migration steps and breaking notes for review", () => {
		const notes = (log = CHANGELOG, to = "0.28.0", steps: unknown[] = []) => upgradeNotes(log, "0.26.0", to, steps)
		expect(notes().autoMerge).toBe(true)
		expect(notes("", "0.28.0").autoMerge).toBe(false)
		expect(notes(CHANGELOG + "\n## 1.0.0\n", "1.0.0").autoMerge).toBe(false)
		expect(notes(CHANGELOG, "0.28.0", [{ version: "0.27.0", summary: "New defaults" }]).autoMerge).toBe(false)
		expect(notes(CHANGELOG.replace("A second thing", "Breaking: removed a prop")).autoMerge).toBe(false)
	})
})

describe("update check", () => {
	it("reads every bullet's lead from a changelog, joined across a line break", () => {
		expect(changelogHeadlines(CHANGELOG)[0]).toEqual({ version: "0.28.0", lead: "Doctor says when a newer release is out" })
		expect(changelogHeadlines(CHANGELOG)).toHaveLength(4)
	})

	it("is off in CI and wherever an off switch is set, without touching the network", () => {
		const net = network("0.28.0")
		for (const env of [{ CI: "true" }, { SABLE_NO_UPDATE_CHECK: "1" }, { NO_UPDATE_NOTIFIER: "1" }]) {
			expect(updateCheckDisabled(env)).toBeTruthy()
			expect(updateCheck({ installed: "0.26.0", env, cacheFile, lookup: net.lookup })).toBeNull()
		}
		expect(net.calls).toEqual([])
		expect(existsSync(cacheFile)).toBe(false)
	})

	it("says a project is behind, with what changed since its version and nothing older", () => {
		const net = network("0.28.0")
		const update = updateCheck({ installed: "0.26.0", env: {}, cacheFile, lookup: net.lookup })
		expect(update).toMatchObject({ installed: "0.26.0", latest: "0.28.0", behind: true, more: 0 })
		expect(update.headlines.map((h: { version: string }) => h.version)).toEqual(["0.28.0", "0.28.0", "0.27.0"])
		expect(updateSummary(update)).toContain("Since 0.26.0: Doctor says when a newer release is out (0.28.0)")
		expect(updateSummary(update)).not.toContain("SliderField")
	})

	it("says a project on the latest release is current, with nothing to list", () => {
		const update = updateCheck({ installed: "0.28.0", env: {}, cacheFile, lookup: network("0.28.0").lookup })
		expect(update).toMatchObject({ behind: false, headlines: [] })
		expect(updateSummary(update)).toBe("")
	})

	it("does not call a release ahead of npm behind", () => {
		expect(updateCheck({ installed: "0.29.0", env: {}, cacheFile, lookup: network("0.28.0").lookup }).behind).toBe(false)
	})

	it("asks once a day: a second run inside the day answers from the cache", () => {
		const net = network("0.28.0")
		const now = 1_000_000_000_000
		updateCheck({ installed: "0.26.0", env: {}, now, cacheFile, lookup: net.lookup })
		const again = updateCheck({ installed: "0.26.0", env: {}, now: now + 23 * HOUR, cacheFile, lookup: net.lookup })
		expect(net.calls).toHaveLength(1)
		expect(again.behind).toBe(true)
		updateCheck({ installed: "0.26.0", env: {}, now: now + 25 * HOUR, cacheFile, lookup: net.lookup })
		expect(net.calls).toHaveLength(2)
	})

	it("says nothing when the network gives no answer, and waits an hour before asking again", () => {
		const net = network(null)
		const now = 1_000_000_000_000
		expect(updateCheck({ installed: "0.26.0", env: {}, now, cacheFile, lookup: net.lookup })).toBeNull()
		expect(updateCheck({ installed: "0.26.0", env: {}, now: now + 0.5 * HOUR, cacheFile, lookup: net.lookup })).toBeNull()
		expect(net.calls).toHaveLength(1)
		updateCheck({ installed: "0.26.0", env: {}, now: now + 2 * HOUR, cacheFile, lookup: net.lookup })
		expect(net.calls).toHaveLength(2)
	})

	it("with fresh, asks now whatever the cache or the off switch says", () => {
		const net = network("0.28.0")
		updateCheck({ installed: "0.26.0", env: {}, cacheFile, lookup: net.lookup })
		const update = updateCheck({ installed: "0.26.0", env: { CI: "true" }, cacheFile, lookup: net.lookup, fresh: true })
		expect(net.calls).toHaveLength(2)
		expect(update.behind).toBe(true)
	})

	it("lists the breaking and migration entries between two versions, and nothing else", () => {
		const log = [
			"# What's new",
			"",
			"## 0.28.0",
			"",
			"- **A feature.** Body.",
			"- **Breaking: a prop moved.** `a` is\n  now `b`.",
			"",
			"## 0.27.0",
			"",
			"- **A fix.** Body. Migration: rename the token.",
			"",
			"## 0.26.0",
			"",
			"### Breaking",
			"",
			"- Removed `old`.",
			"",
			"### Added",
			"",
			"- A new thing.",
			"",
			"## 0.25.0",
			"",
			"- **Breaking: too old to matter.** Body.",
			"",
		].join("\r\n")
		const entries = changelogBreaking(log, { after: "0.25.0", through: "0.28.0" })
		expect(entries).toEqual([
			{ version: "0.28.0", text: "**Breaking: a prop moved.** `a` is now `b`." },
			{ version: "0.27.0", text: "**A fix.** Body. Migration: rename the token." },
			{ version: "0.26.0", text: "Removed `old`." },
		])
		expect(changelogBreaking(log, { after: "0.26.0", through: "0.27.0" })).toHaveLength(1)
		expect(breakingNotes(entries, { from: "0.25.0", to: "0.28.0" })).toContain("3 breaking or migration entries between 0.25.0 and 0.28.0")
		expect(breakingNotes([], { from: "0.27.0", to: "0.28.0" })).toBe("No breaking or migration entries between 0.27.0 and 0.28.0.")
	})

	it("survives a cache file that is not JSON", () => {
		const net = network("0.28.0")
		writeFileSync(cacheFile, "{")
		expect(updateCheck({ installed: "0.26.0", env: {}, cacheFile, lookup: net.lookup }).behind).toBe(true)
		expect(JSON.parse(readFileSync(cacheFile, "utf8")).latest).toBe("0.28.0")
	})
})
