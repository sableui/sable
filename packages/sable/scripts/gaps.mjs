/**
 * sable gap — record a capability Sable lacks, where the next person can find it.
 *
 * A build that needed something Sable does not ship used to say so in its
 * summary, and the summary ended with the session: the stand-in stayed in one
 * screen, unlabelled, and nobody could tell a deliberate stand-in from a
 * reinvention, or see the same need turn up twice. A gap is the record:
 *
 *   .sable/gaps.json  { gaps: [{ id, need, search, found, missing, standIn, near?, version, issue?, recorded }] }
 *
 * `search` is the catalog query that came back short and `found` is what it
 * returned at `version`, so the claim "nothing fits" carries its evidence.
 * `standIn` lists the files holding the app-built part; recording the same need
 * again adds its files, which is how a need that keeps coming back shows.
 *
 * On a later install `sable doctor` runs the search again. A result that was
 * not there before means Sable may now ship the part, and the note names it.
 * Nothing fails: a gap is a report, and the stand-in is allowed to stay.
 */
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { changelogMentions } from "./patches.mjs"

export const GAPS_FILE = join(".sable", "gaps.json")

/** The result kinds that can close a gap. A doc, an icon or a token cannot. */
const PART_KINDS = new Set(["component", "layout", "utility", "block", "pattern", "provider"])

const posix = (path) => path.replace(/\\/g, "/")

export function readGaps(root) {
	const path = join(root, GAPS_FILE)
	if (!existsSync(path)) return []
	let data
	try {
		data = JSON.parse(readFileSync(path, "utf8"))
	} catch {
		throw Object.assign(new Error(`${posix(GAPS_FILE)} is not valid JSON.`), { code: "ERR_GAPS_INVALID" })
	}
	if (!Array.isArray(data?.gaps)) throw Object.assign(new Error(`${posix(GAPS_FILE)} has no gaps array.`), { code: "ERR_GAPS_INVALID" })
	return data.gaps
}

function writeGaps(root, gaps) {
	const path = join(root, GAPS_FILE)
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, `${JSON.stringify({ gaps }, null, 2)}\n`)
}

/** A short stable id from the need: "a multi-line message field" → "multi-line-message-field". */
export function gapId(need) {
	const words = need
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
		.split(" ")
		.filter((w) => w && !["a", "an", "the", "for", "of", "to", "in", "on", "with", "and", "or", "that"].includes(w))
	return words.slice(0, 6).join("-").slice(0, 48) || "gap"
}

/**
 * What the installed catalog returns for a query, as `kind:Name` strings. Runs
 * the CLI's own search so the record holds exactly what an agent would have
 * seen. No results is an answer, not an error.
 */
export function catalogSearch(pkgRoot, query) {
	const env = { ...process.env }
	delete env.SABLE_CLI_LOG
	const run = spawnSync(process.execPath, [join(pkgRoot, "bin", "sable.mjs"), "search", query, "--json", "--limit", "8"], { encoding: "utf8", env })
	try {
		const out = JSON.parse(run.stdout)
		if (out.type === "error") return []
		return (out.data?.results ?? []).filter((r) => PART_KINDS.has(r.kind)).map((r) => `${r.kind}:${r.name}`)
	} catch {
		return []
	}
}

/**
 * One doctor note per recorded gap. `warn` when there is something to do: the
 * stand-in is gone, or the installed Sable returns a part it did not when the
 * gap was recorded. Never `fail`.
 */
