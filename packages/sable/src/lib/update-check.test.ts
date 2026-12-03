import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
// @ts-expect-error Plain JS tool shipped with the CLI.
import { changelogHeadlines, updateCheck, updateCheckDisabled, updateSummary } from "../../scripts/update-check.mjs"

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

	it("survives a cache file that is not JSON", () => {
		const net = network("0.28.0")
		writeFileSync(cacheFile, "{")
		expect(updateCheck({ installed: "0.26.0", env: {}, cacheFile, lookup: net.lookup }).behind).toBe(true)
		expect(JSON.parse(readFileSync(cacheFile, "utf8")).latest).toBe("0.28.0")
	})
})