export function gapChecks(pkgRoot, root, installed, search = catalogSearch) {
	let gaps
	try {
		gaps = readGaps(root)
	} catch (error) {
		return [{ status: "fail", name: "gaps", detail: error.message, fix: `Fix or delete ${posix(GAPS_FILE)}.` }]
	}
	return gaps.map((g) => {
		const name = `gap:${g.id}`
		const files = g.standIn ?? []
		const where = `${files.length} stand-in file${files.length === 1 ? "" : "s"}`
		if (files.length && !files.some((f) => existsSync(join(root, f))))
			return { status: "warn", name, detail: `"${g.need}": the stand-in is gone (${files.join(", ")}).`, fix: `sable gap ${g.id} --close` }
		if (g.version !== installed) {
			const before = new Set(g.found ?? [])
			const fresh = search(pkgRoot, g.search).filter((hit) => !before.has(hit))
			const notes = g.near ? changelogMentions(pkgRoot, g.near, g.version, installed) : []
			if (fresh.length || notes.length)
				return {
					status: "warn",
					name,
					detail: `"${g.need}" was recorded at ${g.version}. ${fresh.length ? `Sable ${installed} now returns ${fresh.map((hit) => hit.split(":")[1]).join(", ")} for "${g.search}".` : ""}${notes.length ? ` Changelog for ${g.near}: ${notes.join(" | ")}.` : ""}`.replace(/\s+/g, " "),
					fix: `If it does the job, use it in ${files.join(", ") || "the stand-in"} and run sable gap ${g.id} --close --with <Name>. If not, sable gap ${g.id} --keep.`,
				}
		}
		return { status: "info", name, detail: `"${g.need}" — missing: ${g.missing} (${where}${g.issue ? `; ${g.issue}` : ", not reported yet"}).` }
	})
}

/** The gaps as a report to paste upstream. One section per gap; the most repeated first. */
export function gapReport(gaps, { version, issues }) {
	if (!gaps.length) return "No Sable gaps recorded."
	const sorted = [...gaps].sort((a, b) => (b.standIn?.length ?? 0) - (a.standIn?.length ?? 0))
	return [
		`# Sable gaps (${gaps.length})`,
		"",
		`Recorded with \`sable gap\` against @sableui/react ${version}.${issues ? ` Report at ${issues}.` : ""}`,
		"",
		...sorted.flatMap((g) => [
			`## ${g.need}`,
			"",
			`- **Missing:** ${g.missing}`,
			`- **Searched:** \`sable search "${g.search}"\` at ${g.version} → ${g.found?.length ? g.found.map((hit) => hit.split(":")[1]).join(", ") : "nothing"}`,
			...(g.near ? [`- **Nearest:** ${g.near}`] : []),
			`- **Stand-ins (${g.standIn?.length ?? 0}):** ${(g.standIn ?? []).map((f) => `\`${f}\``).join(", ") || "none"}`,
			...(g.issue ? [`- **Reported:** ${g.issue}`] : []),
			"",
		]),
	].join("\n")
}

/* ── CLI ────────────────────────────────────────────────────────────────────── */

/** Like the shared flag parser, but a value flag may repeat (`--stand-in a --stand-in b`). */
function parseArgs(args, values, switches) {
	const flags = new Map()
	const positional = []
	for (let i = 0; i < args.length; i++) {
		const arg = args[i]
		if (values.includes(arg)) {
			if (!args[i + 1] || args[i + 1].startsWith("--")) throw Object.assign(new Error(`${arg} needs a value.`), { code: "ERR_BAD_ARGUMENT" })
			flags.set(arg, [...(flags.get(arg) ?? []), args[++i]])
		} else if (switches.includes(arg)) flags.set(arg, true)
		else if (arg.startsWith("--")) throw Object.assign(new Error(`Unknown flag: ${arg}`), { code: "ERR_BAD_ARGUMENT" })
		else positional.push(arg)
	}
	return { flags, positional }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
	const args = process.argv.slice(2)
	const json = args.includes("--json")
	const emit = (type, data, text) => process.stdout.write(json ? `${JSON.stringify({ type, data })}\n` : `${text}\n`)
	try {
		const pkgRoot = fileURLToPath(new URL("../", import.meta.url))
		const root = process.cwd()
		const pkg = JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8"))
		const installed = pkg.version
		const { flags, positional } = parseArgs(args, ["--search", "--missing", "--stand-in", "--near", "--issue", "--with"], ["--list", "--report", "--close", "--keep", "--json"])
		const one = (name) => flags.get(name)?.at(-1)
		const subject = positional.join(" ").trim()
		const gaps = readGaps(root)
		const byId = () => {
			const g = gaps.find((x) => x.id === subject)
			if (!g) throw Object.assign(new Error(subject ? `No recorded gap "${subject}".` : "Name the gap: sable gap <id> --close."), { code: "ERR_NO_GAP" })
			return g
		}
		if (flags.has("--report")) {
			const issues = /github\.com[/:]([^/]+\/[^/.]+)/.exec(pkg.repository?.url ?? "")?.[1]
			const text = gapReport(gaps, { version: installed, issues: issues ? `https://github.com/${issues}/issues` : null })
			emit("gap.report", { gaps, markdown: text }, text)
		} else if (flags.has("--close")) {
			const g = byId()
			writeGaps(root, gaps.filter((x) => x !== g))
			const by = one("--with")
			emit("gap.closed", { id: g.id, with: by ?? null, standIn: g.standIn }, `Closed "${g.need}"${by ? `: ${by} does the job` : ""}. ${by ? `Use it in ${g.standIn.join(", ")} and remove the stand-in.` : "The record is gone; the stand-in files are yours to keep or remove."}`)
		} else if (flags.has("--keep")) {
			const g = byId()
			Object.assign(g, { version: installed, found: catalogSearch(pkgRoot, g.search) })
			writeGaps(root, gaps)
			emit("gap.kept", g, `Kept "${g.need}" against ${installed}: still not covered.`)
		} else if (flags.has("--list") || !subject) {
			const checks = gapChecks(pkgRoot, root, installed)
			emit("gap.list", { gaps, checks }, checks.length ? checks.map((c) => `${c.status === "warn" ? "!" : c.status === "fail" ? "✗" : "·"} ${c.name} ${c.detail}${c.fix ? `\n    → ${c.fix}` : ""}`).join("\n") : "No Sable gaps recorded.")
		} else {
			const search = one("--search")
			const missing = one("--missing")
			const standIn = (flags.get("--stand-in") ?? []).flatMap((f) => f.split(",")).map((f) => posix(relative(root, resolve(root, f.trim())))).filter(Boolean)
			const id = gapId(subject)
			const existing = gaps.find((x) => x.id === id)
			if (!standIn.length) throw Object.assign(new Error("A gap names the file holding the stand-in: pass --stand-in <file>."), { code: "ERR_BAD_ARGUMENT" })
			const absent = standIn.filter((f) => f.startsWith("..") || !existsSync(join(root, f)))
			if (absent.length) throw Object.assign(new Error(`No such file in this project: ${absent.join(", ")}.`), { code: "ERR_BAD_ARGUMENT" })
			if (existing) {
				/* The same need again: add where it turned up. A need recorded from
				 * several places is the one worth a component. */
				existing.standIn = [...new Set([...(existing.standIn ?? []), ...standIn])]
				if (one("--issue")) existing.issue = one("--issue")
				writeGaps(root, gaps)
				emit("gap.recorded", { ...existing, repeated: true }, `"${existing.need}" is already recorded; it now has ${existing.standIn.length} stand-in file(s). A need that keeps coming back is worth reporting: sable gap --report.`)
			} else {
				if (!search || !missing)
					throw Object.assign(new Error('A gap records the search that came back short and what is missing: pass --search "<the sable search query>" and --missing "<the smallest part, variant, slot or prop that would cover it>".'), { code: "ERR_BAD_ARGUMENT" })
				const record = { id, need: subject, search, found: catalogSearch(pkgRoot, search), missing, standIn, ...(one("--near") ? { near: one("--near") } : {}), version: installed, ...(one("--issue") ? { issue: one("--issue") } : {}), recorded: new Date().toISOString().slice(0, 10) }
				writeGaps(root, [...gaps, record])
				emit(
					"gap.recorded",
					record,
					`Recorded "${subject}" as ${id} in ${posix(GAPS_FILE)}.\n  search "${search}" at ${installed} → ${record.found.length ? record.found.map((hit) => hit.split(":")[1]).join(", ") : "nothing"}\n  missing: ${missing}\n  stand-in: ${standIn.join(", ")}\nBuild the stand-in from Sable's parts and tokens. sable doctor searches again on every upgrade and says when Sable may cover it.\nsable gap --report prints every gap to send upstream.`,
				)
			}
		}
	} catch (error) {
		process.stderr.write(`${JSON.stringify({ type: "error", code: error.code ?? "ERR_GAP", message: error.message, suggestions: ["sable gap --list", "sable docs extending-a-component"] })}\n`)
		process.exitCode = 1
	}
}
