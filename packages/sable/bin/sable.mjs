#!/usr/bin/env node
/**
 * sable — the catalog, served at the size an agent can actually read.
 *
 *   pnpm exec sable pattern --list        # the canonical page shells, one line each
 *   pnpm exec sable pattern DashboardPage --skeleton
 *   pnpm exec sable block --list          # section-sized blocks: cards, forms, lists
 *   pnpm exec sable component Button --props
 *   pnpm exec sable search "date range"
 *   pnpm exec sable doctor
 *
 * Why this exists: `registry.json` and `llms-full.txt` each run to well over a
 * megabyte. Both
 * are complete and both are unreadable in a working context window, so in
 * practice an agent greps them, or skips them and writes what its training data
 * suggests — which for a library this new is nothing. The contract being
 * published is not the same as the contract being read.
 *
 * So the same generated artifacts get a retrieval surface: ask for one
 * component, one pattern, one token group, at one of three detail levels. It
 * runs from `node_modules`, offline, and it is versioned with the package it
 * describes, so it can't drift from your installed version. The hosted MCP
 * server (sableui.com/api/mcp, scripts/sable-mcp.mjs in the repo) answers from
 * this same file, run out of the published tarball of whichever version the
 * caller names, so the two can't disagree. The CLI stays the default because
 * it needs no network. The one exception is `doctor` asking npm, at most once
 * a day, whether a newer release is out (scripts/update-check.mjs).
 *
 * Three rules this file keeps:
 *   1. **Everything is derivable.** `--json` emits `{ type, data }` with a
 *      stable discriminator, so output can be consumed without scraping prose.
 *   2. **Failures are recoverable.** Every error carries a stable `code` and
 *      concrete `suggestions`. An agent that misspells a component name should
 *      be able to fix itself from the error rather than fall back to guessing.
 *   3. **`manifest` is generated from the same table that drives `--help`.** A
 *      hand-written capability list is a capability list that lies.
 */

import { spawnSync } from "node:child_process"
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, isAbsolute, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { skeletonize } from "../scripts/skeleton.mjs"
import { edits, iconSuggestions } from "../scripts/lint-rules.mjs"
import { claudeStopHook, installAgentSkill, installClaudeStopHook } from "../scripts/agent-setup.mjs"
import { adoptionReport, swapLines } from "../scripts/adoption.mjs"
import { patchChecks } from "../scripts/patches.mjs"
import { gapChecks, readGaps } from "../scripts/gaps.mjs"
import { browserCommand, readRuns, resolveLibrary } from "../scripts/design-inspect.mjs"
import { APP_TOKEN, artSummary, appTokenUse, materialReport, materialSummary } from "../scripts/app-extensions.mjs"
import { appFiles, appStylesheets } from "../scripts/app-files.mjs"
import { presetDriftChecks } from "../scripts/preset-drift.mjs"
import { breakingNotes, canOfferUpgrade, changelogBreaking, confirmUpgrade, updateCheck, updateSummary, upgradeNotes } from "../scripts/update-check.mjs"
import { sourcesCheck } from "../scripts/sources.mjs"
import { installAutoUpdate, LOCAL_SPEC } from "../scripts/auto-update.mjs"
import { MIGRATIONS, migrationChecks, runMigrations } from "../scripts/migrations.mjs"
import { detectFramework, detectPackageManager, fixWiring, fontsCheck, ignoreRunFiles, installCommand, providerSnippet, starterCssChecks, tailwindBuildCheck, viewportCheck } from "../scripts/wiring.mjs"

const HERE = dirname(fileURLToPath(import.meta.url))
const PKG_ROOT = join(HERE, "..")
let CWD = process.cwd()

/* ── The catalog. ───────────────────────────────────────────────────────────── */

const registryPath = join(PKG_ROOT, "registry.json")
if (!existsSync(registryPath)) {
	process.stderr.write(
		JSON.stringify({
			type: "error",
			code: "ERR_REGISTRY_MISSING",
			message: `No registry.json inside ${PKG_ROOT}. The installed @sableui/react is incomplete.`,
			suggestions: ["Reinstall @sableui/react", "Report this — registry.json is in the published files list"],
		}) + "\n",
	)
	process.exit(1)
}
const R = JSON.parse(readFileSync(registryPath, "utf8"))
const LLMS_DIR = join(PKG_ROOT, "llms")

/* ── The command table. Drives --help, `manifest`, and dispatch. ────────────── */

const DETAILS = ["brief", "compact", "full"]

const GLOBAL_FLAGS = [
	{ name: "--json", value: null, describe: "Emit a { type, data } envelope instead of text." },
	{ name: "--detail", value: DETAILS.join("|"), describe: "How much to print. Default: compact (brief for lists)." },
	{ name: "--dense", value: null, describe: "Drop prose, one fact per line. Token-efficient." },
	{ name: "--help", value: null, describe: "Print usage for the command." },
]

const COMMANDS = [
	{
		name: "target",
		summary: "Retrieve an optional platform's Sable component replacements and composition rules.",
		arg: { name: "platform", required: true },
		flags: [{ name: "--component", value: "Name", describe: "Retrieve one Sable-to-platform mapping. Omit for the whole map." }],
		returns: ["target", "target.component"],
	},
	{
		name: "preset",
		summary: "Browse the bundled themes, or create, validate and compile a portable Sable preset used by Canvas and builds.",
		arg: null,
		flags: [
			{ name: "--list", value: null, describe: "The bundled themes: what each looks like, its fonts and modes, and how to apply it." },
			{ name: "--template", value: null, describe: "Print a complete editable Sable preset JSON record." },
			{ name: "--check", value: "file.json", describe: "Validate the schema, the Sable token contract, and labels on brand and status fills (accept a pair with `exceptions`). Warns when a control fill or surface nearly matches the one beneath it." },
			{ name: "--css", value: "file.json", describe: "Generate scoped theme CSS from a validated preset." },
		],
		notes: [
			"Fonts: change them in `fonts` only. The template carries no font tokens, and --css writes them from there.",
			"Fields: for filled fields, set `theme-field` to `var(--muted)`, `theme-field-border` to `transparent`, and `theme-field-hover` to one step further. In some themes `--muted` and `--accent` are the same color, so check that the hover shows.",
		],
		returns: ["preset.list", "preset.template", "preset.check", "preset.css"],
	},
	{
		name: "patch",
		summary: "Fix a Sable component in place while the library fix ships: record why and how to check it, patch with your package manager, and have doctor re-check it on every upgrade.",
		arg: { name: "Component", required: false },
		flags: [
			{ name: "--reason", value: "text", describe: "What is wrong. Required to record a patch." },
			{ name: "--repro", value: "text", describe: "How to see it, so a later upgrade can be checked against it. Required to record a patch." },
			{ name: "--issue", value: "id", describe: "Where it was reported upstream." },
			{ name: "--file", value: "dist/lib/<module>.js", describe: "Also cover a shared module the component uses, or patch one on its own." },
			{ name: "--list", value: null, describe: "Each recorded patch and its state against the installed Sable." },
			{ name: "--keep", value: null, describe: "After an upgrade: the repro still fails on Sable's own files, so keep the patch against this version." },
			{ name: "--drop", value: null, describe: "The repro passes on Sable's own files: drop the record (and the patch)." },
		],
		returns: ["patch.recorded", "patch.list", "patch.kept", "patch.dropped"],
	},
	{
		name: "gap",
		summary: "Record a capability Sable lacks: the search that came back short, what is missing, and the file holding the stand-in. doctor searches again on every upgrade and says when Sable may cover it.",
		arg: { name: "need", required: false },
		flags: [
			{ name: "--search", value: "query", describe: "The sable search query that came back short. Its results are stored with the record. Required to record a gap." },
			{ name: "--missing", value: "text", describe: "The smallest part, variant, slot or prop that would cover the need. Required to record a gap. The parts whose own description comes closest are printed with the record, in case the search missed one." },
			{ name: "--stand-in", value: "file", describe: "The file holding the app-built stand-in. Repeat it, or record the same need again, for each place it turns up.", repeatable: true },
			{ name: "--near", value: "Component", describe: "The nearest Sable component, so doctor can cite its changelog on an upgrade." },
			{ name: "--issue", value: "id", describe: "Where it was reported upstream." },
			{ name: "--list", value: null, describe: "Each recorded gap and its state against the installed Sable." },
			{ name: "--report", value: null, describe: "Every gap as markdown to send upstream, the most repeated first." },
			{ name: "--close", value: null, describe: "sable gap <id> --close: Sable covers it now, or the stand-in is gone. Drops the record." },
			{ name: "--with", value: "Name", describe: "With --close: the Sable part that does the job." },
			{ name: "--keep", value: null, describe: "sable gap <id> --keep: after an upgrade, still not covered. Re-records the search against this version." },
		],
		returns: ["gap.recorded", "gap.list", "gap.report", "gap.closed", "gap.kept"],
	},
	{
		name: "sources",
		summary: "Write the @source lines for just the Sable modules this app imports, so Tailwind generates their classes and no others (about 49 KB minified and gzipped for all of Sable, about half that for a typical app). doctor fails while the file is stale.",
		arg: null,
		flags: [{ name: "--write", value: "file.css", describe: "Write the stylesheet there (e.g. src/sable-sources.css) instead of printing it." }],
		returns: ["sources"],
	},
	{
		name: "setup",
		summary: "Install the coding agent skill and project instructions, or opt in to daily Sable upgrade pull requests on GitHub.",
		arg: null,
		flags: [
			{ name: "--agent", value: null, describe: "Install skill entry files." },
			{ name: "--auto-update", value: null, describe: "Install a daily GitHub Actions workflow that proposes upgrades and merges verified, non-breaking releases." },
			{ name: "--target", value: "all|codex|claude|cursor", describe: "Host discovery directories. Default all; Codex and Cursor share .agents." },
			{ name: "--root", value: "dir", describe: "Write the entries in this ancestor instead, e.g. the repository root when Sable belongs to one workspace package. Run setup in that package." },
			{ name: "--update", value: null, describe: "Refresh unchanged managed entries after a package upgrade." },
			{ name: "--dry-run", value: null, describe: "Check and report the destination without writing files." },
			{ name: "--hook", value: null, describe: "Also add a Claude Code Stop hook that runs `sable check` to .claude/settings.json (Claude targets only). Without it, setup prints the hook and writes nothing there." },
			{ name: "--no-instructions", value: null, describe: "Skip the managed Sable block in AGENTS.md / CLAUDE.md. Without that block an agent uses the skill only when a request names it." },
		],
		returns: ["setup.agent", "setup.auto-update"],
	},
	{
		name: "manifest",
		summary: "This CLI's own capability manifest — commands, flags, response types, error codes.",
		arg: null,
		flags: [],
		returns: ["manifest"],
	},
	{
		name: "search",
		summary: "One ranked result set across components, providers, patterns, blocks, layout primitives, utilities, tokens, and docs.",
		arg: { name: "query", required: true },
		flags: [
			{ name: "--type", value: "component|provider|pattern|block|example|layout|utility|token|icon|doc", describe: "Restrict to one kind. `example` finds a component example by what it shows (\"multiple selection\", \"server errors\")." },
			{ name: "--limit", value: "n", describe: "Cap results. Default 20." },
		],
		returns: ["search"],
	},
	{
		name: "check",
		summary: "Run before declaring a build done: doctor, lint and grade in one pass, then what was measured on the rendered page, what no tool judged, and the review steps that remain. A pass is about the code, never approval of the design. Exits 1 if any check fails.",
		arg: { name: "path...", required: false },
		flags: [
			{ name: "--ignore", value: "glob", repeatable: true, describe: "Skip matching paths in lint and grade. Repeatable. Without it, check uses the --ignore globs of the package.json script that runs sable-lint." },
			{ name: "--review", value: "review.json", describe: "Also require recorded review evidence (as sable grade --review)." },
			{ name: "--icons", value: "icons.json", describe: "Icon names the app adds, as for sable grade --icons." },
			{ name: "--root", value: "dir", describe: "Check this project directory instead of the current one. Under --stop-hook it is relative to $CLAUDE_PROJECT_DIR." },
			{ name: "--no-prompt", value: null, describe: "Report available upgrades without prompting in a terminal." },
			{ name: "--stop-hook", value: null, describe: "Agent Stop-hook mode: checks the project at $CLAUDE_PROJECT_DIR (plus --root); on failure prints the summary to stderr and exits 2, so the agent keeps working instead of ending its turn." },
		],
		returns: ["check"],
	},
	{
		name: "component",
		summary: "A component's contract: props, subcomponents, a11y, tokens, examples. Any public export works: a part, a motion part, Icon, a layout primitive, provider, pattern or block answers with its own entry.",
		arg: { name: "Name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the catalog instead." },
			{ name: "--group", value: "Group", describe: "With --list: filter by taxonomy group." },
			{ name: "--register", value: "page|workspace|either", describe: "With --list: filter by register." },
			{ name: "--props", value: null, describe: "Props table only." },
			{ name: "--examples", value: null, describe: "Examples only, imports included." },
			{ name: "--example", value: "label", describe: "One example by its label (case-insensitive), imports included. Labels come from --examples or search." },
			{ name: "--a11y", value: null, describe: "Accessibility contract only." },
		],
		returns: ["component.list", "component.detail", "component.props", "component.examples", "component.example", "component.a11y"],
	},
	{
		name: "pattern",
		summary: "Canonical page shells. Read the skeleton first, copy the code second.",
		arg: { name: "Name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the patterns instead." },
			{ name: "--skeleton", value: null, describe: "Composition tree only — no fixtures, no copy." },
			{ name: "--code", value: null, describe: "Full source with its import line." },
		],
		returns: ["pattern.list", "pattern.detail", "pattern.skeleton", "pattern.code"],
	},
	{
		name: "block",
		summary: "Section-sized compositions — a sign-in card, a pricing card. Smaller than a page shell; copy the code and edit its content.",
		arg: { name: "Name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the blocks instead." },
			{ name: "--family", value: "family", describe: "With --list: one family only (e.g. \"Commerce\")." },
			{ name: "--skeleton", value: null, describe: "Composition tree only — no fixtures, no copy." },
			{ name: "--code", value: null, describe: "Full source with its import line." },
		],
		returns: ["block.list", "block.detail", "block.skeleton", "block.code"],
	},
	{
		name: "layout",
		summary: "Layout primitives and the layout doctrine.",
		arg: { name: "Name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the primitives instead." },
			{ name: "--doctrine", value: null, describe: "The layout rules only." },
		],
		returns: ["layout.list", "layout.detail", "layout.doctrine"],
	},
	{
		name: "provider",
		summary: "App-level providers (SableThemeProvider, IconProvider, MotionProvider, ToastProvider, …): where to mount each, props, and examples.",
		arg: { name: "Name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the providers instead." },
			{ name: "--props", value: null, describe: "Props table only." },
			{ name: "--examples", value: null, describe: "Examples only, imports included." },
		],
		returns: ["provider.list", "provider.detail", "provider.props", "provider.examples"],
	},
	{
		name: "icon",
		summary: "The icon names <Icon name> renders with the bundled set. Check a name before using it: an unknown one renders nothing.",
		arg: { name: "name", required: false },
		flags: [],
		returns: ["icon.list", "icon.detail"],
	},
	{
		name: "token",
		summary: "The token contract, with intent — what each token means and what it is NOT.",
		arg: { name: "group|token|family", required: false },
		flags: [{ name: "--list", value: null, describe: "List the groups." }],
		returns: ["token.list", "token.group", "token.detail", "token.family", "token.app"],
	},
	{
		name: "utility",
		summary: "The CSS utility layer, with intent — relative surfaces, frames, state variants, scroll policies, motion recipes, type tiers — and what each replaces.",
		arg: { name: "name", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the utilities, grouped by family." },
			{ name: "--family", value: "family", describe: "With --list: one family only (e.g. \"relative surface\")." },
		],
		returns: ["utility.list", "utility.detail"],
	},
	{
		name: "docs",
		summary: "The package's own guides (AGENTS, README, CONTRIBUTING, DESIGN, CHANGELOG) and the llms/ markdown mirrors: per-component pages, task walkthroughs, token intent.",
		arg: { name: "slug", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List every doc slug." },
			{ name: "--kind", value: "package|components|layout|patterns|blocks|foundations|reference|tasks|taste", describe: "With --list: one kind." },
			{ name: "--section", value: "heading", repeatable: true, describe: "Print one section by its heading, or by enough of it to be unambiguous. Repeatable." },
		],
		notes: ["Start a long guide with --detail brief: its core, then its sections and when to read each. Without it, docs prints the whole guide."],
		returns: ["docs.list", "docs.detail"],
	},
	{
		name: "doctor",
		summary: "Check this project's Sable wiring, and warn when its UI barely uses Sable (adoption). Exits 1 on any wiring failure.",
		arg: null,
		flags: [
			{ name: "--fix", value: null, describe: "Apply the fixes that need no judgment (imports in order, @source, the Vite starter's stylesheet removed, missing packages, Vite dedupe and Tailwind plugin, fonts, IconProvider in a starter entry), print the rest, then check again." },
			{ name: "--dry-run", value: null, describe: "Report what --fix would change without writing or installing anything." },
			{ name: "--no-install", value: null, describe: "With --fix: print install commands instead of running them." },
		],
		returns: ["doctor", "doctor.fix"],
	},
	{
		name: "init",
		summary: "Wire Sable into this app in one step: install what is missing, fix what doctor flags, remove the Vite starter's own page styles, git-ignore what sable inspect and capture rewrite, install the agent skill, print the provider snippet for your root, then run doctor. Vite and Next.js get every step; other setups get the packages and stylesheet, and the rest printed.",
		arg: null,
		flags: [
			{ name: "--dry-run", value: null, describe: "Report every change without writing or installing anything." },
			{ name: "--no-agent", value: null, describe: "Skip the agent skill (sable setup --agent)." },
			{ name: "--no-instructions", value: null, describe: "Install the skill but skip its managed block in AGENTS.md / CLAUDE.md." },
			{ name: "--hook", value: null, describe: "Also add the Claude Code Stop hook that runs `sable check` before a task can end. In a terminal, init asks; elsewhere it only prints the hook." },
			{ name: "--no-hook", value: null, describe: "Don't ask about the Stop hook." },
			{ name: "--no-install", value: null, describe: "Print install commands instead of running them." },
		],
		returns: ["init"],
	},
	{
		name: "migrate",
		summary: "Fix app code that a Sable release broke: rewrites renamed components, props, values, tokens, themes and imports, and lists each use that needs a decision at file:line. It reads the app's own source: not design/, docs/, output/, archive/, research/ or public/ beside it, and nothing git-ignored; name a path to limit it, or to include one of those. upgrade runs it; run it yourself when the package was updated another way.",
		arg: { name: "path...", required: false },
		flags: [
			{ name: "--from", value: "version", describe: "The Sable version the app was on. Limits the run to later releases, and also lists uses of changed defaults and callbacks, which look the same before and after." },
			{ name: "--dry-run", value: null, describe: "List every file and place that would change, without writing anything." },
		],
		returns: ["migrate"],
	},
	{
		name: "upgrade",
		summary: "Update @sableui/react to the latest release, fix the app code its breaking changes affect (sable migrate), then run the new version's init: skill entries and the AGENTS.md / CLAUDE.md block refreshed, wiring checked, adoption reported. Safe on an app that is already set up.",
		arg: null,
		flags: [
			{ name: "--check", value: null, describe: "Ask npm whether a newer release is out and what changed, and install nothing." },
			{ name: "--to", value: "version", describe: "Install this exact release instead of latest." },
			{ name: "--since", value: "version", describe: "Print the changelog's breaking and migration entries after that version, up to the installed one, and install nothing. upgrade prints them itself after an install." },
			{ name: "--dry-run", value: null, describe: "Print the update command and preview init's changes without installing or writing anything." },
			{ name: "--no-install", value: null, describe: "Skip the package update (you updated it yourself); just run the installed version's migrate and init." },
			{ name: "--no-migrate", value: null, describe: "Leave app code alone; sable migrate --from <version> runs that step later." },
			{ name: "--hook", value: null, describe: "Passed to init: add the Claude Code Stop hook." },
			{ name: "--no-hook", value: null, describe: "Passed to init: don't ask about the Stop hook." },
			{ name: "--no-instructions", value: null, describe: "Passed to init: skip the AGENTS.md / CLAUDE.md block." },
		],
		returns: ["init", "upgrade.check", "upgrade.notes"],
	},
	{
		name: "grade",
		summary: "Static contract checks and evidence review. Original compositions carry no penalty; no automatic taste score.",
		arg: { name: "dir...", required: false },
		flags: [
			{ name: "--template", value: null, describe: "Print the review evidence JSON template." },
			{ name: "--review", value: "review.json", describe: "Check captures, observations, iterations, and the source fingerprint." },
			{ name: "--strict", value: null, describe: "Exit 1 for contract findings or missing/incomplete/unresolved review evidence." },
			{ name: "--cli-log", value: "file.jsonl", describe: "Include retrieval usage from a SABLE_CLI_LOG file." },
			{ name: "--icons", value: "icons.json", describe: 'Icon names the app adds with composeIconSets, as { "names": [...] }. Default: .sable/icons.json when present.' },
			{ name: "--ignore", value: "glob", repeatable: true, describe: "Skip matching paths in the checks, with the same globs as sable-lint --ignore. Repeatable." },
		],
		returns: ["grade.score", "grade.template"],
	},
	{
		name: "inspect",
		summary: "Measure a rendered page against the foundation rules lint cannot see (line length, centered paragraphs, orphaned headings, hung quotes, shared baselines, faint frames and dividers, color share, the number of font sizes and control heights on a screen, text that runs out of its box, a page that scrolls sideways), name layouts that often read as generic, each with a question to answer, and with --captures save the screenshots a visual review needs. Suggestions, never failures, and never design approval.",
		arg: { name: "url", required: false },
		flags: [
			{ name: "--list", value: null, describe: "List the checks and the foundation each comes from." },
			{ name: "--widths", value: "px,px", describe: "Viewport widths to measure at. Default: the widths in .sable/inspect.json, else 1280,390,1920,2560." },
			{ name: "--edges", value: null, describe: "Measure both sides of up to six CSS width breakpoints spread across the selected range. Uses readable stylesheets on the first view and simple px, em and rem media queries." },
			{ name: "--fits", value: null, describe: "Treat the page as a screen that fits the window: report a page that scrolls, and anything the window or a clipping box cuts. A screen that always should says so itself, with data-sable-fits." },
			{ name: "--mode", value: "light|dark|both", describe: "Color mode to measure in; both when the product ships light and dark. Default: as served." },
			{ name: "--captures", value: "dir", describe: "Also save the capture set a visual review needs: each width and mode full page, the first width in grayscale and after three presses of Tab. Lists them with what to judge in each." },
			{ name: "--grayscale", value: "file.png", describe: "Also save a grayscale capture of the page, to check hierarchy without hue." },
			{ name: "--probe", value: null, describe: "Print the in-page probe, for a browser tool to evaluate when the project has no Puppeteer or Playwright." },
			{ name: "--report", value: "file.json", describe: "Format the JSON a --probe evaluation returned." },
			{ name: "--accept", value: "check", describe: "Record that a finding follows the user's direction, so it is not raised again. Needs --reason." },
			{ name: "--reason", value: "text", describe: "With --accept: whose direction it follows, in a sentence." },
		],
		notes: [
			'Sizes: a desktop app, TV or kiosk declares its own once in .sable/inspect.json, e.g. { "widths": [1440, 1024], "heights": [900, 700] }. heights is optional and pairs with widths by position. --widths overrides both.',
			'Fits the window: put data-sable-fits on an element of a screen that must not scroll (data-sable-fits="1024" when it fits from 1024px wide and scrolls below), and every run checks it at every size.',
			"In a project that uses Sable, each run is noted in .sable/inspect-last.json, so sable check can say what was measured and when. It changes on every run: keep it in .gitignore (sable init adds it), and commit .sable/inspect.json.",
			"Browser: Puppeteer or Playwright (or their -core packages) from the app, else from beside Sable. PUPPETEER_EXECUTABLE_PATH is the full path of the Chrome or Edge to drive; puppeteer-core still has to be installed to drive it.",
		],
		returns: ["inspect", "inspect.checks", "inspect.probe", "inspect.accepted"],
	},
	{
		name: "assets",
		summary: "Preview local images and fonts in a contact sheet. Check responsive cover crops, text contrast over an image and font fallback for your own words.",
		arg: { name: "file-or-folder", required: true },
		flags: [
			{ name: "--list", value: null, describe: "List supported files and bytes only. No browser or output files." },
			{ name: "--frames", value: "WxH,WxH", describe: "One to four image frame sizes in CSS pixels. Default: 1280x600,768x512,390x520." },
			{ name: "--keep", value: "L,T,R,B", describe: "The subject to preserve in one image, in percentages of the original. Reports object-position per frame and any unavoidable clipping." },
			{ name: "--text-box", value: "L,T,R,B", describe: "Measure contrast in this rectangle on each cropped frame. Coordinates are percentages of the frame." },
			{ name: "--ink", value: "RRGGBB", describe: "Text color for --text-box. Defaults to checking both black and white." },
			{ name: "--sample", value: "text", describe: "Render these words in each font and report which fonts the browser used." },
			{ name: "--out", value: "dir", describe: "Write sheet.png and assets.json to a fresh review folder here. Default: .sable/captures/assets." },
		],
		notes: [
			"Use local JPEG, PNG, WebP, AVIF, GIF, SVG, WOFF2, WOFF, TTF or OTF files. One folder level, 16 files, 16 MiB each, 64 MiB total. Uses the browser from sable inspect. Keep private previews local.",
			"Boxes are left,top,right,bottom measured from the upper left, each from 0 to 100. Example: sable assets hero.jpg --keep 60,10,85,70 --text-box 5,20,40,50 --ink ffffff",
			"Check the final page separately. CSS effects, transparency, animation and text wrapping can change the result.",
		],
		returns: ["assets.list", "assets.review"],
	},
	{
		name: "capture",
		summary: "Photograph every screen and state a review needs: list them once in design/captures.json, with the steps that reach an open dialog, a later step of a flow or a refused form, and this takes each at laptop, phone and large-monitor width, in light and dark, with contact sheets and an index. Reports a picture that may be wrong (a chart that has not drawn, the wrong color mode) as suspect and a step that did not work as failed.",
		arg: { name: "file", required: false },
		flags: [
			{ name: "--template", value: null, describe: "Print a starter captures file." },
			{ name: "--base", value: "url", describe: "Where the app is running. Default: base in the file." },
			{ name: "--serve", value: "dir", describe: "Photograph a built folder (dist) with no server running." },
			{ name: "--only", value: "name,name", repeatable: true, describe: "Retake these screens and keep the rest of the set. Repeatable." },
			{ name: "--out", value: "dir", describe: "Where to save. Default: out in the file, else .sable/captures. Use a folder per review round to keep the earlier ones." },
			{ name: "--mode", value: "light|dark|both", describe: "Only this color mode. Default: the modes in the file, else both." },
			{ name: "--widths", value: "px,px", describe: "Only these widths. Default: the widths in the file, else those in .sable/inspect.json, else 1440, 390, 1920 and 2560, the two large ones in one mode." },
			{ name: "--jobs", value: "n", describe: "Pages open at once. Default: 2, or 4 with --serve. Drops to 1 by itself when the server drops requests." },
			{ name: "--record", value: "name|/path", describe: "Film one screen as it loads and runs its steps, instead of photographing the set: every frame, a strip, how much each frame changed, anything that changed and changed back, and the longest frame. A path needs no captures file." },
			{ name: "--motion", value: null, describe: "Leave animation on. Off by default: the page is asked for reduced motion, and what still moves is finished before the picture." },
			{ name: "--strict", value: null, describe: "Check every requiredStates screen at its planned sizes and modes. End interactive recipes with waitFor on one visible result. Missing results or suspect captures exit 1." },
		],
		notes: [
			"The file: design/captures.json, or a .mjs with a default export when a step needs code: async (page, { size, width, mode }) => {}, where page is the Puppeteer or Playwright page.",
			"A screen: name, path, and optionally steps, note, widths, modes, fullPage, motion, storage. The file takes the same defaults, plus base, serve, out, scale and timeout (ms a step may take; 5000).",
			'A step does one thing: click, hover, scrollTo or waitFor a target; { "type": "text", "into": target }; { "press": "Mod+k" }; { "wait": 500 }. A target is { "role": "button", "name": "Save" }, { "text": "Save" } or { "selector": ".row" }, with "nth" for a later match. "on": "mobile" runs a step at that size only.',
			'With --strict, list requiredStates by screen name. The final waitFor matches exact text or names, ignoring case and whitespace. Use a specific selector such as "#edit:focus" to check keyboard return. Run a partial retake or --record separately without --strict.',
			"Saved as <name>-<desktop|mobile>-<light|dark>.png, the whole page, or one window when a dialog or menu is open. captures.json lists them.",
			"Color mode is set through the preference SableThemeProvider stores, whatever the key. Another stored preference is found where it can be, and otherwise named in storage: { \"my-key\": \"{mode}\" }.",
			"A page has 20 seconds to load and a step written as code 30 (or timeout, when longer). After that the report says what it was waiting for.",
			`Browser: the one sable inspect drives. Without a library, run: npm install -D puppeteer-core (it drives the Chrome or Edge you have), or puppeteer, which brings its own.`,
		],
		returns: ["capture", "capture.recording", "capture.template"],
	},
	{
		name: "brief",
		summary: "Print the creative brief to fill in before a build: twelve plain questions about the product, its look and its limits, each with examples and the part of Sable it controls.",
		arg: null,
		flags: [{ name: "--template", value: null, describe: "Print the blank brief as Markdown. Save it as design/brief.md; a build reads it there." }],
		notes: ["Help with the answers: sable docs writing-a-creative-brief"],
		returns: ["brief.template"],
	},
	{
		name: "learn",
		summary: "Retrieve design lessons and record evidence-backed lessons in this project's .sable directory.",
		arg: null,
		flags: [
			{ name: "--search", value: "query", describe: "Search packaged and local design lessons." },
			{ name: "--list", value: null, describe: "List available design lessons." },
			{ name: "--show", value: "id", describe: "Read one lesson and its provenance." },
			{ name: "--template", value: null, describe: "Print a lesson JSON template." },
			{ name: "--record", value: "file.json", describe: "Validate and save a local lesson with before/after evidence." },
			{ name: "--check", value: null, describe: "Validate the local lesson collection." },
		],
		returns: ["learn.list", "learn.detail", "learn.template", "learn.recorded", "learn.check"],
	},
	{
		name: "lint",
		summary: "Run the design contract against this project (delegates to sable-lint).",
		arg: { name: "dir...", required: false },
		flags: [
			{ name: "--rules", value: null, describe: "List the rules." },
			{ name: "--ignore", value: "glob", repeatable: true, describe: "Skip matching paths. Repeatable." },
			{ name: "--since", value: "version", describe: "What the contract added since that version." },
		],
		returns: ["lint"],
	},
	{
		name: "atlas",
		summary: "Retrieve annotated visual references with viewable evidence and contrasting design approaches.",
		arg: null,
		flags: [
			{ name: "--list", value: null, describe: "List the packaged visual atlas." },
			{ name: "--search", value: "query", describe: "Find references by audience, task, material, or composition." },
			{ name: "--show", value: "id", describe: "Read one reference and verified absolute capture paths." },
			{ name: "--mode", value: "persuade|operate|read|experience", describe: "Restrict to a visitor's task mode." },
			{ name: "--family", value: "slug", describe: "Restrict to a design family." },
			{ name: "--limit", value: "n", describe: "Cap results." },
			{ name: "--contrast", value: null, describe: "Diversify relevant results across design families." },
			{ name: "--check", value: null, describe: "Verify the entire atlas schema, capture paths, and hashes." },
		],
		returns: ["atlas.list", "atlas.detail", "atlas.check"],
	},
	{
		name: "prefer",
		summary: "Remember contextual design comparisons, with human and agent judgments kept distinct.",
		arg: null,
		flags: [
			{ name: "--template", value: null, describe: "Print a preference record template." },
			{ name: "--record", value: "file.json", describe: "Save an immutable comparison and pin its evidence." },
			{ name: "--list", value: null, describe: "List recorded comparisons; human records by default." },
			{ name: "--search", value: "query", describe: "Search judgments within an explicit scope." },
			{ name: "--scope", value: "kind:value", describe: "Exact personal, project, brand, or task-type context." },
			{ name: "--reviewer", value: "human|agent|all", describe: "Include declared human choices or agent observations." },
			{ name: "--check", value: null, describe: "Validate all stored comparisons and evidence." },
		],
		returns: ["prefer.list", "prefer.template", "prefer.recorded", "prefer.check"],
	},
	{
		name: "explore",
		summary: "Validate three rendered directions and create a local anonymous comparison with preference export.",
		arg: null,
		flags: [
			{ name: "--template", value: null, describe: "Print a brief and three-direction manifest template." },
			{ name: "--check", value: "file.json", describe: "Check structural variation and desktop/mobile/interaction evidence." },
			{ name: "--compare", value: "file.json", describe: "Create a local comparison HTML page in .sable/comparisons." },
		],
		returns: ["explore.template", "explore.check", "explore.comparison"],
	},
]

const ERROR_CODES = [
	{ code: "ERR_TARGET_MISSING", when: "The installed package is missing its optional target mapping artifact." },
	{ code: "ERR_PRESET_INVALID", when: "A preset is missing required metadata, semantic values, or uses unsupported tokens or CSS." },
	{ code: "ERR_PRESET_CONTRAST", when: "A label on a brand or status fill (primary, sidebar-primary, highlight, destructive, success, tone-warning, tone-info) misses 4.5:1 or APCA Lc 60. Apply the suggested pair, or record an `exceptions` entry with a reason." },
	{ code: "ERR_PRESET_PRIMARY_MARK", when: "The brand color as a line, dot or ring (primary-mark) misses 3:1 on background, card or muted. The message names the token and value to set." },
	{ code: "ERR_PRESET_PRIMARY_TEXT", when: "The brand color as text (primary-text) misses 4.5:1 on background, card or muted. The message names the token and value to set." },
	{ code: "ERR_AGENT_SETUP", when: "The packaged skill is missing, the destination is linked, or existing local edits would be overwritten." },
	{ code: "ERR_INIT", when: "sable init ran outside an app root (no package.json)." },
	{ code: "ERR_UPGRADE", when: "sable upgrade ran where @sableui/react is not a dependency, the package manager's update failed, or --check could not reach the npm registry." },
	{ code: "ERR_GAPS_INVALID", when: ".sable/gaps.json is not valid JSON or has no gaps array." },
	{ code: "ERR_NO_GAP", when: "sable gap --close or --keep named a gap that is not recorded." },
	{ code: "ERR_GAP", when: "sable gap stopped for a reason with no code of its own." },
	{ code: "ERR_PATCHES_INVALID", when: "The patch record in .sable has no patches array." },
	{ code: "ERR_NO_PATCH", when: "sable patch --keep or --drop named a component with no recorded patch." },
	{ code: "ERR_PATCH_EXISTS", when: "The component already has a patch record." },
	{ code: "ERR_UNKNOWN_FILE", when: "sable patch --file names a file the package does not publish." },
	{ code: "ERR_PATCH", when: "sable patch stopped for a reason with no code of its own." },
	{ code: "ERR_SOURCES", when: "sable sources stopped for a reason with no code of its own." },
	{ code: "ERR_USAGE", when: "sable migrate or upgrade got a version or path it cannot use, or ran where there is no package.json." },
	{ code: "ERR_UNKNOWN_COMMAND", when: "The first argument is not a command." },
	{ code: "ERR_MISSING_ARGUMENT", when: "A command that requires an argument got none." },
	{ code: "ERR_UNKNOWN_COMPONENT", when: "No component by that name. `suggestions` carries near matches." },
	{ code: "ERR_UNKNOWN_PATTERN", when: "No pattern by that name." },
	{ code: "ERR_UNKNOWN_BLOCK", when: "No block by that name." },
	{ code: "ERR_UNKNOWN_LAYOUT", when: "No layout primitive by that name." },
	{ code: "ERR_UNKNOWN_TOKEN_GROUP", when: "No token group or token by that name." },
	{ code: "ERR_UNKNOWN_UTILITY", when: "No utility or variant by that name. `suggestions` carries near matches." },
	{ code: "ERR_UNKNOWN_DOC", when: "No package guide or doc mirror by that slug, or no single section of it by that heading. `suggestions` carries near matches and the package guides, or the guide's sections." },
	{ code: "ERR_UNKNOWN_PROVIDER", when: "No provider by that name. `suggestions` carries near matches." },
	{ code: "ERR_UNKNOWN_ICON", when: "No icon by that name in the contract. `suggestions` carries the names to use instead." },
	{ code: "ERR_UNKNOWN_EXAMPLE", when: "The component has no example with that label. `suggestions` carries near matches as commands." },
	{ code: "ERR_LINT_INPUT", when: "sable lint --json: a path to lint does not exist." },
	{ code: "ERR_CHECK_FAILED", when: "sable check: doctor, lint, or grade failed. `data.checks` names which." },
	{ code: "ERR_BAD_FLAG", when: "A flag value is outside its allowed set." },
	{ code: "ERR_NO_RESULTS", when: "A search matched nothing." },
	{ code: "ERR_REGISTRY_MISSING", when: "The installed package has no registry.json." },
	{ code: "ERR_GRADE_INPUT", when: "The grade input path, flag, or review JSON cannot be read." },
	{ code: "ERR_INSPECT", when: "sable inspect could not open or measure the page, or --accept named an unknown check or gave no reason." },
	{ code: "ERR_INSPECT_NO_BROWSER", when: "No Puppeteer or Playwright in the project or beside Sable. `suggestions` carries the install command." },
	{ code: "ERR_INSPECT_BROWSER_MISSING", when: "The browser library is installed and no browser it can drive is." },
	{ code: "ERR_INSPECT_CONFIG", when: ".sable/inspect.json has widths or heights that cannot be used." },
	{ code: "ERR_INSPECT_REPORT", when: "The file given to --report is not what the probe returned." },
	{ code: "ERR_CAPTURE", when: "sable capture stopped for a reason with no code of its own." },
	{ code: "ERR_CAPTURE_CONFIG", when: "The captures file is missing, or names a screen, step or size that cannot be used." },
	{ code: "ERR_CAPTURE_BASE", when: "Nothing is answering at the address to photograph." },
	{ code: "ERR_ASSETS", when: "The asset selection, crop or preview could not be processed." },
	{ code: "ERR_LESSON_INVALID", when: "A design lesson is missing required observations or evidence." },
	{ code: "ERR_LESSON_EXISTS", when: "Recording a design lesson would overwrite an existing lesson." },
	{ code: "ERR_UNKNOWN_LESSON", when: "No packaged or local design lesson has the requested id." },
	{ code: "ERR_LESSON_IO", when: "A design lesson file cannot be read or written." },
	{ code: "ERR_ATLAS_INVALID", when: "An atlas annotation, capture path, or artifact hash fails validation." },
	{ code: "ERR_ATLAS_IO", when: "The installed visual atlas cannot be read." },
	{ code: "ERR_UNKNOWN_REFERENCE", when: "No visual reference has the requested id." },
	{ code: "ERR_UNKNOWN_FAMILY", when: "The requested visual family is not present in the atlas." },
	{ code: "ERR_BAD_ARGUMENT", when: "An atlas mode or limit has an invalid value." },
	{ code: "ERR_PREFERENCE_INVALID", when: "A preference, scope, provenance, artifact, or record operation fails validation." },
	{ code: "ERR_EXPLORATION_INVALID", when: "A direction specification, artifact, or comparison operation fails validation." },
]

/* ── Args. ──────────────────────────────────────────────────────────────────── */

/**
 * Global flags belong to `sable`, not to the command, so every command accepts
 * them. The parser reads the command's own flag table to know which flags are
 * switches: a switch never takes the next word as its value, so
 * `sable component --dense Button` names Button rather than setting
 * `--dense=Button`. A command that delegates to a script gets argv with the
 * flags only `sable` understands (`--dense`, `--detail`) taken out, because the
 * scripts reject flags they do not know — which is how `sable learn --search
 * "…" --dense` used to fail with "Unknown flag: --dense" while `--help` listed
 * `--dense` as global.
 */
const argv = process.argv.slice(2)
const GLOBAL_VALUE_FLAGS = new Set(GLOBAL_FLAGS.filter((f) => f.value).map((f) => f.name.slice(2)))
const SABLE_ONLY_FLAGS = new Set(["dense", "detail"])
const command = (() => {
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i]
		if (!a.startsWith("--")) return a
		if (!a.includes("=") && GLOBAL_VALUE_FLAGS.has(a.slice(2))) i++
	}
	return undefined
})()
const SPEC = new Map(
	[...GLOBAL_FLAGS, ...(COMMANDS.find((c) => c.name === command)?.flags ?? [])].map((f) => [f.name.slice(2), f]),
)
const flags = new Map()
const positional = []
/** argv for a delegating command: everything after the command word, minus sable-only flags. */
const forwarded = []
for (let i = 0; i < argv.length; i++) {
	const a = argv[i]
	if (!a.startsWith("--")) {
		positional.push(a)
		if (positional.length > 1) forwarded.push(a)
		continue
	}
	const eq = a.indexOf("=")
	const name = eq === -1 ? a.slice(2) : a.slice(2, eq)
	const spec = SPEC.get(name)
	const takesValue = eq === -1 && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") && (spec ? spec.value !== null : true)
	const value = eq !== -1 ? a.slice(eq + 1) : takesValue ? argv[++i] : true
	// Repeatable flags (`--ignore`) keep every value; everything else keeps the last.
	if (flags.has(name) && spec?.repeatable) flags.set(name, [flags.get(name)].flat().concat(value))
	else flags.set(name, spec?.repeatable ? [value] : value)
	if (!SABLE_ONLY_FLAGS.has(name)) {
		// The scripts read a flag and its value as two words, so --widths=1280 is split for them.
		if (eq === -1) forwarded.push(...(value === true ? [a] : [a, value]))
		else forwarded.push(...(spec?.value && value ? [`--${name}`, value] : [a]))
	}
}

const JSON_OUT = flags.has("json")
const DENSE = flags.has("dense")
const rest = positional.slice(1)

/* ── Usage log. Opt-in, off unless SABLE_CLI_LOG names a file. ──────────────────
 *
 * Why: when generated code comes out wrong, "the agent ignored the CLI" and "the
 * agent used the CLI and it did not help" look identical from the outside, and
 * they have opposite fixes — one is a placement problem, the other a content
 * problem. Without a record there is no way to tell them apart, so every
 * conclusion about whether this retrieval surface earns its keep is a guess.
 *
 * One JSONL line per invocation. No network, no identifiers, no arguments beyond
 * the command and flag NAMES — a search query can carry a consumer's product
 * details, so values are deliberately not recorded. Failures to write are
 * swallowed: telemetry must never be able to break the tool it observes.
 */
const LOG_PATH = process.env.SABLE_CLI_LOG
const START = Date.now()
/* What the invocation printed to stdout, in bytes: the cost of the answer in an
 * agent's context. Counted only while logging, by wrapping the stream's write. */
let OUT_BYTES = 0
if (LOG_PATH) {
	const write = process.stdout.write.bind(process.stdout)
	process.stdout.write = (chunk, ...args) => {
		OUT_BYTES += Buffer.byteLength(chunk)
		return write(chunk, ...args)
	}
}
function logInvocation(exitCode, errorCode) {
	if (!LOG_PATH) return
	try {
		appendFileSync(
			LOG_PATH,
			`${JSON.stringify({
				ts: new Date().toISOString(),
				version: R.version,
				command: command ?? null,
				flags: [...flags.keys()].sort(),
				detail: flags.get("detail") ?? null,
				json: JSON_OUT,
				exitCode,
				...(errorCode ? { errorCode } : null),
				ms: Date.now() - START,
				bytes: OUT_BYTES,
			})}\n`,
		)
	} catch {
		/* A log that breaks the CLI is worse than no log. */
	}
}

/* ── Output. Every success is `{ type, data }`; every failure carries a code. ── */

function ok(type, data, text) {
	if (JSON_OUT) process.stdout.write(`${JSON.stringify({ type, data }, null, DENSE ? 0 : 1)}\n`)
	else process.stdout.write(`${typeof text === "function" ? text() : text}\n`)
	logInvocation(0)
	process.exit(0)
}

function fail(code, message, suggestions = []) {
	if (JSON_OUT) {
		process.stdout.write(`${JSON.stringify({ type: "error", code, message, suggestions })}\n`)
	} else {
		process.stderr.write(`[sable] ${code}: ${message}\n`)
		for (const s of suggestions) process.stderr.write(`  → ${s}\n`)
	}
	logInvocation(1, code)
	process.exit(1)
}

/**
 * Near matches for an unknown name. This is the difference between an error an
 * agent can act on and one it can only retry: "no component named `Buton`" sends
 * it back to guessing, "did you mean Button" ends the loop in one step.
 */
function nearest(name, candidates, max = 3) {
	const q = name.toLowerCase()
	return candidates
		.map((c) => ({ c, d: c.toLowerCase().includes(q) || q.includes(c.toLowerCase()) ? 0 : edits(q, c.toLowerCase()) }))
		.filter((x) => x.d <= Math.max(3, Math.floor(q.length / 2)))
		.sort((a, b) => a.d - b.d)
		.slice(0, max)
		.map((x) => x.c)
}

function detailLevel(fallback = "compact") {
	const v = flags.get("detail")
	if (v === undefined || v === true) return fallback
	if (!DETAILS.includes(v)) fail("ERR_BAD_FLAG", `--detail must be one of ${DETAILS.join(", ")}.`, DETAILS)
	return v
}

const bullet = (s) => `  • ${s}`
const section = (title, lines) => (lines.length ? `\n${DENSE ? title : `${title}:`}\n${lines.join("\n")}` : "")

/* ── Catalog accessors. ─────────────────────────────────────────────────────── */

const COMPONENTS = R.components ?? []
const PATTERNS = R.patterns?.items ?? []
const BLOCKS = R.blocks?.items ?? []
const PRIMITIVES = R.layoutPrimitives?.primitives ?? []
const TOKEN_GROUPS = Object.keys(R.tokens ?? {})
const UTILITIES = R.utilities?.items ?? []

const importLine = (name) => `import { ${name} } from "@sableui/react"`

const PROVIDERS = R.providers?.items ?? []
const findProvider = (name) => PROVIDERS.find((p) => p.name.toLowerCase() === String(name).toLowerCase())

/**
 * Exported parts by name → the entry that documents them. `PropertyRow`,
 * `WorkspaceBar`, `CollapsibleIndicator` and `Panel` are real exports with no
 * entry of their own, and `sable component PropertyRow` used to answer
 * ERR_UNKNOWN_COMPONENT — so an agent that knew the right name concluded the
 * part did not exist and built its own. A part shared by two entries (a
 * MenuRadioGroup under Menu and SettingsMenu) resolves to the first.
 */
const PARTS = new Map()
for (const c of COMPONENTS)
	for (const s of c.subcomponents ?? []) {
		const sub = typeof s === "string" ? { name: s.split(/\s+[—-]\s+/)[0].trim(), description: s } : s
		if (sub.name && !PARTS.has(sub.name.toLowerCase())) PARTS.set(sub.name.toLowerCase(), { parent: c, part: sub })
	}
const findPart = (name) => PARTS.get(String(name).toLowerCase())

/** The layout primitive a part belongs to: `Col` is documented under Columns. */
const LAYOUT_PARTS = new Map(PRIMITIVES.flatMap((m) => (m.subcomponents ?? []).filter((s) => s.name).map((s) => [s.name.toLowerCase(), { parent: m, part: s }])))
const findPrimitive = (name) => PRIMITIVES.find((m) => m.name.toLowerCase() === String(name).toLowerCase()) ?? LAYOUT_PARTS.get(String(name).toLowerCase())?.parent

/**
 * Root exports with no catalog entry of their own: the motion parts, Icon, and
 * two helpers. The guides tell an agent to use Reveal, and `sable component
 * Reveal` answered that no such component exists. The prop names are checked
 * against the package's real types by a test, so an entry here cannot drift.
 */
const VIEW_PROPS = [
	{ name: "once", type: "boolean", default: "true", description: "Stop watching after the first time it comes into view." },
	{ name: "amount", type: "number", default: "0.15", description: "How much of it must be visible to count, 0 to 1." },
	{ name: "rootMargin", type: "string", description: 'IntersectionObserver margin, e.g. "0px 0px -10% 0px".' },
]
const OTHER_EXPORTS = [
	{
		name: "Reveal", group: "Motion", docs: "choosing-motion", keywords: ["scroll", "fade", "entrance", "arrival", "in view", "stagger"],
		summary: "Fades and lifts its children in the first time they scroll into view. Shows them at once when motion is reduced. Use it on a few arrivals, not on every section.",
		props: [{ name: "as", type: "ElementType", default: '"div"', description: "The element to render." }, { name: "delay", type: "number", description: "Wait this many ms after the trigger, to stagger siblings." }, { name: "when", type: "boolean", default: "true", description: "Hold until this is true, even once in view." }, ...VIEW_PROPS],
		examples: [{ label: "Reveal on scroll", imports: 'import { Card, Reveal } from "@sableui/react"', code: "<Reveal delay={80}>\n\t<Card>…</Card>\n</Reveal>" }],
	},
	{
		name: "TextReveal", group: "Motion", docs: "choosing-motion", keywords: ["scroll", "headline", "word", "stagger", "entrance"],
		summary: "Brings a line of text in word by word, or letter by letter, when it scrolls into view. Screen readers get the whole string.",
		props: [{ name: "text", type: "string", description: "The text. Required." }, { name: "as", type: "ElementType", default: '"span"', description: "The element to render, e.g. h2." }, { name: "split", type: '"word" | "char"', default: '"word"', description: "Letter by letter suits short strings only." }, { name: "stagger", type: "number", default: "40", description: "Delay between units, in ms." }, { name: "when", type: "boolean", default: "true", description: "Hold until this is true, even once in view." }, ...VIEW_PROPS],
		examples: [{ label: "Headline", imports: 'import { TextReveal } from "@sableui/react"', code: '<TextReveal as="h2" className="text-heading-1" text="Permanent by design." />' }],
	},
	{
		name: "Presence", group: "Motion", docs: "choosing-motion", keywords: ["exit", "enter", "unmount", "animate out", "transition"],
		summary: "Animates one child in when show turns true, and out before it unmounts. Sable's overlays already do this for themselves.",
		props: [{ name: "show", type: "boolean", description: "False plays the exit, then unmounts. Required." }, { name: "children", type: "ReactElement", description: "One element that accepts a ref. Required." }, { name: "duration", type: "{ enter?: number; exit?: number }", description: "In ms. Defaults to the theme's enter and exit durations." }, { name: "easing", type: "{ enter?: string; exit?: string }", description: "Defaults to decelerate in, accelerate out." }, { name: "offset", type: "number", default: "8", description: "How far it travels, in px." }, { name: "onExitComplete", type: "() => void", description: "Runs once the child has unmounted." }],
		examples: [{ label: "Animate out before unmounting", imports: 'import { Presence } from "@sableui/react"', code: "<Presence show={open}>\n\t<div>…</div>\n</Presence>" }],
	},
	{
		name: "Burst", group: "Motion", docs: "choosing-motion", keywords: ["confetti", "celebrate", "like", "particles"],
		summary: "A small ring and dots thrown outward after an action the person chose, such as a like or a finished task. Place it in a relative wrapper around the glyph.",
		props: [{ name: "trigger", type: "unknown", description: "Plays each time this value changes, never on mount. Required." }, { name: "palette", type: "readonly PaletteColor[]", default: '["pink", "purple", "blue", "orange"]', description: "Palette families the dots take in turn." }, { name: "count", type: "number", default: "7", description: "How many places dots fly from." }, { name: "particle", type: "ReactNode", description: "Throw copies of this instead of dots." }, { name: "playOnMount", type: "boolean", default: "false", description: "For a glyph that appears because of the action." }, { name: "motion", type: '"full" | "subtle" | "off"', description: "It renders only at full." }],
		examples: [{ label: "After a like", imports: 'import { Burst, Icon } from "@sableui/react"', code: '<span className="relative inline-flex">\n\t<Icon name="heart" />\n\t<Burst trigger={likes} />\n</span>' }],
	},
	{
		name: "ViewTransitionName", group: "Motion", docs: "choosing-motion", keywords: ["shared element", "morph", "route", "page transition", "startViewTransition"],
		summary: "Names an element so it morphs into the one with the same name during startViewTransition, such as a thumbnail becoming the detail page's image.",
		props: [{ name: "name", type: "string", description: "The shared name. One visible element per name. Required." }, { name: "as", type: "ElementType", default: '"div"', description: "The element to render." }],
		examples: [{ label: "Morph between routes", imports: 'import { ViewTransitionName, startViewTransition } from "@sableui/react"', code: "<ViewTransitionName name={`cover-${id}`}>…</ViewTransitionName>\n// startViewTransition(() => navigate(href))" }],
	},
	{
		name: "Icon", group: "Icons", docs: null, keywords: ["glyph", "svg", "symbol"],
		summary: "Draws a named icon from the set mounted on IconProvider. Renders nothing for a name the set does not have: check with sable icon <name>.",
		props: [{ name: "name", type: "string", description: "A name from the set. Required." }, { name: "variant", type: '"regular" | "solid"', description: "Overrides the provider's default." }, { name: "spin", type: "boolean", description: "Spins it." }, { name: "className", type: "string", description: 'Size and color, e.g. "text-xl text-muted-foreground". Never a type utility.' }, { name: "title", type: "string", description: "Accessible label. Leave it out when the icon is decorative." }],
		examples: [{ label: "Beside a label", imports: 'import { Icon } from "@sableui/react"', code: '<Icon name="gear" className="text-base text-muted-foreground" />' }],
	},
	{
		name: "Density", group: "Foundations", docs: "spacing", keywords: ["compact", "comfortable", "control height", "register"],
		summary: "Sets the control and row sizes for everything inside it, so a dense table can sit on a roomy page.",
		props: [{ name: "value", type: '"compact" | "comfortable"', description: "The sizes to use inside. Required." }],
		examples: [],
	},
	{
		name: "SableThemeScript", group: "Foundations", docs: "color-mode", keywords: ["flash", "dark mode", "head", "ssr"],
		summary: "An inline script for the document head that sets the saved theme and color mode before the first paint, so the page does not flash.",
		props: [{ name: "defaultPreference", type: '"system" | "light" | "dark"', default: '"system"', description: "Pass what SableThemeProvider gets, or the two disagree." }, { name: "defaultThemeId", type: "string", description: "As on the provider." }, { name: "customThemes", type: "readonly ThemeManifest[]", description: "As on the provider." }, { name: "colorStorageKey", type: "string", description: "As on the provider." }, { name: "themeStorageKey", type: "string", description: "As on the provider." }, { name: "nonce", type: "string", description: "A CSP nonce for the inline script." }],
		examples: [{ label: "Next.js layout", imports: 'import { SableThemeScript } from "@sableui/react"', code: '<html lang="en" suppressHydrationWarning>\n\t<head><SableThemeScript defaultPreference="dark" /></head>\n\t…\n</html>' }],
	},
	...[
		["useInView", ["scroll", "visible", "intersection"], "Returns a ref and whether that element is on screen. Reveal and TextReveal are built on it.", "const { ref, inView } = useInView({ once: true, amount: 0.15 })"],
		["startViewTransition", ["route", "morph", "page transition"], "Runs an update inside a browser view transition. Runs it at once where that is unsupported or motion is reduced.", "startViewTransition(() => navigate(href))"],
		["useMotion", ["policy", "preference"], "Reads and sets the motion policy: enabled says whether motion plays, expressive whether flourishes do.", "const { enabled, expressive } = useMotion()"],
		["useReducedMotion", ["prefers-reduced-motion", "accessibility"], "True when the system asks for reduced motion. CSS motion already follows it; use this for motion you drive in JavaScript.", "const reduced = useReducedMotion()"],
		["useShake", ["error", "invalid", "refuse"], "Shakes an element when an answer is refused, such as a wrong code.", 'const { shake, shakeProps } = useShake()\n<div className="motion-shake" {...shakeProps}>…</div>'],
		["useAutoSize", ["resize", "width", "label swap"], "Eases an element to its new size when its content changes in place, such as Copy becoming Copied.", null],
	].map(([name, keywords, summary, code]) => ({ name, group: "Motion", docs: "choosing-motion", keywords, summary, props: [], examples: code ? [{ label: "Use", imports: `import { ${name} } from "@sableui/react"`, code }] : [] })),
]
const findOther = (name) => OTHER_EXPORTS.find((e) => e.name.toLowerCase() === String(name).toLowerCase())

/** An export no entry lists as a part (a `…Portal`, a `Toast…` helper): the component whose name it starts with. */
function ownerOf(name) {
	const exported = Object.keys(R.propSurface?.items ?? {}).find((n) => n.toLowerCase() === String(name).toLowerCase())
	if (!exported) return null
	const owner = [...COMPONENTS].sort((a, b) => b.name.length - a.name.length).find((c) => exported.startsWith(c.name) || exported.startsWith(`Alert${c.name}`))
	if (!owner) return null
	return { parent: owner, part: { name: exported, description: `Props: ${R.propSurface.items[exported].join(", ")}.` } }
}

/**
 * Names models carry over from other libraries. A fuzzy match sends them
 * somewhere wrong (Box → Checkbox, Container → FontPicker), so a miss on one of
 * these names Sable's answer instead.
 */
const ELSEWHERE = {
	box: "Sable has no Box: lay out with Stack or Row (sable layout Stack), paint an area with sable-surface (sable utility sable-surface).",
	container: "Sable has no Container: a page's width is a Region (sable layout Region).",
	flex: "Sable has no Flex: use Stack for a column, Row for a row (sable layout Stack).",
	modal: "Sable's modal is Dialog (sable component Dialog).",
	text: "Sable has no Text: write p or span with the type scale (sable docs typography).",
	typography: "Sable has no Typography component: write semantic elements with the type scale (sable docs typography).",
	heading: "Sable has no Heading: write h1–h6 with the type scale (sable docs typography).",
}

/**
 * A name asked for under the wrong command is answered with its real entry. An
 * agent knows it wants AspectBox, not which family files it, and an error that
 * names the right command costs a second call to say the same thing. `from` is
 * the command that missed; returns only when no other family has the name.
 */
function answerElsewhere(name, from) {
	const key = String(name).toLowerCase()
	const has = (items) => items.some((x) => x.name.toLowerCase() === key)
	if (from !== "component" && (has(COMPONENTS) || findPart(name) || findOther(name))) cmdComponent()
	if (from !== "layout" && findPrimitive(name)) cmdLayout()
	if (from !== "provider" && findProvider(name)) cmdProvider()
	if (from !== "pattern" && has(PATTERNS)) cmdPattern()
	if (from !== "block" && has(BLOCKS)) cmdBlock()
	if (from !== "component" && ownerOf(name)) cmdComponent()
}

function findComponent(name) {
	const hit = COMPONENTS.find((c) => c.name.toLowerCase() === name.toLowerCase())
	if (hit) return hit
	const part = findPart(name) ?? ownerOf(name)
	if (part) return { ...part.parent, partOf: part.parent.name, part: part.part }
	const redirect = ELSEWHERE[name.toLowerCase()]
	fail(
		"ERR_UNKNOWN_COMPONENT",
		`No component named "${name}".`,
		[
			...(redirect ? [redirect] : nearest(name, [...COMPONENTS, ...PROVIDERS, ...PRIMITIVES, ...OTHER_EXPORTS].map((c) => c.name).concat([...PARTS.values()].map((p) => p.part.name))).map((n) => `Did you mean ${n}?`)),
			`sable search "${name}" — searches summaries and keywords too`,
			"sable component --list",
		],
	)
}

/* ── manifest ───────────────────────────────────────────────────────────────── */

function cmdManifest() {
	const data = {
		name: "sable",
		version: R.version,
		package: R.name,
		describes: { components: COMPONENTS.length, patterns: PATTERNS.length, blocks: BLOCKS.length, layoutPrimitives: PRIMITIVES.length },
		envelope: { success: "{ type, data }", error: "{ type: 'error', code, message, suggestions }" },
		globalFlags: GLOBAL_FLAGS,
		commands: COMMANDS,
		errorCodes: ERROR_CODES,
	}
	ok("manifest", data, () =>
		[
			`sable ${R.version} — ${COMPONENTS.length} components, ${PATTERNS.length} patterns, ${BLOCKS.length} blocks, ${PRIMITIVES.length} layout primitives.`,
			"",
			"Commands:",
			...COMMANDS.map((c) => `  ${(c.name + (c.arg ? ` <${c.arg.name}>` : "")).padEnd(22)}${c.summary}`),
			"",
			"Global flags:",
			...GLOBAL_FLAGS.map((f) => `  ${(f.name + (f.value ? ` <${f.value}>` : "")).padEnd(32)}${f.describe}`),
			"",
			"Machine-readable: sable manifest --json",
		].join("\n"),
	)
}

/* ── search ─────────────────────────────────────────────────────────────────── */

function cmdSearch() {
	const query = rest.join(" ").trim()
	if (!query) fail("ERR_MISSING_ARGUMENT", "search needs a query.", ['sable search "date range"'])
	const type = flags.get("type")
	const limit = Number(flags.get("limit")) || 20
	const q = query.toLowerCase()
	// Function words match nearly every entry by substring ("on" is inside
	// "background"), so in a phrase like "hover color on a surface" they only add
	// noise. Dropped unless the query is nothing but them.
	const STOPWORDS = new Set(["a", "an", "the", "on", "of", "in", "to", "for", "with", "and", "or", "is", "my"])
	const allTerms = q.split(/\s+/).filter(Boolean)
	const contentTerms = allTerms.filter((t) => !STOPWORDS.has(t))
	const terms = contentTerms.length ? contentTerms : allTerms

	/** Name hits outrank keyword hits outrank prose hits — an exact name is never buried.
	 * A keyword that IS the term (or the whole query) outranks one that merely
	 * contains it: `segmented` is what ToggleGroup is called, while the well
	 * behind it is only described as a "segmented track". It also outranks a name
	 * that has the term as one word of several (`logo` is the Avatar before the
	 * `logout` icon), and a name with the term inside a word (diaLOGOverlay)
	 * barely counts. */
	const score = (fields) => {
		let s = 0
		const nameWords = fields.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
		const keywords = (fields.keywords ?? []).map((k) => k.toLowerCase())
		if (terms.length > 1 && keywords.includes(q)) s += 80
		for (const t of terms) {
			if (fields.name.toLowerCase() === t) s += 100
			else if (`-${nameWords}`.includes(`-${t}`)) s += 40
			else if (fields.name.toLowerCase().includes(t)) s += 15
			if (keywords.includes(t)) s += terms.length === 1 ? 45 : 30
			else if (keywords.some((k) => k.includes(t))) s += 20
			if ((fields.text ?? "").toLowerCase().includes(t)) s += 5
		}
		return s
	}

	const pool = []
	if (!type || type === "component")
		for (const c of COMPONENTS) {
			pool.push({ kind: "component", name: c.name, summary: c.summary, status: c.status, group: c.group, ...(c.composition ? { reference: true, parts: c.composition } : {}), _s: score({ name: c.name, keywords: c.keywords, text: `${c.summary} ${c.usage?.description ?? ""}` }) })
			// Parts are found by their own name and description: `WorkspaceBar` and
			// `PropertyRow` are what a need is called, and they used to match nothing
			// (or rank ColorField first, for a word in its prose). A part's hit names
			// its entry, which is where its contract lives.
			for (const s of c.subcomponents ?? []) {
				if (typeof s !== "object" || !s.name || PARTS.get(s.name.toLowerCase())?.parent !== c) continue
				pool.push({ kind: "component", name: s.name, partOf: c.name, summary: `${s.description ?? ""} Part of ${c.name}.`.trim(), status: c.status, group: c.group, _s: score({ name: s.name, text: s.description ?? "" }) })
			}
		}
	if (!type || type === "component")
		for (const e of OTHER_EXPORTS)
			pool.push({ kind: "component", name: e.name, summary: e.summary, group: e.group, _s: score({ name: e.name, keywords: e.keywords, text: e.summary }) })
	if (!type || type === "provider")
		for (const p of PROVIDERS)
			pool.push({ kind: "provider", name: p.name, summary: p.summary, _s: score({ name: p.name, keywords: ["provider", ...(p.companions ?? [])], text: `${p.summary} ${p.placement ?? ""}` }) })
	if (!type || type === "pattern")
		for (const p of PATTERNS)
			pool.push({ kind: "pattern", name: p.name, summary: p.summary, _s: score({ name: p.name, keywords: p.keywords, text: `${p.summary} ${p.intent ?? ""}` }) })
	if (!type || type === "block")
		for (const b of BLOCKS)
			pool.push({ kind: "block", name: b.name, summary: b.summary, family: b.family, _s: score({ name: b.name, keywords: [b.family.toLowerCase()], text: `${b.summary} ${b.intent ?? ""}` }) })
	if (!type || type === "layout")
		for (const m of PRIMITIVES)
			pool.push({ kind: "layout", name: m.name, summary: m.summary, _s: score({ name: m.name, keywords: m.keywords, text: m.summary }) })
	if (!type || type === "layout")
		for (const { parent, part } of LAYOUT_PARTS.values())
			pool.push({ kind: "layout", name: part.name, partOf: parent.name, summary: part.description ?? "", _s: score({ name: part.name, text: part.description ?? "" }) })
	if (!type || type === "utility")
		for (const u of UTILITIES)
			pool.push({ kind: "utility", name: u.name, summary: u.intent, family: u.family, _s: score({ name: u.name, keywords: u.keywords, text: `${u.intent} ${u.whenToUse}` }) })
	if (!type || type === "token")
		for (const t of R.tokens?.semantic ?? [])
			pool.push({ kind: "token", name: t.name, summary: t.intent, _s: score({ name: t.name, text: `${t.intent} ${t.whenToUse ?? ""}` }) })
	// Other sets' names count as keywords, so `check-circle` finds `circle-check`.
	if (!type || type === "icon") {
		const aliases = Object.entries(R.iconContract?.aliases ?? {})
		for (const name of R.iconContract?.names ?? [])
			pool.push({ kind: "icon", name, summary: `<Icon name="${name}" />`, _s: score({ name, keywords: aliases.filter(([, to]) => to === name).map(([from]) => from), text: "" }) })
	}
	if (!type || type === "doc") {
		// Docs are found by slug AND title, compared with punctuation dropped on
		// both sides: "next.js" is the slug `nextjs`, "set up" is in "setup".
		const flat = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "")
		const flatQ = flat(q)
		for (const d of docSlugs()) {
			const title = docTitle(d.path)
			const slug = flat(d.slug)
			const head = flat(title)
			let s = score({ name: d.slug, text: `${d.kind} ${title}` })
			if (terms.length > 1 && flatQ && (slug.includes(flatQ) || head.includes(flatQ))) s += 50
			for (const t of terms) {
				const n = flat(t)
				if (!n || n === t) continue // plain terms were scored above
				if (slug === n) s += 100
				else if (slug.includes(n)) s += 40
				if (head.includes(n)) s += 20
			}
			pool.push({ kind: "doc", name: d.slug, summary: title || `${d.kind} mirror`, _s: s })
		}
	}
	if (!type || type === "example")
		for (const c of COMPONENTS)
			for (const e of c.examples ?? []) {
				const s = scoreExample(c, e, { q, terms })
				if (s > 0) pool.push({ kind: "example", name: `${c.name} › ${e.label}`, component: c.name, label: e.label, summary: `Uses ${exampleParts(e).join(", ")}.`, _s: s })
			}

	// Ties resolve in the order AGENTS.md tells an agent to resolve a need:
	// a component first, then a pattern or primitive, then a utility, then a
	// token. "segmented" should land on ToggleGroup before the well behind it.
	const KIND_ORDER = ["component", "provider", "pattern", "block", "example", "layout", "utility", "token", "icon", "doc"]
	// A popular label ("Controlled value") exists on dozens of components, so
	// examples are capped twice: per component, and as a share of the list, or
	// one query would bury every component under its own examples.
	const perComponent = new Map()
	let examples = 0
	const hits = pool
		.filter((h) => h._s > 0)
		.sort((a, b) => b._s - a._s || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
		.filter((h) => {
			if (h.kind !== "example" || type === "example") return true
			const n = perComponent.get(h.component) ?? 0
			if (n >= 2 || examples >= Math.max(3, Math.ceil(limit / 3))) return false
			perComponent.set(h.component, n + 1)
			examples++
			return true
		})
		.slice(0, limit)
	if (!hits.length)
		fail("ERR_NO_RESULTS", `Nothing matched "${query}".`, [
			"sable component --list",
			"sable pattern --list",
			"Try a single word — search is term-wise, not phrase-wise",
		])

	// Patterns, blocks and composition components are designed arrangements,
	// not behaviour: references to use when their layout fits the brief. Marked
	// so an agent does not take the nearest one as the required answer.
	const results = hits.map(({ _s, ...h }) => ({
		...h,
		...(h.kind === "pattern" || h.kind === "block" ? { reference: true } : {}),
		retrieve:
			h.kind === "example"
				? `sable component ${h.component} --example "${h.label.replace(/"/g, '\\"')}"`
				: h.partOf
					? h.kind === "layout" ? `sable layout ${h.partOf}` : `sable component ${h.partOf} --props`
					: `sable ${h.kind === "doc" ? "docs" : h.kind} ${h.name}`,
	}))
	const anyReference = results.some((h) => h.reference)
	ok("search", { query, count: results.length, results }, () =>
		[
			...results.map((h) =>
				DENSE
					? `${h.kind}/${h.name}${h.reference ? " (reference)" : ""}`
					: `${h.kind.padEnd(9)} ${`${h.name}${h.reference ? " ◇" : ""}`.padEnd(24)} ${h.partOf ? `(part of ${h.partOf}) ` : ""}${firstSentence(h.summary ?? "")}`,
			),
			...(anyReference && !DENSE
				? ["", "◇ a reference layout: use it when it fits the brief, or compose your own from Sable's parts. Either is fine. Behavior components (controls, overlays, fields) are always used, never rebuilt."]
				: []),
		].join("\n"),
	)
}

/** The names an example imports: the parts it composes. */
const exampleParts = (e) =>
	(e.imports ?? "")
		.split(/[{}]/)[1]
		?.split(",")
		.map((s) => s.trim())
		.filter(Boolean) ?? []

/** Every component and prop an example's code uses, lowercased: `<Combobox multiple items=…>` → combobox, multiple, items. */
const exampleIdentifiers = (e) => {
	const ids = new Set(exampleParts(e).map((p) => p.toLowerCase()))
	for (const [, tag] of (e.code ?? "").matchAll(/<([A-Z]\w*)/g)) ids.add(tag.toLowerCase())
	for (const [, prop] of (e.code ?? "").matchAll(/\s([a-z][A-Za-z]+)(?==|[\s/>])/g)) ids.add(prop.toLowerCase())
	return ids
}

/**
 * An example is found by what it shows, not by the component it belongs to. The
 * label carries the intent ("Multiple selection", "Server errors"); the code
 * names the parts and props it relies on; the parent component's name counts,
 * but less than the component itself scores, so "Combobox" still lands on the
 * component and "multiple combobox" lands on its example. An example qualifies
 * only by its own label, or — for a phrase — by covering every term with its
 * code: otherwise every example that renders a Button answers "button".
 */
function scoreExample(c, e, { q, terms }) {
	const label = e.label.toLowerCase()
	const ids = exampleIdentifiers(e)
	const parent = c.name.toLowerCase()
	const keywords = (c.keywords ?? []).map((k) => k.toLowerCase())
	let s = terms.length > 1 && label === q ? 60 : 0
	let labelHit = false
	let codeHit = false
	let covered = 0
	for (const t of terms) {
		const inLabel = label.includes(t)
		const inCode = ids.has(t) ? 10 : [...ids].some((id) => id.includes(t)) ? 4 : 0
		const inParent = parent === t ? 15 : parent.includes(t) ? 10 : keywords.includes(t) ? 5 : 0
		s += (inLabel ? 30 : 0) + inCode + inParent
		labelHit ||= inLabel
		codeHit ||= inCode > 0
		if (inLabel || inCode || inParent) covered++
	}
	const phrase = terms.length > 1 && covered === terms.length
	if (!labelHit && !(phrase && codeHit)) return 0
	// A single word is a lookup, and the component it names is the answer; a
	// phrase is a need, and the example that covers all of it is.
	if (terms.length === 1) return Math.round(s / 2)
	return phrase ? s + 20 : Math.round((s * covered) / terms.length)
}

/**
 * First sentence, for one-line list rows. The abbreviation guard is not fussiness:
 * summaries in this catalog say things like "A human relative timestamp (e.g. 2h
 * ago)", and a naive split on the first period renders that row as "A human
 * relative timestamp (e.g." — a listing whose whole job is to be scannable.
 */
const ABBREV = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|approx|min|max|no|Dr|Mr|Ms|St|Fig)\.$/i
function firstSentence(s) {
	const text = (s ?? "").trim()
	for (const m of text.matchAll(/[.!?](?=\s|$)/g)) {
		const head = text.slice(0, m.index + 1)
		if (ABBREV.test(head)) continue
		return head
	}
	return text
}

/* ── icon ───────────────────────────────────────────────────────────────────── */

/**
 * The names `<Icon name>` draws, and the other sets' names it accepts for them
 * (registry → iconContract, generated from src/icon/names.ts). A work tracker
 * asked for nine names that did not exist, got blank space, and wrote its own
 * alias map, because nothing listed the names that do.
 */
function cmdIcon() {
	const names = R.iconContract?.names ?? []
	const aliases = R.iconContract?.aliases ?? {}
	const set = new Set(names)
	const name = rest[0]
	if (!name)
		return ok("icon.list", { count: names.length, names, aliases, note: R.iconContract?.note }, () =>
			[`${names.length} icon names (the bundled Reicon set). An app adds more with composeIconSets and lists them in .sable/icons.json.`, "", names.join("  ")].join("\n"),
		)
	if (set.has(name)) return ok("icon.detail", { name, known: true, usage: `<Icon name="${name}" />` }, () => `${name} — in the contract.\n<Icon name="${name}" />`)
	if (aliases[name])
		return ok("icon.detail", { name, known: false, alias: aliases[name], usage: `<Icon name="${aliases[name]}" />` }, () =>
			`${name} is another set's name for ${aliases[name]}: <Icon> draws it, but write the contract name.\n<Icon name="${aliases[name]}" />`,
		)
	const use = iconSuggestions(name, names, aliases)
	fail("ERR_UNKNOWN_ICON", `No icon for "${name}" in this set; <Icon name="${name}"> renders nothing.${use.length ? "" : " Nothing in the set means the same."}`, [
		...use.map((n) => `Use "${n}"`),
		`${use.length ? "If none of those means it, leave" : "Leave"} the icon out, or add the glyph with composeIconSets and list it in .sable/icons.json`,
		"Company and product logos are a separate set: @sableui/react/icons/brands",
		"sable icon — every name",
	])
}

/* ── component ──────────────────────────────────────────────────────────────── */

function cmdComponent() {
	if (flags.has("list") || !rest[0]) {
		let list = COMPONENTS
		const group = flags.get("group")
		const register = flags.get("register")
		if (group) list = list.filter((c) => c.group?.toLowerCase() === String(group).toLowerCase())
		if (register) list = list.filter((c) => c.register === register || c.register === "either")
		const level = detailLevel("brief")
		const data = list.map((c) => ({
			name: c.name,
			status: c.status,
			group: c.group,
			register: c.register,
			...(level === "brief" ? {} : { summary: c.summary }),
		}))
		return ok("component.list", { count: data.length, components: data }, () =>
			[
				DENSE ? `${data.length}` : `${data.length} components${group ? ` in ${group}` : ""}${register ? ` for the ${register} register` : ""}:\n`,
				...data.map((c) =>
					DENSE
						? `${c.name} ${c.group} ${c.register}${c.status === "deprecated" ? " DEPRECATED" : ""}`
						: `  ${c.name.padEnd(24)}${(c.group ?? "").padEnd(14)}${c.register}${c.status === "deprecated" ? "  ⚠ deprecated" : ""}${c.summary ? `\n      ${firstSentence(c.summary)}` : ""}`,
				),
			].join("\n"),
		)
	}

	// A provider, a layout primitive or Reveal is asked for the way a component is.
	// Answer with its entry rather than ERR_UNKNOWN_COMPONENT, which is what
	// `sable component SableThemeProvider` and `sable component AspectBox` used to say.
	if (!COMPONENTS.some((c) => c.name.toLowerCase() === rest[0].toLowerCase()) && !findPart(rest[0])) {
		const other = findOther(rest[0])
		if (other) return cmdOther(other)
		answerElsewhere(rest[0], "component")
	}
	const c = findComponent(rest[0])
	// Asked for a part: answer with its entry, and say so first, so the agent
	// knows the part exists, what to import, and where the rest of it is documented.
	const part = c.partOf ? { name: c.part.name, partOf: c.partOf, import: `import { ${c.partOf}, ${c.part.name} } from "@sableui/react"`, ...(c.part.type ? { type: c.part.type } : {}), description: c.part.description ?? "" } : null
	const partLine = part ? `${part.name} is part of ${part.partOf}.${part.description ? ` ${part.description}` : ""}\n${part.import}\n` : ""

	if (flags.has("props"))
		return ok("component.props", { name: c.name, ...(part ? { part } : {}), props: c.props ?? [], subcomponents: c.subcomponents ?? [] }, () =>
			`${partLine}${part ? "\n" : ""}${renderProps(c)}`,
		)
	if (flags.has("examples"))
		return ok("component.examples", { name: c.name, examples: c.examples ?? [] }, () => renderExamples(c))
	if (flags.has("example")) {
		// The retrieve step for a search hit: one example, not the whole set.
		const want = flags.get("example")
		const labels = (c.examples ?? []).map((e) => e.label)
		const quoted = (l) => `sable component ${c.name} --example "${l.replace(/"/g, '\\"')}"`
		if (want === true) fail("ERR_MISSING_ARGUMENT", "--example needs a label.", labels.map(quoted))
		const example = (c.examples ?? []).find((e) => e.label.toLowerCase() === String(want).toLowerCase())
		if (!example) {
			const near = nearest(String(want), labels)
			fail("ERR_UNKNOWN_EXAMPLE", `${c.name} has no example labeled "${want}".`, [
				...(near.length ? near : labels).map(quoted),
				`sable component ${c.name} --examples`,
			])
		}
		return ok("component.example", { name: c.name, example }, () => renderExample(example))
	}
	if (flags.has("a11y")) return ok("component.a11y", { name: c.name, a11y: c.a11y ?? [] }, () => (c.a11y ?? []).map(bullet).join("\n"))

	const level = detailLevel("compact")
	const data = {
		name: c.name,
		status: c.status,
		group: c.group,
		register: c.register,
		import: importLine(c.name),
		summary: c.summary,
		...(c.composition ? { composition: c.composition } : {}),
		...(part ? { part } : {}),
	}
	if (level !== "brief") {
		data.props = c.props ?? []
		data.subcomponents = c.subcomponents ?? []
		data.related = c.related ?? []
		if (!DENSE) data.usage = c.usage
		data.notFor = notFor(c)
	}
	if (level === "full") {
		data.a11y = c.a11y ?? []
		data.tokensUsed = c.tokensUsed ?? []
		data.motion = c.motion
		data.examples = c.examples ?? []
	}

	ok("component.detail", data, () =>
		[
			partLine,
			`${c.name}  [${c.status}]  ${c.group}  register:${c.register}`,
			c.summary,
			c.composition
				? `Reference layout: use it when it fits the brief, or compose your own from ${c.composition}.`
				: "",
			`\n${data.import}`,
			level === "brief" ? "" : renderProps(c),
			level !== "full" || DENSE ? "" : renderUsage(c),
			level === "full" && !DENSE ? "" : renderNotFor(data.notFor ?? []),
			level === "full" ? section("a11y", (c.a11y ?? []).map(bullet)) : "",
			level === "full" ? section("tokens", [`  ${(c.tokensUsed ?? []).join(", ")}`]) : "",
			level === "full" ? renderExamples(c) : "",
			level === "brief" ? "" : `\nMore: sable component ${c.name} --detail full · sable docs ${c.name}`,
		]
			.filter(Boolean)
			.join("\n"),
	)
}

/** `sable component Reveal`, `Icon`, `Density`: exports documented here rather than in the catalog. */
function cmdOther(e) {
	const props = e.props
	if (flags.has("props")) return ok("component.props", { name: e.name, props, subcomponents: [] }, () => renderProps(e))
	if (flags.has("examples")) return ok("component.examples", { name: e.name, examples: e.examples }, () => renderExamples(e))
	const docs = e.docs ? `sable docs ${e.docs}` : null
	const level = detailLevel("compact")
	const data = { name: e.name, group: e.group, import: importLine(e.name), summary: e.summary, ...(level === "brief" ? {} : { props, examples: e.examples }), ...(docs ? { docs } : {}) }
	ok("component.detail", data, () =>
		[`${e.name}  ${e.group}`, e.summary, `\n${data.import}`, level === "brief" ? "" : renderProps(e), level === "brief" || DENSE ? "" : renderExamples(e), docs ? `\nMore: ${docs}` : ""].filter(Boolean).join("\n"),
	)
}

function renderProps(c) {
	const props = c.props ?? []
	const lines = props.map((p) =>
		DENSE
			? `  ${p.name}:${p.type}${p.default ? `=${p.default}` : ""}`
			: `  ${p.name.padEnd(18)}${p.type}${p.default ? `  (default ${p.default})` : ""}${p.description ? `\n      ${p.description}` : ""}`,
	)
	const subs = (c.subcomponents ?? []).map((s) =>
		typeof s === "string" ? bullet(s) : bullet(`${s.name}${s.description ? ` — ${s.description}` : ""}`),
	)
	return [section("props", lines), section("subcomponents", subs)].filter(Boolean).join("\n")
}

/* The donts that name a replacement, cut to their first sentence: the "when not
 * to use this" an agent needs at compact detail, without the whole guidance list. */
function notFor(c) {
	return (c.usage?.bestPractices ?? [])
		.filter((b) => b.guidance === "dont" && b.instead?.length)
		.map((b) => ({ dont: b.description.split(/(?<=[.;])\s/)[0], use: b.instead }))
}

function renderNotFor(items) {
	return section("not for", items.map((i) => `  ✗ ${i.dont} → ${i.use.join(", ")}`))
}

function renderUsage(c) {
	if (!c.usage) return ""
	const dos = (c.usage.bestPractices ?? []).map(
		(b) => `  ${b.guidance === "do" ? "✓" : "✗"} ${b.description}${b.instead ? ` → ${b.instead.join(", ")}` : ""}${b.enforcedBy?.length ? ` [lint: ${b.enforcedBy.join(", ")}]` : ""}`,
	)
	return [c.usage.description ? `\nWhen to use:\n  ${c.usage.description}` : "", section("guidance", dos)]
		.filter(Boolean)
		.join("\n")
}

function renderExamples(c) {
	const ex = c.examples ?? []
	if (!ex.length) return ""
	return `\nExamples:\n${ex.map((e) => `\n${renderExample(e)}`).join("\n")}`
}

function renderExample(e) {
	return `  ── ${e.label}\n  ${e.imports}\n${e.code.split("\n").map((l) => `  ${l}`).join("\n")}`
}

const slugify = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()

/**
 * The doc mirror's slug for a catalog entry. It comes from the entry's PATH, not
 * its name, and those disagree: `ErrorState` lives in `components/error`, so its
 * page is `error.md`. Deriving the slug from the name looks right on 109 of 110
 * components and 404s on the one that matters — exactly the shape of bug an agent
 * cannot diagnose, because the name it was given is correct.
 */
function docSlugFor(name) {
	const entry =
		COMPONENTS.find((c) => c.name.toLowerCase() === name.toLowerCase()) ??
		PRIMITIVES.find((m) => m.name.toLowerCase() === name.toLowerCase()) ??
		PATTERNS.find((p) => p.name.toLowerCase() === name.toLowerCase()) ??
		BLOCKS.find((b) => b.name.toLowerCase() === name.toLowerCase())
	if (!entry?.path) return slugify(name)
	return entry.path.split("/").pop().replace(/\.tsx$/, "")
}

/* ── provider ───────────────────────────────────────────────────────────────── */

/**
 * App-level providers. Two kinds share one shape: app-wide ones documented in
 * src/providers/providers.meta.ts (props, placement, examples), and ones owned
 * by a component (`partOf`), whose full contract stays with that component.
 */
function cmdProvider() {
	if (flags.has("list") || !rest[0]) {
		const data = PROVIDERS.map((p) => ({
			name: p.name,
			...(p.partOf ? { partOf: p.partOf } : { required: p.required.startsWith("Required") }),
			summary: p.summary,
		}))
		return ok("provider.list", { count: data.length, about: R.providers?.about, providers: data }, () =>
			data
				.map((p) =>
					DENSE
						? `${p.name}${p.partOf ? ` partOf:${p.partOf}` : p.required ? " required" : ""}`
						: `  ${p.name.padEnd(24)}${(p.partOf ? `part of ${p.partOf}` : p.required ? "required" : "optional").padEnd(18)}${firstSentence(p.summary)}`,
				)
				.join("\n"),
		)
	}
	const p = findProvider(rest[0])
	if (!p) answerElsewhere(rest[0], "provider")
	if (!p)
		fail("ERR_UNKNOWN_PROVIDER", `No provider named "${rest[0]}".`, [
			...nearest(rest[0], PROVIDERS.map((x) => x.name)).map((n) => `Did you mean ${n}?`),
			"sable provider --list",
		])
	const owner = p.partOf ? COMPONENTS.find((c) => c.name === p.partOf) : null
	const props = p.props ?? []
	const contract = owner ? `sable component ${owner.name} --props` : null
	if (flags.has("props"))
		return ok("provider.props", { name: p.name, props, ...(p.signature ? { signature: p.signature } : {}), ...(contract ? { contract } : {}) }, () =>
			p.partOf ? `  ${p.name}  ${p.signature}\n\nFull contract: ${contract}` : renderProps(p),
		)
	if (flags.has("examples")) return ok("provider.examples", { name: p.name, examples: p.examples ?? [] }, () => renderExamples(p))

	const level = detailLevel("compact")
	const data = { name: p.name, kind: "provider", import: p.import, summary: p.summary }
	if (p.partOf) Object.assign(data, { partOf: p.partOf, signature: p.signature, contract })
	else Object.assign(data, { required: p.required, placement: p.placement })
	if (level !== "brief") {
		if (!p.partOf) data.props = props
		data.companions = p.companions ?? []
		data.related = p.related ?? []
		data.examples = p.examples ?? []
	}
	if (level === "full") data.notes = p.notes ?? []
	ok("provider.detail", data, () =>
		[
			`${p.name}  [provider${p.partOf ? `, part of ${p.partOf}` : ""}]`,
			p.summary,
			`\n${p.import}`,
			p.partOf ? `\n  ${p.name}  ${p.signature}\n\nFull contract: ${contract}` : "",
			p.required ? `\n${p.required}` : "",
			p.placement ? `${DENSE ? "" : "Where: "}${p.placement}` : "",
			level === "brief" || p.partOf ? "" : renderProps(p),
			level === "brief" || !(p.companions ?? []).length ? "" : `\nWith: ${p.companions.join(", ")}`,
			level === "brief" ? "" : renderExamples(p),
			level === "full" ? section("notes", (p.notes ?? []).map(bullet)) : "",
		]
			.filter(Boolean)
			.join("\n"),
	)
}

/* ── pattern / block ────────────────────────────────────────────────────────── */

/**
 * The copy-in tiers share one retrieval shape: list, detail, skeleton, code.
 * Patterns are page shells; blocks are section-sized (a card, a form) and add
 * a family and a designed width.
 */
function cmdComposition({ kind, items, about, noun, errorCode }) {
	if (flags.has("list") || !rest[0]) {
		const family = flags.get("family")
		const list = family ? items.filter((x) => x.family?.toLowerCase() === String(family).toLowerCase()) : items
		const data = list.map((x) => ({
			name: x.name,
			...(x.family ? { family: x.family } : {}),
			summary: x.summary,
			intent: x.intent,
		}))
		return ok(`${kind}.list`, { count: data.length, about, [`${kind}s`]: data }, () =>
			[
				DENSE ? "" : `${data.length} ${noun}${family ? ` in ${family}` : ""}. Read a skeleton before composing anything:\n`,
				...data.map((x) =>
					DENSE
						? `${x.name} ${firstSentence(x.summary)}`
						: `  ${x.name.padEnd(kind === "block" ? 28 : 20)}${x.family ? x.family.padEnd(20) : ""}${firstSentence(x.intent ?? x.summary)}`,
				),
				DENSE ? "" : `\n  sable ${kind} <Name> --skeleton   the composition tree, demo fixtures elided (shorter than --code)`,
			]
				.filter(Boolean)
				.join("\n"),
		)
	}

	const name = rest[0]
	const p = items.find((x) => x.name.toLowerCase() === name.toLowerCase())
	if (!p) answerElsewhere(name, kind)
	if (!p)
		fail(errorCode, `No ${kind} named "${name}".`, [
			...nearest(name, items.map((x) => x.name)).map((n) => `Did you mean ${n}?`),
			`sable ${kind} --list`,
		])

	if (flags.has("skeleton")) {
		const { tree, elided } = skeletonize(p.code)
		return ok(`${kind}.skeleton`, { name: p.name, tree, elidedFixtures: elided }, () =>
			[
				DENSE ? "" : `${p.name} — composition tree${elided ? ` (${elided} demo fixtures elided)` : ""}\n`,
				tree,
				DENSE ? "" : `\nFull source: sable ${kind} ${p.name} --code`,
				DENSE || kind !== "pattern" ? "" : `\n${PATTERN_IS_AN_EXAMPLE}`,
			]
				.filter(Boolean)
				.join("\n"),
		)
	}
	if (flags.has("code"))
		return ok(`${kind}.code`, { name: p.name, imports: p.imports, code: p.code, ...(kind === "pattern" ? { note: PATTERN_IS_AN_EXAMPLE } : {}) }, () =>
			`${kind === "pattern" ? `// ${PATTERN_IS_AN_EXAMPLE.replace(/\n/g, "\n// ")}\n\n` : ""}${p.imports}\n\n${p.code}`,
		)

	const level = detailLevel("compact")
	const data = { name: p.name, path: p.path, summary: p.summary, intent: p.intent }
	if (p.family) Object.assign(data, { family: p.family, kind: p.kind, ...(p.width ? { width: p.width } : {}) })
	if (level !== "brief") {
		data.notes = p.notes ?? []
		data.a11y = p.a11y ?? []
		data.skeleton = skeletonize(p.code).tree
	}
	if (level === "full") {
		data.imports = p.imports
		data.code = p.code
	}
	const shape = p.family ? `  ${p.family} · ${p.kind}${p.width ? ` · ${p.width.min}–${p.width.max}` : ""}` : ""
	ok(`${kind}.detail`, data, () =>
		[
			`${p.name}  (${p.path})${shape}`,
			p.summary,
			p.intent ? `\nReach for it when:\n  ${p.intent}` : "",
			level === "brief" ? "" : section("notes", (p.notes ?? []).map(bullet)),
			level === "brief" ? "" : section("a11y", (p.a11y ?? []).map(bullet)),
			level === "brief" ? "" : `\nComposition:\n${data.skeleton}`,
			level === "full" ? `\n${p.imports}\n\n${p.code}` : `\nFull source: sable ${kind} ${p.name} --code`,
		]
			.filter(Boolean)
			.join("\n"),
	)
}

function cmdPattern() {
	cmdComposition({ kind: "pattern", items: PATTERNS, about: R.patterns?.about, noun: "canonical page shells", errorCode: "ERR_UNKNOWN_PATTERN" })
}

function cmdBlock() {
	cmdComposition({ kind: "block", items: BLOCKS, about: R.blocks?.about, noun: "blocks", errorCode: "ERR_UNKNOWN_BLOCK" })
}

/* ── layout ─────────────────────────────────────────────────────────────────── */

function cmdLayout() {
	const doctrine = R.layoutPrimitives?.doctrine ?? []
	if (flags.has("doctrine")) return ok("layout.doctrine", { doctrine }, () => doctrine.map(bullet).join("\n"))

	if (flags.has("list") || !rest[0]) {
		const data = PRIMITIVES.map((m) => ({ name: m.name, status: m.status, summary: m.summary }))
		return ok("layout.list", { count: data.length, doctrine, primitives: data }, () =>
			[
				section("doctrine", doctrine.map(bullet)),
				section(
					"primitives",
					data.map((m) => (DENSE ? `  ${m.name}` : `  ${m.name.padEnd(14)}${firstSentence(m.summary)}`)),
				),
			].join("\n"),
		)
	}

	const name = rest[0]
	const m = findPrimitive(name)
	if (!m) {
		answerElsewhere(name, "layout")
		fail("ERR_UNKNOWN_LAYOUT", `No layout primitive named "${name}".`, [
			...nearest(name, PRIMITIVES.map((x) => x.name)).map((n) => `Did you mean ${n}?`),
			"sable layout --list",
		])
	}
	const sub = LAYOUT_PARTS.get(name.toLowerCase())?.part

	const level = detailLevel(flags.has("examples") ? "full" : "compact")
	const data = { name: m.name, kind: "layout", status: m.status, summary: m.summary, import: importLine(sub ? `${m.name}, ${sub.name}` : m.name), ...(sub ? { part: { ...sub, partOf: m.name } } : {}) }
	if (level !== "brief") {
		data.props = m.props ?? []
		data.subcomponents = m.subcomponents ?? []
		data.related = m.related ?? []
	}
	if (level === "full") {
		data.tokensUsed = m.tokensUsed ?? []
		data.examples = m.examples ?? []
	}
	ok("layout.detail", data, () =>
		[
			sub ? `${sub.name} is part of ${m.name}. ${sub.description ?? ""}${sub.type ? `\n  ${sub.type}` : ""}\n` : "",
			`${m.name}  [${m.status}]  layout primitive`,
			m.summary,
			`\n${data.import}`,
			level === "brief" ? "" : renderProps(m),
			level === "full" ? renderExamples(m) : "",
		]
			.filter(Boolean)
			.join("\n"),
	)
}

/* ── token ──────────────────────────────────────────────────────────────────── */

/** Other words for a group, lower-case with separators dropped. Singular and plural forms are handled apart. */
const TOKEN_GROUP_ALIASES = {
	color: "semantic", colour: "semantic", surface: "semantic", role: "semantic",
	radius: "radii", rounded: "radii", rounding: "radii", corner: "radii", shape: "radii", borderradius: "radii",
	spacing: "layout", space: "layout", gap: "layout", grid: "layout", region: "layout", width: "layout", rhythm: "layout",
	type: "typography", text: "typography", font: "typography", typescale: "typography",
	typeoverride: "typographyOverrides", typographyoverride: "typographyOverrides",
	animation: "motion", duration: "motion", easing: "motion", transition: "motion",
	hue: "palette",
}

function findTokenGroup(input) {
	const key = input.toLowerCase().replace(/[-_\s]/g, "")
	const forms = [key, key.replace(/s$/, ""), key.replace(/es$/, "")]
	return TOKEN_GROUPS.find((g) => forms.includes(g.toLowerCase())) ?? forms.map((f) => (Object.hasOwn(TOKEN_GROUP_ALIASES, f) ? TOKEN_GROUP_ALIASES[f] : null)).find((g) => g && TOKEN_GROUPS.includes(g))
}

/** Every named token as { group, entry }. Motion keeps bare step names, so its CSS names are rebuilt here. */
function tokenEntries() {
	const out = []
	for (const group of TOKEN_GROUPS) {
		if (Array.isArray(R.tokens[group])) for (const t of R.tokens[group]) out.push({ group, entry: typeof t === "string" ? { name: t } : t })
	}
	const motion = R.tokens.motion ?? {}
	for (const d of motion.durations ?? []) out.push({ group: "motion", entry: { name: `motion-duration-${d}`, intent: `The \`${d}\` duration step.`, whenToUse: `duration-(--motion-duration-${d})` } })
	for (const e of motion.easings ?? []) out.push({ group: "motion", entry: { name: `motion-ease-${e}`, intent: `The \`${e}\` easing.`, whenToUse: `ease-${e}` } })
	if (motion.scale) out.push({ group: "motion", entry: { name: motion.scale, intent: "The multiplier every duration takes; reduced motion sets it." } })
	return out
}

/** One token, named as a token (`highlight`, `--highlight`) or as the utility that reads it (`bg-highlight`, `rounded-lg`). */
function findToken(input) {
	const name = input.replace(/^var\(\s*/, "").replace(/\s*\)$/, "").replace(/^--/, "")
	const entries = tokenEntries()
	const exact = entries.find((t) => t.entry.name === name)
	if (exact) return exact
	const radius = /^(?:rounded|radius|theme-radius)-(.+)$/.exec(name)
	if (radius) return entries.find((t) => t.group === "radii" && t.entry.name === radius[1])
	const utility = /^(?:bg|text|border|ring|outline|fill|stroke)-(.+)$/.exec(name)
	return utility ? entries.find((t) => ["semantic", "derived", "typography"].includes(t.group) && t.entry.name === utility[1]) : undefined
}

/** Every token under a shared first part: `chart` → chart-1 … chart-8, `button` → button-radius, `tone-info` with its own steps when no token has that exact name. */
function findTokenFamily(input) {
	const stem = input.replace(/^--/, "").toLowerCase().replace(/[-*]+$/, "")
	const under = (s) => tokenEntries().filter((t) => t.entry.name.startsWith(`${s}-`))
	const found = stem ? under(stem) : []
	return { family: found.length ? stem : stem.replace(/s$/, ""), tokens: found.length || !/[^s]s$/.test(stem) ? found : under(stem.slice(0, -1)) }
}

/** `--app-metal-edge`, `app-metal-edge`, `var(--app-metal-edge)` or a class that reads it, as the token's name; `app-metal` as its material. */
function appTokenName(input) {
	const name = /(?:^|\(|:)(?:--)?(app-[\w-]+)\)?$/.exec(input)?.[1]
	return name && APP_TOKEN.test(`--${name}`) ? `--${name}` : null
}

/**
 * An app's own token, read from its stylesheets. Sable's registry cannot know
 * it, and "unknown token" sent agents to rename a colour that was declared.
 */
function answerAppToken(name) {
	const sheets = appFiles(CWD, (file) => /\.(?:css|scss)$/.test(file)).map((file) => ({ rel: relative(CWD, file).replaceAll("\\", "/"), text: readFileSync(file, "utf8") }))
	const { tokens } = materialReport(sheets)
	const describe = (t) => [`  ${t.name} — app token, declared in ${[...new Set(t.declared.map((d) => d.file))].join(", ")}`, ...t.declared.map((d) => `      ${d.file}:${d.line}  ${d.selector.replace(/\s+/g, " ")} (${d.mode === "base" ? "every mode" : d.mode}): ${d.value.replace(/\s+/g, " ").slice(0, 90)}`), `      use: ${t.use}`, `      for one item: style={{ "${t.name}": value }} on its element, or on the ColorScope around it. A var() inside the declaration above is read where it is declared, never per item.`].join("\n")
	const found = tokens.filter((t) => t.name === name || t.name.startsWith(`${name}-`)).map((t) => ({ ...t, use: appTokenUse(t.name, t.declared[0].value) }))
	const exact = found.find((t) => t.name === name)
	if (exact) return ok("token.app", { app: true, ...exact }, () => describe(exact))
	if (found.length) return ok("token.app", { app: true, material: name, tokens: found }, () => found.map(describe).join("\n\n"))
	fail("ERR_UNKNOWN_TOKEN_GROUP", `No app token "${name}" is declared on a theme scope in this project. Declare it in the app's theme file, once per mode: :root { ${name}: … } and .dark { ${name}: … }.`, [...nearest(name, tokens.map((t) => t.name)).map((n) => `sable token ${n.slice(2)}`), "sable docs building-an-expressive-surface"])
}

function cmdToken() {
	const own = appTokenName(rest[0] ?? [...flags.keys()].find((name) => name.startsWith("app-")) ?? "")
	if (own) return answerAppToken(own)
	// A group's own name, then a token's, then another word for a group.
	const group = rest[0] && !TOKEN_GROUPS.includes(rest[0]) && !findToken(rest[0]) ? (findTokenGroup(rest[0]) ?? rest[0]) : rest[0]
	if (flags.has("list") || !group) {
		const data = TOKEN_GROUPS.map((g) => ({
			group: g,
			count: Array.isArray(R.tokens[g]) ? R.tokens[g].length : Object.keys(R.tokens[g]).length,
		}))
		return ok("token.list", { groups: data }, () =>
			data.map((d) => `  ${d.group.padEnd(21)}${String(d.count).padStart(3)} entries   sable token ${d.group}`).join("\n"),
		)
	}
	const describe = (t) => {
		if (typeof t === "string") return `  ${t}`
		if (DENSE) return `  ${t.name} — ${t.intent}`
		return [
			`  ${t.name}`,
			t.intent ? `      ${t.intent}` : "",
			t.whenToUse ? `      use: ${t.whenToUse}` : "",
			t.insteadOf ? `      not: ${t.insteadOf}` : "",
		]
			.filter(Boolean)
			.join("\n")
	}
	if (!TOKEN_GROUPS.includes(group)) {
		const token = findToken(group)
		if (token) return ok("token.detail", { group: token.group, ...token.entry }, () => `${describe(token.entry)}\n\n  group: ${token.group} — sable token ${token.group}`)
		const { family, tokens } = findTokenFamily(group)
		if (tokens.length)
			return ok("token.family", { family, tokens: tokens.map((t) => ({ group: t.group, ...t.entry })) }, () =>
				[...tokens.map((t) => describe(t.entry)), `  group: ${[...new Set(tokens.map((t) => t.group))].join(", ")}`].join(DENSE ? "\n" : "\n\n"),
			)
		const near = nearest(group, tokenEntries().map((t) => t.entry.name).filter((n) => n.length > 3))
		fail("ERR_UNKNOWN_TOKEN_GROUP", `No token group or token "${group}". Groups: ${TOKEN_GROUPS.join(", ")}.`, [...near, ...TOKEN_GROUPS].map((g) => `sable token ${g}`))
	}

	const entries = R.tokens[group]
	// A button's corner is not on the radius scale, and the scale is where people look for it.
	const button = group === "radii" ? findToken("button-radius") : null
	ok("token.group", { group, tokens: entries, ...(button ? { related: [{ group: button.group, ...button.entry }] } : {}) }, () =>
		Array.isArray(entries) ? [...entries, ...(button ? [button.entry] : [])].map(describe).join(DENSE ? "\n" : "\n\n") : JSON.stringify(entries, null, 2),
	)
}

/* ── utility ────────────────────────────────────────────────────────────────── */

/**
 * Resolve what someone would actually type: `sable-well`, `.sable-well`, a
 * variant with its colon (`sable-selected:`), or a filled-in functional utility
 * (`rounded-concentric-md/1` → `rounded-concentric-*`).
 */
function findUtility(input) {
	const name = input.replace(/^\./, "").replace(/:$/, "")
	const exact = UTILITIES.find((u) => u.name === name)
	if (exact) return exact
	const functional = UTILITIES.filter((u) => u.name.endsWith("-*")).find((u) => name.startsWith(u.name.slice(0, -1)))
	if (functional) return functional
	return TYPE_TIERS.find((u) => u.name === name)
}

/**
 * The paired `text-*` page tiers are `@utility` declarations too, documented in
 * `tokens.typography` (one home, so the two descriptions cannot disagree). An
 * agent types the class it wants to write, so `sable utility text-heading-1`
 * resolves there instead of answering ERR_UNKNOWN_UTILITY.
 */
const TYPE_TIERS = (R.tokens?.typography ?? [])
	.filter((t) => typeof t === "object" && t.name)
	.map((t) => ({
		name: `text-${t.name}`,
		kind: "utility",
		family: "typography",
		intent: t.intent,
		whenToUse: t.whenToUse,
		insteadOf: t.insteadOf,
		example: `<p className="text-${t.name}">…</p>`,
		documentedIn: "registry.json → tokens.typography",
	}))

function cmdUtility() {
	const name = rest[0]
	if (flags.has("list") || !name) {
		const family = flags.get("family")
		const families = R.utilities?.families ?? [...new Set(UTILITIES.map((u) => u.family))]
		if (family && !families.includes(family))
			fail("ERR_BAD_FLAG", `No utility family "${family}".`, families.map((f) => `sable utility --list --family "${f}"`))
		const items = UTILITIES.filter((u) => !family || u.family === family).map((u) => ({
			name: u.name,
			kind: u.kind,
			family: u.family,
			intent: u.intent,
		}))
		return ok("utility.list", { count: items.length, elsewhere: R.utilities?.elsewhere, utilities: items }, () =>
			[
				...families
					.filter((f) => !family || f === family)
					.flatMap((f) => {
						const rows = items.filter((u) => u.family === f)
						if (!rows.length) return []
						return [
							DENSE ? f : `${f}:`,
							...rows.map((u) => `  ${(u.kind === "variant" ? `${u.name}:` : u.name).padEnd(28)}${firstSentence(u.intent)}`),
						]
					}),
				...(DENSE || family ? [] : ["", ...Object.values(R.utilities?.elsewhere ?? {})]),
			].join("\n"),
		)
	}
	const u = findUtility(name)
	if (!u)
		fail("ERR_UNKNOWN_UTILITY", `No utility "${name}".`, [
			...nearest(name, [...UTILITIES, ...TYPE_TIERS].map((x) => x.name)).map((n) => `sable utility ${n}`),
			`sable search "${name}"`,
			"sable utility --list",
		])
	ok("utility.detail", u, () => {
		const label = u.kind === "variant" ? `${u.name}: (variant)` : u.name
		if (detailLevel() === "brief" || DENSE) return `${label} — ${u.intent}`
		return [
			`${label}  [${u.family}]`,
			`  ${u.intent}`,
			"",
			`  use: ${u.whenToUse}`,
			`  not: ${u.insteadOf}`,
			"",
			`  ${u.example}`,
			...(u.pairsWith?.length ? ["", `  pairs with: ${u.pairsWith.join(", ")}`] : []),
		].join("\n")
	})
}

/* ── docs ───────────────────────────────────────────────────────────────────── */

/**
 * The package's own guides, served by name. llms.txt tells an agent to read
 * AGENTS.md first, and `sable docs AGENTS` answered ERR_UNKNOWN_DOC — the one
 * document the CLI was pointing at was the one it could not serve. These ship
 * in the package's `files`, so they are always next to this CLI.
 */
const PACKAGE_DOCS = [
	{ slug: "AGENTS", file: "AGENTS.md", aliases: ["agents.md", "agent"] },
	{ slug: "README", file: "README.md", aliases: ["readme.md", "install"] },
	{ slug: "CONTRIBUTING", file: "CONTRIBUTING.md", aliases: ["contributing.md"] },
	{ slug: "DESIGN", file: "DESIGN.md", aliases: ["design.md"] },
	{ slug: "CHANGELOG", file: "CHANGELOG.md", aliases: ["changelog.md", "changes"] },
	{ slug: "llms", file: "llms.txt", aliases: ["llms.txt"] },
]

function packageDoc(name) {
	const q = String(name).toLowerCase()
	return PACKAGE_DOCS.find((d) => d.slug.toLowerCase() === q || d.aliases.includes(q))
}

/** A doc's first `# ` heading, with the "Task: " style prefix dropped. */
function docTitle(path) {
	try {
		const m = readFileSync(path, "utf8").slice(0, 2000).match(/^#\s+(.+)$/m)
		return m ? m[1].replace(/^[A-Z][a-z]+:\s+/, "").trim() : ""
	} catch {
		return ""
	}
}

function docSlugs() {
	const out = PACKAGE_DOCS.filter((d) => existsSync(join(PKG_ROOT, d.file))).map((d) => ({ kind: "package", slug: d.slug, path: join(PKG_ROOT, d.file) }))
	if (!existsSync(LLMS_DIR)) return out
	for (const kind of readdirSync(LLMS_DIR)) {
		const dir = join(LLMS_DIR, kind)
		if (!statSync(dir).isDirectory()) continue
		for (const file of readdirSync(dir)) {
			if (file.endsWith(".md")) out.push({ kind, slug: file.replace(/\.md$/, ""), path: join(dir, file) })
		}
	}
	return out
}

/** The `##` and `###` sections of a doc, in order, with fenced code skipped. A section holds its own subsections. */
function docSections(lines) {
	const heads = []
	let fence = false
	lines.forEach((line, i) => {
		if (/^\s*(```|~~~)/.test(line)) fence = !fence
		const m = fence ? null : line.match(/^(#{2,3})\s+(.+?)\s*$/)
		if (m) heads.push({ level: m[1].length, title: m[2], start: i })
	})
	return heads.map((h, i) => {
		const end = heads.slice(i + 1).find((next) => next.level <= h.level)?.start ?? lines.length
		return { ...h, end, text: lines.slice(h.start, end).join("\n").trimEnd() }
	})
}

/** A heading as someone would type it: no number, no code marks, no case. */
const headingKey = (title) => title.toLowerCase().replace(/[`*]/g, "").replace(/^\d+\.\s+/, "").replace(/[.:?!]+$/, "").trim()

function findDocSection(sections, want, slug) {
	const key = headingKey(want)
	const tiers = [(k) => k === key, (k) => k.startsWith(key), (k) => k.includes(key)]
	const hits = key ? (tiers.map((test) => sections.filter((s) => test(headingKey(s.title)))).find((found) => found.length) ?? []) : []
	if (hits.length === 1) return hits[0]
	fail(
		"ERR_UNKNOWN_DOC",
		hits.length ? `"${want}" matches ${hits.length} sections of ${slug}.` : `${slug} has no section "${want}".`,
		(hits.length ? hits : sections).map((s) => `sable docs ${slug} --section "${s.title.replace(/`/g, "")}"`),
	)
}

/** The guide's own "When to read the rest" list closes its core. */
const CONTENTS_HEADING = "when to read the rest"

/** A guide's core: through its contents list when it has one, else its opening and a list of its sections. */
function docBrief(lines, sections, slug) {
	const how = `Print a section: sable docs ${slug} --section "<heading>". The whole guide: sable docs ${slug}`
	const contents = sections.find((s) => headingKey(s.title) === CONTENTS_HEADING)
	if (contents) return `${lines.slice(0, contents.end).join("\n").trimEnd()}\n\n${how}`
	const top = sections.filter((s) => s.level === 2)
	if (!top.length) return lines.join("\n")
	const list = top.map((s) => {
		const prose = s.text.split("\n").slice(1).join("\n").split(/\n\s*\n/).find((p) => /^\s*[A-Za-z*`[]/.test(p))
		const first = prose?.replace(/\s+/g, " ").replace(/\*\*/g, "").trim().match(/^.{15,200}?[.?](?=\s|$)/)?.[0]
		return `- ${s.title} (${s.text.split(/\s+/).length} words)${first ? `: ${first}` : ""}`
	})
	return `${lines.slice(0, top[0].start).join("\n").trimEnd()}\n\nSections:\n${list.join("\n")}\n\n${how}`
}

/** What `sable <command> --help` prints. */
function commandHelp(c) {
	return [
		`sable ${c.name}${c.arg ? ` <${c.arg.name}>` : ""} — ${c.summary}`,
		...(c.flags.length ? ["", "Flags:", ...c.flags.map((f) => `  ${(f.name + (f.value ? ` <${f.value}>` : "")).padEnd(24)}${f.describe}`)] : []),
		...(c.notes ? ["", ...c.notes] : []),
		"",
		`Returns: ${c.returns.join(", ")}`,
		"",
	].join("\n")
}

function cmdDocs() {
	const all = docSlugs()
	const kind = flags.get("kind")
	const kinds = [...new Set(all.map((d) => d.kind))]
	if (kind !== undefined && !kinds.includes(kind))
		fail("ERR_BAD_FLAG", `No doc kind "${kind}".`, kinds.map((k) => `sable docs --list --kind ${k}`))
	if (flags.has("list") || !rest[0]) {
		const list = kind ? all.filter((d) => d.kind === kind) : all
		return ok("docs.list", { count: list.length, docs: list.map(({ kind, slug }) => ({ kind, slug })) }, () => {
			const byKind = new Map()
			for (const d of list) byKind.set(d.kind, [...(byKind.get(d.kind) ?? []), d.slug])
			return [...byKind]
				.map(([k, slugs]) => `${k}:\n${slugs.map((s) => `  ${s}`).join("\n")}`)
				.join("\n\n")
		})
	}

	const want = docSlugFor(rest[0])
	const pkg = packageDoc(rest[0])
	const hit =
		(pkg && all.find((d) => d.kind === "package" && d.slug === pkg.slug)) ??
		all.find((d) => d.slug === rest[0]) ??
		all.find((d) => d.slug === want) ??
		all.find((d) => d.slug === slugify(rest[0]))
	// `sable docs capture`: a command's documentation is its --help.
	const named = hit ? null : COMMANDS.find((c) => c.name === rest[0].toLowerCase())
	if (named) return ok("docs.detail", { kind: "command", slug: named.name, content: commandHelp(named) }, commandHelp(named))
	if (!hit)
		fail("ERR_UNKNOWN_DOC", `No package guide or doc mirror for "${rest[0]}".`, [
			...nearest(want, all.map((d) => d.slug), 5).map((s) => `Did you mean sable docs ${s}?`),
			`Package guides: ${all.filter((d) => d.kind === "package").map((d) => d.slug).join(", ")}`,
			`Task guides: ${all.filter((d) => d.kind === "tasks").map((d) => d.slug).join(", ")}`,
			"sable docs --list — every slug, by kind",
		])
	const content = readFileSync(hit.path, "utf8")
	const wanted = flags.get("section")
	if (!wanted && detailLevel("full") !== "brief") return ok("docs.detail", { kind: hit.kind, slug: hit.slug, content }, content)
	const lines = content.split(/\r?\n/)
	const sections = docSections(lines)
	if (wanted) {
		const picked = wanted.map((name) => findDocSection(sections, name === true ? "" : name, hit.slug))
		const text = picked.map((s) => s.text).join("\n\n")
		return ok("docs.detail", { kind: hit.kind, slug: hit.slug, sections: picked.map((s) => s.title), content: text }, text)
	}
	const brief = docBrief(lines, sections, hit.slug)
	ok("docs.detail", { kind: hit.kind, slug: hit.slug, detail: "brief", sections: sections.map((s) => s.title), content: brief }, brief)
}

/* ── doctor ─────────────────────────────────────────────────────────────────── */

/**
 * Every check below corresponds to a documented way Sable fails *silently* in a
 * consuming app — no error, just wrong output: a second React resolving to an
 * invalid-hook blank page, `@source` missing so Tailwind emits none of the
 * package's classes, or `data-sable-theme` set with no theme CSS imported, which
 * renders the default theme and looks like the switcher is broken.
 */
function doctorReport(onUpdate) {
	const checks = []
	const add = (status, name, detail, fix) => checks.push({ status, name, detail, ...(fix ? { fix } : {}) })

	const node = process.versions.node.split(".").map(Number)
	if (node[0] >= 20) add("pass", "node", `v${process.versions.node}`)
	else add("warn", "node", `v${process.versions.node}`, "Sable's tooling is developed on Node 22.")

	let pkg = null
	try {
		pkg = JSON.parse(readFileSync(join(CWD, "package.json"), "utf8"))
	} catch {
		add("warn", "package.json", `Not found in ${CWD}.`, "Run doctor from your project root.")
	}

	if (pkg) {
		const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }
		const declared = deps["@sableui/react"]
		if (!declared) add("fail", "install", "@sableui/react is not a dependency of this project.", "pnpm add @sableui/react")
		else add("pass", "install", `@sableui/react ${declared} (this CLI serves the ${R.version} contract)`)

		for (const [name, want] of [["react", "19"], ["react-dom", "19"], ["tailwindcss", "4"]]) {
			const got = deps[name]
			if (!got) add("fail", name, `Missing. Sable needs ${name} ^${want}.`, `pnpm add ${name}`)
			else if (!String(got).includes(want)) add("warn", name, `${got} — Sable targets ^${want}.`)
			else add("pass", name, got)
		}
	}


	/* CSS wiring — read every stylesheet of the app, not just a guessed path, the
	 * one its entry loads first. A preview in design/ or public/ is not the app's. */
	const allCss = collectSources(/\.(css|scss)$/)
	const css = appStylesheets(CWD, allCss)
	const withoutComments = text => text.replace(/\/\*[\s\S]*?\*\//g, "")
	const cssByPath = new Map(css.map(file => [file.path, file]))
	const expandCss = (file, seen = new Set()) => {
		if (seen.has(file.path)) return ""
		const next = new Set(seen).add(file.path)
		return withoutComments(file.text).replace(/@import\s+["'](\.[^"']+)["']\s*;/g, (original, specifier) => {
			const imported = cssByPath.get(resolve(dirname(file.path), specifier))
			return imported ? expandCss(imported, next) : original
		})
	}
	const expandedCss = css.map(file => ({ ...file, text: expandCss(file) }))
	const cssText = expandedCss.map(file => file.text).join("\n")
	const tailwindImport = /@import\s+["']tailwindcss["']/
	const sableImport = /@import\s+["'](?:@sableui\/react\/|[^"']*packages\/sable\/(?:src|dist)\/)styles\.css["']/
	if (!css.length) add("warn", "css", "No stylesheet found to inspect.")
	else {
		const hasSable = sableImport.test(cssText)
		const hasTw = tailwindImport.test(cssText)
		// Either form counts: the published `@sableui/react/dist/**` specifier, or a
		// relative path into `packages/sable/src` the way a workspace consumer writes it.
		const hasSource = /@source[^;]*(@sableui\/react|packages\/sable)/.test(cssText)
		if (!hasSable)
			add("fail", "css:styles", "No @import of @sableui/react/styles.css.", '@import "@sableui/react/styles.css";')
		else if (hasTw) {
			const file = expandedCss.find(f => sableImport.test(f.text) && tailwindImport.test(f.text)) || expandedCss.find(f => sableImport.test(f.text))
			const text = withoutComments(file.text)
			const twFirst = text.search(tailwindImport)
			const sableAt = text.search(sableImport)
			if (twFirst === -1 || twFirst > sableAt)
				add("fail", "css:order", "Sable's styles.css is imported before tailwindcss.", 'tailwindcss first, then styles.css.')
			else add("pass", "css:styles", relative(CWD, file.path))
		} else add("fail", "css:tailwind", 'No @import "tailwindcss" — the consumer owns Tailwind.', '@import "tailwindcss";')

		if (hasSable && !hasSource)
			add(
				"fail",
				"css:source",
				"No @source pointing at the package — Tailwind will emit none of Sable's classes and every component renders unstyled.",
				'@source "<path-to>/@sableui/react/dist/**/*.{js,mjs}";',
			)
		else if (hasSable) add("pass", "css:source", "@source covers the package.")
		// A generated per-module list (sable sources) must cover every module the
		// app imports, or those components render unstyled.
		if (hasSable) checks.push(...sourcesCheck(PKG_ROOT, CWD, expandedCss.map(({ path }) => cssByPath.get(path))))
	}

	/* Page styles from under Sable: the Vite starter's stylesheet left in place, or
	 * bare h1 and #root rules like it. Unlayered, they beat every Sable class. */
	if (pkg) checks.push(...starterCssChecks(css.filter((f) => f.path.endsWith(".css")).map((f) => ({ path: relative(CWD, f.path).replaceAll("\\", "/"), text: f.text }))))

	/* The theme trap: opting into theme switching without importing theme CSS. */
	const src = collectSources(/\.(tsx?|jsx?)$/)
	const srcText = src.map((f) => f.text).join("\n")
	// A provider used only for light/dark mode needs only the Sable theme, not alternate themes.
	const usesThemes = /ThemeSelector|data-sable-theme|applySableTheme|setThemeId|defaultThemeId/.test(srcText)
	if (usesThemes) {
		const themeCss = /@import\s+["'](?:@sableui\/react\/|[^"']*packages\/sable\/(?:src|dist)\/)(themes\.css|theme\/[a-z-]+\.css|themes\/[a-z-]+\/[a-z-]+\.css)["']/.test(cssText)
		const customCss = /\[data-sable-theme\s*=\s*["']?[a-z][a-z0-9-]*["']?\s*\][^{]*\{[^}]*--(?:background|primary|font-sans)\s*:/.test(cssText)
		if (themeCss || customCss) add("pass", "themes", themeCss ? "Theme CSS is imported." : "App-owned scoped theme CSS is present; verify its ID and loading in the rendered app.")
		else
			add(
				"fail",
				"themes",
				"This app selects a design theme but has no alternate or app-owned scoped theme CSS — the selected theme may silently render as the Sable theme.",
				'Import themes.css, one theme/<id>.css, or the scoped CSS generated by sable preset --css.',
			)
	}

	/* The icon trap: icons are opt-in, so an app that renders Sable components with
	 * no IconProvider gets every icon — its own and the ones inside Sable's
	 * components — as nothing, with no error. */
	const usesSable = /from\s+["']@sableui\/react(?:\/(?:patterns|blocks|layout))?["']/.test(srcText)
	if (usesSable) {
		if (/<IconProvider\b/.test(srcText)) add("pass", "icons", "<IconProvider> is mounted.")
		else
			add(
				"fail",
				"icons",
				"No <IconProvider> — every <Icon> renders nothing.",
				'Wrap your app in <IconProvider set={reiconIconSet}> from "@sableui/react/icons/reicon".',
			)
	}

	/* Adoption: wiring that holds says nothing about whether the app composes
	 * Sable. An agent that never loaded the skill wires the stylesheet, uses the
	 * tokens, and writes its own Button and Modal. A warning, never a failure:
	 * check lists the swaps, and moving working screens is the user's call. */
	if (pkg && { ...pkg.dependencies, ...pkg.devDependencies }["@sableui/react"]) {
		const files = src
			.filter((f) => /\.(tsx|jsx)$/.test(f.path) && !/\.(test|spec|stories)\./.test(f.path))
			.map((f) => ({ rel: relative(CWD, f.path).replaceAll("\\", "/"), text: f.text }))
		const adoption = adoptionReport({ files, components: COMPONENTS, deps: { ...pkg.dependencies, ...pkg.devDependencies } })
		if (adoption.level === "none" || adoption.level === "low")
			add("warn", "adoption", `${adoption.summary} ${adoption.recommendation}`, "sable check src lists each swap; then ask your agent to /sable audit (or $sable audit) the app's use of Sable.")
		else if (adoption.level === "sable") add("pass", "adoption", adoption.summary)
		else if (adoption.level === "fresh") add("info", "adoption", adoption.summary)
	}

	/* Tailwind in the build, and the theme's fonts: both fail as a page that
	 * renders, just not as Sable — unstyled, or in system fonts. */
	if (pkg) {
		const build = tailwindBuildCheck(CWD, detectFramework(CWD))
		if (build) checks.push(build)
	}
	if (usesSable || sableImport.test(cssText)) {
		const html = collectSources(/\.html$/).map((f) => f.text).join("\n")
		checks.push(fontsCheck({ css: cssText, source: srcText, html, deps: pkg ? { ...pkg.dependencies, ...pkg.devDependencies } : {} }))
		const viewport = viewportCheck({ css: cssText, source: srcText, html, framework: detectFramework(CWD) })
		if (viewport) checks.push(viewport)
	}

	/* Local patches (sable patch): each one is re-checked against the installed
	 * Sable, and fails when Sable changed a patched file, so an upgrade tells the
	 * agent to re-run the repro instead of keeping or losing a fix silently. */
	checks.push(...patchChecks(PKG_ROOT, CWD, R.version))

	/* Recorded gaps (sable gap): the search each one came back short on runs
	 * again on a newer Sable, so the stand-in is replaced when the part ships
	 * instead of outliving the reason for it. Notes and warnings, never failures. */
	checks.push(...gapChecks(PKG_ROOT, CWD, R.version))

	/* inspect and capture drive a browser the package does not bring. Said here,
	 * at setup, rather than when the first capture refuses. */
	if (usesSable && !resolveLibrary(CWD)) add("info", "browser", "sable inspect and sable capture need a browser library, and this project has none.", browserCommand(CWD))

	/* Compiled presets: the stylesheet an app imports is a copy of the preset,
	 * made once. Compile each preset again and say when the copy has drifted,
	 * which is what a renamed token does to it without failing anything. */
	checks.push(...presetDriftChecks(PKG_ROOT, CWD, css))

	/* Names an earlier Sable had: a removed tone or token falls back without an
	 * error, so an app upgraded past a rename looks wrong and nothing says why. */
	if (usesSable || sableImport.test(cssText)) checks.push(...migrationChecks(CWD))

	/* Is a newer Sable out? Nobody remembers to ask, so doctor does, at most
	 * once a day, and only warns: upgrading is the user's call. Skipped for a
	 * tarball, link or workspace copy, which "latest" cannot replace. */
	const declaredSable = pkg ? { ...pkg.dependencies, ...pkg.devDependencies }["@sableui/react"] : null
	if (declaredSable && !LOCAL_SPEC.test(String(declaredSable))) {
		const update = updateCheck({ installed: R.version })
		if (update?.behind) onUpdate?.(update)
		if (update?.behind)
			add("warn", "update", `${update.installed} installed; ${update.latest} is out.${updateSummary(update)}`, "sable upgrade updates the package and re-runs init. Offer it to the user rather than upgrading unasked: a release can change how things render. SABLE_NO_UPDATE_CHECK=1 turns this check off.")
		else if (update) add("pass", "update", `${update.installed} is the latest release.`)
	}

	// Next.js resolves react to its own bundled copy, so there is no second React
	// to dedupe and no resolve.dedupe to add (the fixer skips it there too).
	if (pkg && detectFramework(CWD).id !== "next" && !/resolve\s*:\s*\{[^}]*dedupe|dedupe/.test(readConfigs()))
		add("info", "dedupe", "Could not confirm React dedupe in a bundler config.", 'resolve.dedupe: ["react","react-dom"] — a second React is an invalid-hook blank page.')

	return { version: R.version, checks, failed: checks.filter((c) => c.status === "fail").length }
}

/** Wiring can hold while the app's own CSS paints over Sable. The last line is the one that gets read, so it says so. */
const overrideNote = (checks) => (checks.some((c) => c.name === "css:starter" || c.name === "css:override") ? " But the app's own page styles override Sable's look: see css above." : "")

function cmdDoctor() {
	if (flags.has("fix") || flags.has("dry-run")) return cmdDoctorFix()
	const data = doctorReport()
	const { checks, failed } = data
	if (JSON_OUT) {
		process.stdout.write(`${JSON.stringify({ type: "doctor", data }, null, DENSE ? 0 : 1)}\n`)
	} else {
		process.stdout.write(doctorLines(checks))
		process.stdout.write(
			failed
				? `\n[sable doctor] ✗ ${failed} failure(s). Each one renders wrong without erroring.\n`
				: `\n[sable doctor] ✓ wiring holds.${overrideNote(checks)}\n`,
		)
	}
	logInvocation(failed ? 1 : 0)
	process.exit(failed ? 1 : 0)
}

/**
 * A fix counts as applied only once doctor, run again, stops flagging its
 * check. An edit that did not take is reported as unverified, with what doctor
 * still says, rather than as done.
 */
function verifyFixes(fixes, after) {
	for (const f of fixes) {
		if (f.status !== "applied") continue
		const c = after.checks.find((x) => x.name === f.check)
		if (c && (c.status === "fail" || c.status === "warn" || (f.check === "dedupe" && c.status === "info"))) {
			f.status = "unverified"
			f.detail = `${f.detail} Doctor still reports: ${c.detail}`
		}
	}
	return fixes
}

function fixLines(fixes, indent = "  ") {
	const mark = { applied: "+", "would-apply": "~", manual: "!", failed: "✗", unverified: "?" }
	const word = { applied: "", "would-apply": "", manual: "by hand: ", failed: "failed: ", unverified: "unverified: " }
	return fixes
		.map(
			(f) =>
				`${indent}${mark[f.status]} ${f.check.padEnd(14)}${word[f.status]}${f.file ? `${f.file} — ` : ""}${f.detail}\n` +
				(f.snippet ? `${f.snippet.split("\n").map((l) => `${indent}      ${l}`).join("\n")}\n` : ""),
		)
		.join("")
}

function cmdDoctorFix() {
	const dryRun = flags.has("dry-run")
	const before = doctorReport()
	const wiring = { ...before, checks: before.checks.filter((c) => c.name !== "migrations") }
	const fixes = fixWiring({ root: CWD, pkgRoot: PKG_ROOT, report: wiring, framework: detectFramework(CWD), dryRun, install: !flags.has("no-install"), quiet: JSON_OUT })
	if (before.checks.some((c) => c.name === "migrations")) {
		const run = runMigrations(CWD, { dryRun })
		if (run.changes.length) fixes.push({ check: "migrations", status: dryRun ? "would-apply" : "applied", detail: `${run.changes.length} rename(s) in ${run.files.join(", ")}` })
		for (const f of run.findings) fixes.push({ check: "migrations", status: "manual", file: `${f.path}:${f.line}`, detail: `${f.what} ${f.instead}` })
	}
	const after = dryRun ? before : doctorReport()
	verifyFixes(fixes, after)
	const { failed } = after
	if (JSON_OUT) process.stdout.write(`${JSON.stringify({ type: "doctor.fix", data: { ...after, dryRun, fixes } }, null, DENSE ? 0 : 1)}\n`)
	else
		process.stdout.write(
			[
				fixes.length ? `${dryRun ? "Would fix (dry run, nothing written):" : "Fixes:"}\n${fixLines(fixes)}` : "Nothing to fix.\n",
				`${dryRun ? "Now:" : "After:"}\n${doctorLines(after.checks)}`,
				failed ? `[sable doctor] ✗ ${failed} failure(s)${dryRun ? "" : " left; the steps marked ! need you"}.\n` : `[sable doctor] ✓ wiring holds.${overrideNote(after.checks)}\n`,
			].join("\n"),
		)
	logInvocation(failed ? 1 : 0)
	process.exit(failed ? 1 : 0)
}

/* ── init ───────────────────────────────────────────────────────────────────── */

/**
 * The install recipe, run: doctor --fix, the agent skill, and the provider the
 * app still has to mount. Each step is the code its own command runs, so init
 * can never wire an app differently from what doctor checks.
 */
async function cmdInit() {
	if (!existsSync(join(CWD, "package.json")))
		fail("ERR_INIT", `No package.json in ${CWD}.`, ["Run sable init from your app's root.", "Starting fresh: pnpm create vite@latest my-app --template react-ts, then pnpm add @sableui/react && pnpm exec sable init"])
	const dryRun = flags.has("dry-run")
	const framework = detectFramework(CWD)
	const packageManager = detectPackageManager(CWD)
	const before = doctorReport()
	const fixes = fixWiring({ root: CWD, pkgRoot: PKG_ROOT, report: before, framework, dryRun, install: !flags.has("no-install"), quiet: JSON_OUT, fresh: true })
	const ignore = ignoreRunFiles({ root: CWD, dryRun })
	if (ignore) fixes.push(ignore)

	let agent
	if (flags.has("no-agent")) agent = { status: "skipped" }
	else
		try {
			// update: an unchanged managed entry from an older Sable is refreshed;
			// one with local edits still refuses, and is reported for the user.
			const setup = installAgentSkill({ root: CWD, project: CWD, packageRoot: PKG_ROOT, target: "all", update: true, dryRun, instructions: !flags.has("no-instructions") })
			agent = { status: dryRun ? "would-apply" : "applied", destinations: setup.destinations, instructions: setup.instructions, instructionsChanged: setup.instructionsChanged, next: setup.next }
		} catch (error) {
			agent = { status: "manual", detail: error.message, fix: "sable setup --agent --dry-run" }
		}

	/* The Stop hook changes how Claude Code behaves, so init never adds it on its
	 * own. A person at a terminal is asked; an agent running init (no TTY) gets
	 * the one-line offer in the output, and --hook adds it either way. */
	let hook = null
	if (agent.status === "applied" || agent.status === "would-apply") {
		let want = flags.has("hook")
		const interactive = process.stdin.isTTY && process.stdout.isTTY && !JSON_OUT && !dryRun
		if (!want && !flags.has("no-hook") && interactive) {
			const { createInterface } = await import("node:readline/promises")
			const rl = createInterface({ input: process.stdin, output: process.stdout })
			const answer = await rl.question("Add a Claude Code Stop hook, so Claude can't end a task while `sable check` fails? [Y/n] ")
			rl.close()
			want = !/^\s*n/i.test(answer)
		}
		try {
			hook = want ? installClaudeStopHook({ root: CWD, project: CWD, dryRun }) : claudeStopHook({ root: CWD, project: CWD })
		} catch (error) {
			hook = { installed: false, error: error.message }
		}
	}

	const after = dryRun ? before : doctorReport()
	verifyFixes(fixes, after)
	const mounted = after.checks.find((c) => c.name === "icons")?.status === "pass"
	const providers = { ...providerSnippet(framework), mounted }
	// An app that is wired but built mostly without Sable needs the audit path
	// next, not a new build: `build` would start the product over.
	const lowAdoption = after.checks.some((c) => c.name === "adoption" && c.status === "warn")
	/* sable inspect drives a browser library the app has to have. Installing one is
	 * a choice about the app's dependencies, so init names the command. */
	const inspect = resolveLibrary(CWD) ? { ready: true } : { ready: false, fix: browserCommand(CWD) }
	const data = { framework: { id: framework.id, label: framework.label }, packageManager, dryRun, fixes, agent, inspect, stopHook: hook, providers, doctor: after, next: lowAdoption ? EXISTING_APP_NEXT : (agent.next ?? null) }

	if (JSON_OUT) process.stdout.write(`${JSON.stringify({ type: "init", data }, null, DENSE ? 0 : 1)}\n`)
	else {
		const agentText = {
			applied: () => `Agent skill: installed at ${agent.destinations.join(", ")}.\n${instructionsText({ ...agent, dryRun })}`,
			"would-apply": () => `Agent skill: would install at ${agent.destinations.join(", ")}.\n${instructionsText({ ...agent, dryRun })}`,
			skipped: () => "Agent skill: skipped (--no-agent).",
			manual: () => `Agent skill: not installed — ${agent.detail}\n  → ${agent.fix}`,
		}[agent.status]()
		const hookText = !hook
			? ""
			: hook.error
				? `Stop hook: not added — ${hook.error}`
				: hook.installed
					? `Stop hook: ${dryRun ? "would add to" : hook.alreadyPresent ? "already in" : "added to"} ${hook.settingsFile}. Claude can't end a task while sable check fails.`
					: `Stop hook (optional): sable init --hook, or sable setup --agent --hook, makes Claude Code run sable check before it can end a task.`
		const iconsFix = fixes.find((f) => f.check === "icons")
		const providerText = mounted
			? "Providers: <IconProvider> is mounted. MotionProvider and SableThemeProvider are optional: sable provider --list."
			: iconsFix?.status === "would-apply"
				? `Providers: <IconProvider> would be mounted in ${iconsFix.file}.`
				: iconsFix?.status === "manual"
					? "Providers: mount IconProvider as shown under icons above."
					: [`Providers — mount IconProvider once, in ${providers.file}${providers.then ? `, then ${providers.then}` : ""}:`, ...providers.code.split("\n").map((l) => `    ${l}`)].join("\n")
		process.stdout.write(
			[
				`sable init — ${framework.label}, ${packageManager}${dryRun ? " (dry run: nothing written or installed)" : ""}`,
				...(framework.id === "unknown" ? ["Not Vite or Next.js: init installs the packages and wires the stylesheet it finds; the bundler and provider steps are printed for you."] : []),
				"",
				fixes.length ? `${dryRun ? "Would fix:" : "Fixes:"}\n${fixLines(fixes)}` : "Nothing to fix.\n",
				agentText,
				...(hookText ? [hookText] : []),
				...(inspect.ready ? [] : [`Measuring a page: sable inspect <url> needs a browser library. Run: ${inspect.fix}`]),
				"",
				providerText,
				"",
				`Doctor:\n${doctorLines(after.checks)}`,
				after.failed
					? `[sable init] ✗ ${after.failed} failure(s) ${dryRun ? "now" : "left; the steps marked ! need you"}. Re-check with sable doctor.`
					: `[sable init] ✓ wiring holds.${overrideNote(after.checks)} Next: ${lowAdoption ? EXISTING_APP_NEXT : (agent.next ?? "sable docs building-with-sable")}`,
				"",
			].join("\n"),
		)
	}
	logInvocation(after.failed ? 1 : 0)
	process.exit(after.failed ? 1 : 0)
}

const EXISTING_APP_NEXT = "most of this app's UI isn't built from Sable yet. Tell your agent \"move this app onto Sable\": it lists what to swap and asks before changing anything."

/* ── upgrade ────────────────────────────────────────────────────────────────── */

/**
 * The whole update in one command: the package, then the NEW version's init.
 * This process is the old CLI, so after installing it hands over to the
 * freshly installed bin rather than running its own init: the skill entries,
 * the instructions block and the checks must be the new release's.
 */
function migrateLines({ from, dryRun, files, changes, findings }) {
	const show = (s) => s.replace(/\s+/g, " ").trim()
	const at = (x) => `  ${x.version.padEnd(8)}${x.path}:${x.line}  `
	return [
		changes.length
			? `sable migrate — ${dryRun ? "would change" : "changed"} ${changes.length} place(s) in ${files.length} file(s):\n${files.map((f) => `  ${f}`).join("\n")}\n\n${changes.map((c) => `${at(c)}${show(c.before)} → ${show(c.after)}`).join("\n")}`
			: "sable migrate — nothing to rewrite.",
		...(findings.length ? [`\n${findings.length} for you to decide:\n${findings.map((f) => `${at(f)}${f.what} ${f.instead}`).join("\n")}`] : []),
		...(dryRun && changes.length ? ["\nDry run: nothing written."] : []),
		from
			? `\nIt covers what can be found in code. sable upgrade --since ${from} prints every breaking entry; read those, then run your type check and sable check.`
			: "\nWithout --from <version> (the Sable the app was on), changed defaults and callbacks are not listed. Then run your type check and sable check.",
	].join("\n")
}

function cmdMigrate() {
	const from = flags.has("from") ? String(flags.get("from")).replace(/^v/, "") : null
	if (from !== null && !/^\d+\.\d+\.\d+/.test(from)) fail("ERR_USAGE", "sable migrate --from takes the version the app was on, e.g. --from 0.24.0.", ["sable migrate --from 0.24.0 --dry-run"])
	if (!existsSync(join(CWD, "package.json"))) fail("ERR_USAGE", `No package.json in ${CWD}.`, ["Run sable migrate from your app's root."])
	const outside = rest.find((path) => {
		const rel = relative(CWD, resolve(CWD, path))
		return rel.startsWith("..") || isAbsolute(rel) || !existsSync(resolve(CWD, path))
	})
	if (outside) fail("ERR_USAGE", `Not a path in this project: ${outside}`, ["sable migrate src --dry-run"])
	const result = runMigrations(CWD, { from, dryRun: flags.has("dry-run"), paths: rest })
	ok("migrate", result, () => migrateLines(result))
}

function cmdUpgrade() {
	/* --check: ask now, whatever the cache or the off switch says, and change
	 * nothing. The explicit form of what doctor does once a day. */
	if (flags.has("check")) {
		const update = updateCheck({ installed: R.version, fresh: true })
		if (!update) fail("ERR_UPGRADE", "Could not reach the npm registry to look up the latest release.", ["Check the connection and try again", "npm view @sableui/react version"])
		ok("upgrade.check", update, update.behind ? `${update.installed} installed; ${update.latest} is out.${updateSummary(update)} Run sable upgrade to move to it.` : `${update.installed} is the latest release.`)
	}
	/* --since <version>: the breaking and migration entries after that version,
	 * from the installed changelog. What upgrade prints after an install, on
	 * demand, for an app that was upgraded some other way. */
	if (flags.has("since")) {
		const since = String(flags.get("since"))
		if (!/^\d+\.\d+\.\d+/.test(since)) fail("ERR_USAGE", "sable upgrade --since takes the version the app was on, e.g. --since 0.24.0.", ["sable upgrade --since 0.24.0"])
		const notes = upgradeNotes(readFileSync(join(PKG_ROOT, "CHANGELOG.md"), "utf8"), since, R.version, MIGRATIONS)
		ok("upgrade.notes", notes, breakingNotes(notes.entries, notes))
	}
	let pkg
	try {
		pkg = JSON.parse(readFileSync(join(CWD, "package.json"), "utf8"))
	} catch {
		fail("ERR_UPGRADE", `No package.json in ${CWD}.`, ["Run sable upgrade from your app's root."])
	}
	const spec = pkg.dependencies?.["@sableui/react"] ?? pkg.devDependencies?.["@sableui/react"]
	if (!spec) fail("ERR_UPGRADE", "@sableui/react is not a dependency of this project.", ["pnpm add @sableui/react, then pnpm exec sable init"])
	const pm = detectPackageManager(CWD)
	const dryRun = flags.has("dry-run")
	const local = LOCAL_SPEC.test(String(spec))
	const requested = flags.get("to")
	if (requested != null && !/^\d+\.\d+\.\d+$/.test(requested)) fail("ERR_BAD_ARGUMENT", "--to needs a stable version such as 0.39.0.")
	const install = installCommand(pm, [`@sableui/react@${requested ?? "latest"}`], { dev: !pkg.dependencies?.["@sableui/react"] })
	const say = (line) => { if (!JSON_OUT) process.stdout.write(`${line}\n`) }

	if (flags.has("no-install")) say("sable upgrade — skipping the package update (--no-install).")
	else if (local) say(`sable upgrade — @sableui/react comes from ${spec}, which "latest" can't replace. Update that copy yourself; running the installed version's init.`)
	else if (dryRun) say(`sable upgrade — would run: ${install.join(" ")}`)
	else {
		say(`sable upgrade — ${install.join(" ")}`)
		const r = spawnSync(install[0], install.slice(1), { cwd: CWD, stdio: JSON_OUT ? "pipe" : "inherit", shell: process.platform === "win32" })
		if (r.status !== 0) fail("ERR_UPGRADE", `${install.join(" ")} exited ${r.status}.`, ["Fix the install, then run sable upgrade --no-install."])
	}

	// The installed package's own CLI, resolved the way the skill resolves it.
	let bin = join(PKG_ROOT, "bin", "sable.mjs")
	try {
		const registry = createRequire(join(CWD, "package.json")).resolve("@sableui/react/registry.json")
		const installed = join(dirname(registry), "bin", "sable.mjs")
		if (existsSync(installed)) bin = installed
	} catch { /* not resolvable from here (a workspace copy): this CLI's init is the installed one */ }
	/* What the move can have broken, before init's report: the entries between
	 * the version this CLI is (the one that was installed) and the one it just
	 * installed, read from the new package's changelog. Text mode only, so
	 * --json stays one document; `sable upgrade --since` returns them as data. */
	const root = dirname(dirname(bin))
	let to = R.version
	if (!dryRun) {
		try {
			to = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version
			if (to !== R.version && !JSON_OUT) {
				const entries = changelogBreaking(readFileSync(join(root, "CHANGELOG.md"), "utf8"), { after: R.version, through: to })
				say(`\nsable upgrade — ${R.version} → ${to}. ${breakingNotes(entries, { from: R.version, to })}\n`)
			}
		} catch { /* no changelog to read: migrate and init still run */ }
	}
	/* Then fix what those entries broke, with the new package's list: only it
	 * knows its own breaks. A dry run has not installed it, so it can preview
	 * only what this version already knows. */
	let migrationFailed = false
	if (!flags.has("no-migrate") && existsSync(join(root, "scripts", "migrations.mjs"))) {
		const args = [bin, "migrate", ...(to !== R.version ? ["--from", R.version] : []), ...(dryRun ? ["--dry-run"] : [])]
		// stdout belongs to init's document under --json, so the report goes to stderr.
		const m = spawnSync(process.execPath, args, { cwd: CWD, stdio: JSON_OUT ? ["ignore", 2, "inherit"] : "inherit" })
		migrationFailed = m.status !== 0
		if (migrationFailed) process.stderr.write("[sable] sable migrate did not finish; run it again on its own.\n")
		say("")
	}
	const passed = ["dry-run", "hook", "no-hook", "no-instructions", "json"].filter((f) => flags.has(f)).map((f) => `--${f}`)
	const r = spawnSync(process.execPath, [bin, "init", ...passed], { cwd: CWD, stdio: "inherit" })
	const code = migrationFailed ? 1 : (r.status ?? 1)
	logInvocation(code)
	process.exit(code)
}

function doctorLines(checks, indent = "  ") {
	const mark = { pass: "✓", warn: "!", fail: "✗", info: "·" }
	return checks
		.map((c) => `${indent}${mark[c.status]} ${c.name.padEnd(14)}${c.detail}\n${c.fix ? `${indent}    → ${c.fix}\n` : ""}`)
		.join("")
}

function collectSources(match, limit = 4000) {
	return appFiles(CWD, (name) => match.test(name)).slice(0, limit)
		.map((path) => ({ path, text: readFileSync(path, "utf8") }))
}


/**
 * The `--ignore` globs of the first package.json script that runs sable-lint
 * with any (`"lint:design": "sable-lint src --ignore=src/lib/**"`), or null.
 */
function scriptLintIgnores() {
	let scripts = {}
	try {
		scripts = JSON.parse(readFileSync(join(CWD, "package.json"), "utf8")).scripts ?? {}
	} catch {
		return null
	}
	for (const [script, command] of Object.entries(scripts)) {
		if (typeof command !== "string" || !/\bsable-lint\b/.test(command)) continue
		const globs = [...command.matchAll(/--ignore(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))/g)].map((m) => m[1] ?? m[2] ?? m[3])
		if (globs.length) return { script, globs }
	}
	return null
}

function readConfigs() {
	return ["vite.config.ts", "vite.config.mts", "vite.config.js", "vite.config.mjs", "next.config.ts", "next.config.js", "next.config.mjs", "webpack.config.js"]
		.map((f) => (existsSync(join(CWD, f)) ? readFileSync(join(CWD, f), "utf8") : ""))
		.join("\n")
}

/* ── lint (passthrough) ─────────────────────────────────────────────────────── */

/**
 * Run one of the package's scripts with the argv a delegating command was given,
 * minus the flags only `sable` understands. With `--json --dense`, a JSON
 * document on stdout is re-emitted on one line, so `--dense` means the same
 * thing here as on the commands `sable` answers itself.
 */
function runScript(file, args = forwarded) {
	const r = spawnSync(process.execPath, [file, ...args], { encoding: "utf8", cwd: CWD, maxBuffer: 256 * 1024 * 1024 })
	return { code: r.status ?? 1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" }
}

function passThrough({ code, stdout, stderr }) {
	let out = stdout
	if (JSON_OUT && DENSE && out.trim()) {
		try {
			out = `${JSON.stringify(JSON.parse(out))}\n`
		} catch {
			/* Not one JSON document; print it as it came. */
		}
	}
	process.stdout.write(out)
	process.stderr.write(stderr)
	logInvocation(code)
	process.exit(code)
}

function cmdLint() {
	passThrough(runScript(join(HERE, "sable-lint.mjs")))
}

/**
 * Printed with every pattern's code and skeleton. A pattern is one product's
 * design, and a builder whose brief resembles it shipped it nearly as is: the
 * same lead, the same strip, the same rail. What transfers is the anatomy.
 */
const PATTERN_IS_AN_EXAMPLE = [
	"A worked example of one product's direction, not a template.",
	"Take the anatomy and the imports. Its lead, its device, its sections and its copy answer that product's brief;",
	"yours come from your own direction (sable docs setting-a-direction), even when the product is the same kind.",
].join("\n")

/* ── check ──────────────────────────────────────────────────────────────────── */

/**
 * The review steps from the skill's finish checklist that no tool can verify.
 * They are printed, numbered, after the automated checks pass or fail, because a
 * green `sable check` is a contract result, not a design approval — and an agent
 * that reads "✓" as "done" skips exactly these.
 */
const MANUAL_REVIEW = [
	{ step: "Measure the rendered design", how: "Run sable inspect <url> --captures .sable/review/<route> with a separate folder per route and round. Use --mode both for light and dark, and --edges for responsive layouts. Look at each width, grayscale and the focus ring. For interactive states, start with sable capture --template. List requiredStates, end each interaction with waitFor on its visible result and run sable capture --strict. Film motion separately with sable capture --record <screen>. Fix breakage and explain any observation you keep. See sable docs reviewing-a-design." },
	{ step: "Finish it", how: "sable docs finishing-a-design --detail brief — first, at 390px, whether each main screen shows what the person came for and lets them act on it; then a pass over spacing, alignment and type on the rendered screen at desktop and at 390px: one gap per relationship, shared baselines, exact edges, one dominant size, weight used sparingly, lede in proportion, no stranded last lines. Fix each at its source (a spacing step, a tier, the preset), not with a nudge." },
	{ step: "Have it judged", how: "sable docs design-critique — by a reviewer that did not build the page, given only the captures (a large window and the hover, focus, open and error states among them, and a recording wherever something moves), the direction's seven lines, the decisions already recorded in the brief, that guide, sable docs deciding-the-details and sable docs craft-review. It returns a verdict and findings. Fix, recapture, and send the new captures to a fresh reviewer until the verdict is \"holds up\", for as many rounds as the review depth chosen for this project allows (quick 1, standard up to 3, thorough up to 7; standard when none was chosen). \"Holds up, if these are fixed\" is not a pass while any is blocking: fix them and have a fresh reviewer check those fixes. \"Tidy and anyone's\" sends the build back to its direction. No command scores how a screen looks, and a quiet report is not approval." },
	{ step: "Use it", how: "sable docs reviewing-a-journey and sable docs testing-with-real-data — operate the primary task and its recovery path by keyboard and by touch through loading, empty, error and success, with the realistic worst case for every value: the long and the two-letter name, the missing field, a count of one, the empty and the huge list, at its real container width." },
	{ step: "Watch it", how: "sable docs layout-stability and sable docs reviewing-motion — on a slow, cold load nothing moves that the person did not move; motion explains a change; with prefers-reduced-motion (or MotionProvider \"reduced\") state still changes and nothing keeps moving." },
	{ step: "Write the reuse inventory", how: "List the Sable components, parts, utilities and token groups used, and every app-owned UI or CSS addition with the catalog search that justified it. Start from the app-owned surfaces and rebuilt parts sable check lists (sable grade --json → inventory, rebuiltParts) and note, for each, whether you used the Sable part named beside it or kept your own, and why. Either is fine for layout and look. Behavior (controls, overlays, keyboard handling) comes from Sable. A capability Sable lacks is recorded, not only described: sable gap \"<need>\" --search \"<query>\" --missing \"<smallest addition>\" --stand-in <file>." },
	{ step: "Record what you learned", how: "sable docs learning-from-builds — keep conditional lessons with evidence (sable learn --record); never record human approval you did not get. If the user corrected the design more than once, propose those corrections as rules and write the ones they approve." },
]

/** The number in the JSON, for whatever parses it. Printed without this it was read as a mark for the design. */
const SCORE_MEANING = "How much of Sable's code contract the source keeps, out of 100. It says nothing about how the design looks or works."

/** What no command here looks at. Named, because a list of passing checks reads as if it covered them. */
const NOT_JUDGED = ["direction", "hierarchy", "composition", "whether it is good"]

/** What sable inspect last measured in this project, and whether the source has changed since. */
function renderedReport(paths) {
	const runs = readRuns(CWD)
	if (!runs.length) return { status: "not-measured", pages: [] }
	let edited = 0
	try {
		for (const file of appFiles(CWD, (name) => /\.(tsx?|jsx?|css|scss)$/.test(name), paths.filter((path) => existsSync(resolve(CWD, path))))) edited = Math.max(edited, statSync(file).mtimeMs)
	} catch {
		/* Without the source's dates, what was measured is still worth saying. */
	}
	const pages = runs.map((run) => ({ ...run, stale: Date.parse(run.at) < edited }))
	return { status: pages.every((page) => page.stale) ? "stale" : "measured", pages }
}

async function cmdCheck() {
	const initialCwd = CWD
	/* Where to check. A Stop hook's command must carry no shell syntax — Claude
	 * Code runs it under Git Bash, or PowerShell 5.1 where neither `&&` nor
	 * "${VAR}" works — so it cannot `cd` first. Instead the hook runs from
	 * anywhere and `check` finds the project itself: Claude Code's
	 * CLAUDE_PROJECT_DIR, plus `--root` for a workspace package inside it. */
	const rootFlag = flags.get("root")
	if (rootFlag === true) fail("ERR_BAD_ARGUMENT", "--root needs a directory.", ["sable check --root apps/web"])
	const base = flags.has("stop-hook") && process.env.CLAUDE_PROJECT_DIR ? process.env.CLAUDE_PROJECT_DIR : CWD
	const target = rootFlag ? resolve(base, rootFlag) : base
	if (!existsSync(target) || !statSync(target).isDirectory()) fail("ERR_BAD_ARGUMENT", `Not a directory: ${target}`, ["sable check --root <project dir>"])
	if (target !== CWD) {
		process.chdir(target)
		CWD = target
	}
	const paths = rest.length ? rest : ["src"]
	/* The app's lint scope. An app that keeps data in its source (a design tool's
	 * document colours) already says so in the sable-lint command it runs, and a
	 * check that ignored that command failed on the data, and taught the agent to
	 * "fix" artwork. Still no config file: the globs come from a command anyone
	 * can read, check prints where it got them, and --ignore replaces them. */
	const given = [flags.get("ignore") ?? []].flat().filter((g) => typeof g === "string")
	const inherited = given.length ? null : scriptLintIgnores()
	const ignoreGlobs = inherited ? inherited.globs : given
	const ignore = ignoreGlobs.flatMap((g) => ["--ignore", g])
	const checks = []

	let available
	const doctor = doctorReport(update => { available = update })
	const doctorFailures = doctor.checks.filter((c) => c.status === "fail")
	checks.push({
		name: "doctor",
		status: doctorFailures.length ? "fail" : "pass",
		summary: doctorFailures.length ? `${doctorFailures.length} wiring failure(s): ${doctorFailures.map((c) => c.name).join(", ")}` : "wiring holds",
		details: doctorFailures.map((c) => `${c.name}: ${c.detail}${c.fix ? ` → ${c.fix}` : ""}`),
		// Warnings and notes don't fail the check, but they are things to act on,
		// and a passing check that printed nothing else hid them from the agent.
		// Adoption is reported once, from grade, with its swaps.
		notes: doctor.checks.filter((c) => (c.status === "warn" || c.status === "info") && c.name !== "adoption").map((c) => `${c.name}: ${c.detail}${c.fix ? ` → ${c.fix}` : ""}`),
		data: doctor,
	})

	const parse = (r) => {
		try {
			return JSON.parse(r.stdout)
		} catch {
			return null
		}
	}
	const firstLine = (r) => (r.stderr || r.stdout).trim().split("\n")[0] ?? "no output"

	const lintRun = runScript(join(HERE, "sable-lint.mjs"), [...paths, ...ignore, "--json"])
	const lint = parse(lintRun)
	if (!lint || lint.type === "error") checks.push({ name: "lint", status: "error", summary: lint?.message ?? firstLine(lintRun), details: [] })
	else {
		const v = lint.data.violations
		checks.push({
			name: "lint",
			status: v.length ? "fail" : "pass",
			summary: v.length ? `${v.length} violation(s) in ${lint.data.filesScanned} files` : `${lint.data.filesScanned} files clean`,
			details: v.map((x) => `${x.ruleId} — ${x.file}:${x.line} → ${x.match}`),
			notes: inherited ? [`scope: ${inherited.globs.map((g) => `--ignore ${g}`).join(" ")}, from package.json "${inherited.script}" (pass --ignore to replace it)`] : [],
			data: lint.data,
		})
	}

	const review = typeof flags.get("review") === "string" ? ["--review", flags.get("review")] : []
	const icons = typeof flags.get("icons") === "string" ? ["--icons", flags.get("icons")] : []
	const gradeRun = runScript(join(PKG_ROOT, "scripts", "grade.mjs"), [...paths, ...ignore, ...review, ...icons, "--json"])
	const grade = parse(gradeRun)
	if (!grade || grade.type === "error") checks.push({ name: "grade", status: "error", summary: grade?.message ?? firstLine(gradeRun), details: [] })
	else {
		// Contract violations are lint's to report; grade adds what lint cannot see.
		const LABELS = { hallucinatedComponent: "hallucinated components", hallucinatedProp: "hallucinated props", radixIdiom: "Radix idioms", hardcodedControl: "hardcoded control heights", offContractIcon: "off-contract icons" }
		const found = Object.entries(LABELS).filter(([k]) => grade.counts[k])
		const reviewMissing = review.length > 0 && grade.review?.status !== "review-recorded"
		const details = found.flatMap(([k]) => grade.findings[k].map((f) => `${LABELS[k]} — ${f.file}:${f.line} → ${f.name ?? f.prop ?? f.what ?? f.match}${f.component ? ` on ${f.component}` : ""}${f.from ? ` from ${f.from}${f.reason ? ` (${f.reason})` : ""}` : ""}${f.via ? ` via ${f.via}` : ""}${f.suggest?.length ? `; the set has ${f.suggest.join(", ")} (sable icon)` : ""}`))
		if (reviewMissing) details.push(`review: ${grade.review?.status ?? "missing"}${grade.review?.problems?.length ? ` — ${grade.review.problems.join("; ")}` : ""}`)
		checks.push({
			name: "grade",
			status: found.length || reviewMissing ? "fail" : "pass",
			summary: [
				...(grade.score === 100 ? [] : [`static contract ${grade.score} of 100`]),
				found.length ? found.map(([k]) => `${grade.counts[k]} ${LABELS[k]}`).join(", ") : "no hallucinated components or props, Radix idioms, hardcoded heights or off-contract icons",
				reviewMissing ? `review ${grade.review?.status ?? "missing"}` : "",
			]
				.filter(Boolean)
				.join("; "),
			details,
			// A half-themed palette passes the contract and breaks the moment
			// someone switches modes, so it is said on the grade line, as a warning.
			notes: [
				...(grade.modes?.status === "warn" ? [`warn — color modes: ${grade.modes.lightOnly.length} color token(s) set for light with no dark value (${grade.modes.lightOnly.slice(0, 4).map((t) => `--${t.name}`).join(", ")}${grade.modes.lightOnly.length > 4 ? ", …" : ""}) → ${grade.modes.fix}`] : []),
				...(grade.modes && !grade.modes.modeControl ? ["color modes: nothing imports ThemeSwitcher, ThemeSelector or useSableTheme, so no one can switch modes to review both → mount ThemeSwitcher under SableThemeProvider, or pin the one mode the brief asks for"] : []),
			],
			data: { score: grade.score, scoreMeaning: SCORE_MEANING, contract: grade.contract, counts: grade.counts, review: grade.review, findings: grade.findings, modes: grade.modes },
		})
	}
	/* App-owned surfaces, from grade. Never a failure: the input to the reuse
	 * inventory (finish step 7), which otherwise gets written from memory. */
	const inventory = grade && grade.type !== "error" ? (grade.inventory ?? null) : null
	/* Adoption, from grade. Never a failure either: wiring can hold while the app
	 * composes almost none of Sable, and the move onto it is the user's call. */
	const adoption = grade && grade.type !== "error" ? (grade.adoption ?? null) : null
	/* Rebuilt parts, from grade: elements and app CSS standing in for a part
	 * Sable ships, or reaching into one. Notes, answered in the reuse inventory. */
	const rebuilt = grade && grade.type !== "error" ? (grade.rebuiltParts ?? null) : null
	const lowAdoption = adoption && (adoption.level === "none" || adoption.level === "low")
	/* Recorded gaps: a surface or rebuilt part in a gap's stand-in file is
	 * already accounted for, and says so beside its note. */
	let gaps = []
	try {
		gaps = readGaps(CWD)
	} catch {
		/* doctor reports an unreadable gaps file. */
	}
	const gapFor = (file) => {
		// A stylesheet holds many things, and one of them having a gap says nothing about the rest.
		if (/\.(css|scss)$/.test(file)) return ""
		const g = gaps.find((x) => (x.standIn ?? []).includes(file))
		return g ? ` [gap: ${g.id}]` : ""
	}

	const failed = checks.filter((c) => c.status !== "pass").map((c) => c.name)
	// A build that still scans all of Sable ships every component's classes;
	// trimming it is a finish step, because sources are only final once the app is.
	const manual = [
		...(lowAdoption ? [{ step: "Ask about moving onto Sable", how: `${adoption.recommendation} The swaps are listed under Adoption above; sable docs auditing-an-app ("Adoption") covers how to put the choice to the user.` }] : []),
		...MANUAL_REVIEW,
		...(doctor.checks.some((c) => c.name === "css:size") ? [{ step: "Ship only the CSS you use", how: "sable sources --write src/sable-sources.css, then @import it in place of the whole-package @source (about 49 KB of CSS, minified and gzipped, down to what the app imports). Re-run it whenever you import something new from Sable; sable check fails while it is stale." }] : []),
	]
	/* What the app owns on purpose, from grade: its drawn objects and materials. */
	const art = grade && grade.type !== "error" ? (grade.art ?? null) : null
	const materials = grade && grade.type !== "error" ? (grade.materials ?? null) : null
	const data = { paths, passed: !failed.length, failed, checks, inventory, adoption, rebuiltParts: rebuilt, art, materials, gaps, manualReview: manual }
	const recorded = grade?.review?.status === "review-recorded"
	Object.assign(data, {
		contract: { status: failed.length ? "fail" : "pass", verified: ["wiring", "lint rules", "tokens", "component names and props"], score: { value: grade?.score ?? null, of: 100, meaning: SCORE_MEANING } },
		rendered: renderedReport(paths),
		design: { status: recorded ? "review-recorded" : "not-reviewed", notJudged: NOT_JUDGED },
	})
	const MARK = { pass: "✓", fail: "✗", error: "✗" }
	const MAX_DETAILS = 12
	const standingLines = () => {
		const { status, pages } = data.rendered
		const broken = pages.filter((page) => page.broken.length)
		const widths = [...new Set(pages.flatMap((page) => page.widths))].sort((a, b) => a - b)
		const measured = `${pages.length} page${pages.length === 1 ? "" : "s"} at ${widths.join(", ")}px${broken.length ? `; still broken: ${broken.slice(0, 3).map((page) => `${page.broken.join(", ")} on ${page.url}`).join("; ")}` : "; nothing broken"}${pages.some((page) => page.stale) ? `. ${status === "stale" ? "The source has changed since, so measure again" : `${pages.filter((page) => page.stale).length} of them before the last change`}` : ""}`
		return [
			...(failed.length ? [] : ["  Verified in the source: the wiring, the lint rules, tokens, and that every component and prop exists."]),
			`  Measured on the page:   ${status === "not-measured" ? "nothing yet. sable inspect <url> measures overflow, faint text on fills, clipped type, spacing and focus" : measured}.`,
			`  Judged by no tool:      ${NOT_JUDGED.slice(0, -1).join(", ")}, and ${NOT_JUDGED.at(-1)}.${recorded ? " A review is recorded." : ""}`,
		]
	}
	/** Every recorded gap in full buried the failures above them. One that needs an answer is a warning, and stays. */
	const shortNotes = (c) => {
		const quiet = c.name === "doctor" ? c.data.checks.filter((each) => each.status === "info" && each.name.startsWith("gap:")).map((each) => `${each.name}: `) : []
		if (quiet.length < 3) return c.notes ?? []
		return [...c.notes.filter((note) => !quiet.some((start) => note.startsWith(start))), `${quiet.length} recorded gaps still stand: sable gap --list`]
	}
	const summaryText = () =>
		[
			`sable check — ${paths.join(" ")}`,
			...checks.flatMap((c) => [
				`  ${MARK[c.status]} ${c.name.padEnd(7)}${c.summary}`,
				...c.details.slice(0, MAX_DETAILS).map((d) => `      ${d}`),
				...(c.details.length > MAX_DETAILS ? [`      … ${c.details.length - MAX_DETAILS} more: sable ${c.name}${c.name === "doctor" ? "" : ` ${paths.join(" ")}`}`] : []),
				...shortNotes(c).map((n) => (n.startsWith("warn — ") ? `      ${n}` : `      note — ${n}`)),
			]),
			"",
			failed.length ? `[sable check] ✗ ${failed.join(", ")} failed. Fix these and run sable check again.` : "[sable check] ✓ doctor, lint and grade pass. That is about the code, and not approval of the design.",
			...standingLines(),
		].join("\n")
	const inventoryText = () => {
		const list = inventory?.surfaces ?? []
		if (!list.length) return ""
		return [
			"",
			`App-owned surfaces, for the reuse inventory — ${list.length}. Notes, not failures: use the Sable part named if it fits your design, or keep yours.`,
			...list.slice(0, MAX_DETAILS).map((s) => `      ${s.file}:${s.line}  <${s.tag}> ${s.kind} (${s.classes}) → Sable has ${s.consider}${gapFor(s.file)}`),
			...(list.length > MAX_DETAILS ? [`      … ${list.length - MAX_DETAILS} more: sable grade ${paths.join(" ")} --json → inventory.surfaces`] : []),
			"",
		].join("\n")
	}
	const rebuiltText = () => {
		const all = rebuilt?.items ?? []
		if (!all.length) return ""
		const more = (list) => (list.length > MAX_DETAILS ? [`      … ${list.length - MAX_DETAILS} more: sable grade ${paths.join(" ")} --json → rebuiltParts.items`] : [])
		const list = all.filter((r) => r.kind !== "override")
		// One line per remedy: twelve rules on one table are one decision, not twelve.
		const outside = new Map()
		for (const r of all) if (r.kind === "override") outside.set(r.consider, [...(outside.get(r.consider) ?? []), r])
		const count = all.length - list.length
		const alike = new Map()
		for (const r of list) alike.set(r.consider, [...(alike.get(r.consider) ?? []), r])
		for (const [consider, items] of alike) if (items.length < 3) alike.delete(consider)
		const single = list.filter((r) => !alike.has(r.consider))
		const grouped = (groups) => [...groups].flatMap(([consider, items]) => [`      ${items[0].what}${items.length > 1 ? `, and ${items.length - 1} more like it` : ""} → ${consider}`, `        ${where(items)}`])
		const where = (items) => {
			const files = new Map()
			for (const r of items) files.set(r.file, [...(files.get(r.file) ?? []), r.line])
			return [...files].map(([file, lines]) => `${file}:${lines.slice(0, 6).join(",")}${lines.length > 6 ? `,… (${lines.length})` : ""}`).join("  ")
		}
		return [
			...(list.length
				? [
						"",
						`Rebuilt parts — ${list.length}. Sable ships these. Use the part (or its variant or prop), or say in the reuse inventory why yours stays. A part that cannot fit your design is a missing variant to record (sable gap), not a reason to rebuild it.`,
						...single.slice(0, MAX_DETAILS).map((r) => `      ${r.file}:${r.line}  ${r.what}${r.count ? ` ×${r.count}` : ""} → ${r.consider}${gapFor(r.file)}`),
						...more(single),
						...grouped(alike),
					]
				: []),
			...(count
				? [
						"",
						`Sable parts restyled from outside — ${count} rule${count === 1 ? "" : "s"}, ${outside.size} kind${outside.size === 1 ? "" : "s"}. Each kind is one decision: use what is named, or record one gap for it (sable gap).`,
						...grouped(outside),
					]
				: []),
			"",
		].join("\n")
	}
	const ownText = () => {
		const lines = []
		if (art?.total)
			lines.push(
				"",
				`App-owned art: ${artSummary(art)}. Not judged as interface or counted against the score; list it in the reuse inventory.`,
				...art.names.map((a) => `      ${a.name} — ${a.markup} markup and ${a.css} CSS lines in ${a.files.join(", ")}`),
				...(art.overreach ? [`      warn — ${art.overreach.message} → put data-sable-art on the drawn object only (${art.overreach.file}:${art.overreach.line})`] : []),
			)
		if (materials?.total) lines.push("", `App materials: ${materialSummary(materials)}.`)
		return lines.length ? `${lines.join("\n")}\n` : ""
	}
	const adoptionText = () => {
		if (!adoption || adoption.level === "empty" || (adoption.level === "sable" && !adoption.swaps.length)) return ""
		return [
			"",
			`Adoption — ${adoption.level}. ${adoption.summary}`,
			`      ${adoption.recommendation}`,
			...swapLines(adoption, MAX_DETAILS),
			"",
		].join("\n")
	}
	const manualText = () =>
		[
			"",
			"Automated checks cannot judge the design. Before calling it done:",
			...manual.map((m, i) => `  ${i + 1}. ${m.step}: ${m.how}`),
		].join("\n")

	/* Stop-hook mode (Claude Code): exit 2 blocks the agent from ending its turn
	 * and feeds stderr back to it. A Stop hook that always blocks can loop, so
	 * when the agent is already continuing because of a stop hook
	 * (`stop_hook_active`), report and let it stop rather than block again. */
	if (flags.has("stop-hook")) {
		let input = {}
		try {
			input = JSON.parse(readFileSync(0, "utf8") || "{}")
		} catch {
			/* No or malformed hook input: treat it as a first stop. */
		}
		logInvocation(failed.length ? 2 : 0)
		if (!failed.length) process.exit(0)
		if (input.stop_hook_active) {
			process.stdout.write(`${summaryText()}\n(sable check still fails; not blocking a second time.)\n`)
			process.exit(0)
		}
		process.stderr.write(`${summaryText()}\n${manualText()}\n`)
		process.exit(2)
	}

	if (JSON_OUT) process.stdout.write(`${JSON.stringify({ type: "check", data }, null, DENSE ? 0 : 1)}\n`)
	else process.stdout.write(`${summaryText()}\n${adoptionText()}${rebuiltText()}${inventoryText()}${ownText()}${manualText()}\n`)
	if (canOfferUpgrade(available, { tty: process.stdin.isTTY && process.stdout.isTTY, json: JSON_OUT, flags }) && await confirmUpgrade(available)) {
		const result = spawnSync(process.execPath, [join(PKG_ROOT, "bin/sable.mjs"), "upgrade", "--to", available.latest, "--no-hook"], { cwd: CWD, stdio: "inherit" })
		if (result.status !== 0) fail("ERR_UPGRADE", "The upgrade did not finish cleanly. Review the report and run sable check again.")
		// Resolve again after the install. --root was relative to the original cwd.
		const installed = createRequire(join(CWD, "package.json")).resolve("@sableui/react/registry.json")
		const next = spawnSync(process.execPath, [join(dirname(installed), "bin/sable.mjs"), ...argv, "--no-prompt"], {
			cwd: initialCwd, stdio: "inherit", env: { ...process.env, SABLE_NO_UPDATE_CHECK: "1" },
		})
		logInvocation(next.status ?? 1)
		process.exit(next.status ?? 1)
	}
	logInvocation(failed.length ? 1 : 0, failed.length ? "ERR_CHECK_FAILED" : undefined)
	process.exit(failed.length ? 1 : 0)
}

/* ── Dispatch. ──────────────────────────────────────────────────────────────── */

function cmdGrade() {
	const run = runScript(join(PKG_ROOT, "scripts/grade.mjs"))
	let output = run.code === 0 ? run.stdout : `${run.stdout}${run.stderr}`
	const code = run.code
	if (JSON_OUT) {
		try {
			const data = JSON.parse(output)
			output = `${JSON.stringify(data.type === "error" ? data : { type: flags.has("template") ? "grade.template" : "grade.score", data }, null, DENSE ? 0 : 1)}\n`
		} catch { fail("ERR_GRADE_INPUT", output || "Grade failed to return a report.") }
	}
	process.stdout.write(output)
	logInvocation(code)
	process.exit(code)
}

/** The blank creative brief. The guide that explains it is llms/tasks/writing-a-creative-brief.md. */
function cmdBrief() {
	if (!flags.has("template") || rest.length) fail("ERR_BAD_ARGUMENT", "Use sable brief --template, and save what it prints as design/brief.md.", ["sable brief --template", "sable docs writing-a-creative-brief"])
	const markdown = readFileSync(join(PKG_ROOT, "skills", "sable", "brief-template.md"), "utf8")
	ok("brief.template", { saveAs: "design/brief.md", guide: "sable docs writing-a-creative-brief", markdown }, markdown)
}

function cmdLearn() {
	cmdDesignTool("design-memory.mjs")
}

function cmdDesignTool(script) {
	passThrough(runScript(join(PKG_ROOT, "scripts", script)))
}

/** What setup did to the project instructions, in one line. */
function instructionsText(data) {
	if (!data.instructions.length) return "Project instructions: skipped (--no-instructions). Agents use the skill only when a request names it."
	const changed = data.instructionsChanged
	const files = data.instructions.join(", ")
	if (!changed.length) return `Project instructions: ${files} already carry the Sable block.`
	return `Project instructions: ${data.dryRun ? "would add" : "added"} the Sable block to ${changed.join(", ")}, so every UI request goes through the skill. Edit outside its markers; --no-instructions skips it.`
}

function cmdSetup() {
	if (flags.has("auto-update")) {
		if (rest.length || ["agent", "target", "hook", "no-instructions", "update"].some(name => flags.has(name)))
			fail("ERR_BAD_ARGUMENT", "Run sable setup --auto-update separately from --agent.")
		try {
			const data = installAutoUpdate({ project: CWD, root: flags.get("root"), dryRun: flags.has("dry-run") })
			ok("setup.auto-update", data, `${data.status} ${data.file}\n${data.next}`)
		} catch (error) {
			fail("ERR_BAD_ARGUMENT", error.message, ["sable docs upgrading-sable"])
		}
	}
	if (!flags.has("agent") || rest.length) fail("ERR_BAD_ARGUMENT", "Choose sable setup --agent or sable setup --auto-update.", ["sable setup --agent --dry-run"])
	const root = flags.get("root")
	if (root === true) fail("ERR_BAD_ARGUMENT", "--root needs a directory.", ["pnpm --filter <package> exec sable setup --agent --root ../.."])
	const target = flags.get("target") ?? "all"
	const forClaude = target === "all" || target === "claude"
	if (flags.has("hook") && !forClaude)
		fail("ERR_BAD_ARGUMENT", "--hook installs a Claude Code Stop hook; use it with --target claude or all.", ["sable setup --agent --target claude --hook"])
	try {
		const options = { root: root ? resolve(CWD, root) : CWD, project: CWD, packageRoot: PKG_ROOT, target, update: flags.has("update"), dryRun: flags.has("dry-run"), instructions: !flags.has("no-instructions") }
		// Preflight the settings file too, so a refusal there writes nothing anywhere.
		if (flags.has("hook")) installClaudeStopHook({ ...options, dryRun: true })
		const data = installAgentSkill(options)
		/* The Stop hook changes how the user's agent behaves, so setup never adds it
		 * on its own: it prints the exact entry, and writes it only behind --hook —
		 * the same rule setup keeps for local edits. */
		if (forClaude) data.stopHook = flags.has("hook") ? installClaudeStopHook(options) : claudeStopHook(options)
		const hook = data.stopHook
		const hookText = !hook
			? ""
			: hook.installed
				? `\n${data.dryRun ? "Would add" : hook.alreadyPresent ? "Already present:" : "Added"} a Claude Code Stop hook to ${hook.settingsFile}: Claude cannot end a task while \`sable check\` fails.`
				: `\nOptional: block Claude Code from ending a task while \`sable check\` fails. Add this to ${hook.settingsFile} (merge into an existing "hooks" key), or rerun with --hook to add it:\n\n${JSON.stringify(hook.settings, null, 2)}\n\nThe hook runs: ${hook.command}`
		ok("setup.agent", data, `${data.dryRun ? "Would install" : "Installed"} Sable skill entries at ${data.destinations.map((d) => relative(CWD, join(data.root, d)).replaceAll("\\", "/")).join(", ")}.\n${instructionsText(data)}\nNext: ${data.next}${hookText}`)
	} catch (error) {
		fail("ERR_AGENT_SETUP", error.message, ["sable setup --agent --dry-run"])
	}
}

const HANDLERS = {
	target: () => {
		if (rest[0] !== "ios" || rest.length !== 1) fail("ERR_BAD_ARGUMENT", "Use sable target ios [--component Name].")
		const targetPath = join(PKG_ROOT, "targets", "ios.json")
		if (!existsSync(targetPath)) fail("ERR_TARGET_MISSING", "The installed Sable package is missing its iOS target mapping.", ["Reinstall @sableui/react"])
		const target = JSON.parse(readFileSync(targetPath, "utf8"))
		const name = flags.get("component")
		if (name === true) fail("ERR_BAD_ARGUMENT", "--component needs a Sable component name.", ["sable target ios --component Switch"])
		if (name) {
			const match = target.components[name]
			if (!match) fail("ERR_UNKNOWN_COMPONENT", `No iOS mapping for ${name}.`, nearest(String(name), Object.keys(target.components)))
			const contexts = (match.contexts ?? []).map(c => `${c.role}: ${c.strategy} → ${c.importFrom} (${c.components.join(" + ")})`).join("\n")
			ok("target.component", match, `${match.source}: ${match.strategy}\n${contexts || `${match.importFrom ?? "app"} → ${match.components.join(" + ") || match.strategy}`}\n${match.guidance}`)
		}
		ok("target", target, `iOS ${target.platformVersion}${target.status ? ` (${target.status})` : ""}: ${target.designPolicy.principle}\n${target.statusNote ? `${target.statusNote}\n` : ""}${target.designPolicy.rule}\n${(target.designPolicy.layout ?? []).map((l) => `Layout: ${l}\n`).join("")}` + Object.values(target.components).map(c => `${c.source}: ${c.strategy} → ${c.strategy === "contextual" ? "choose by role" : c.components.join(" + ") || "redesign for phone"}`).join("\n"))
	},
	preset: () => cmdDesignTool("design-presets.mjs"),
	patch: () => cmdDesignTool("patches.mjs"),
	gap: () => cmdDesignTool("gaps.mjs"),
	sources: () => cmdDesignTool("sources.mjs"),
	setup: cmdSetup,
	check: cmdCheck,
	provider: cmdProvider,
	icon: cmdIcon,
	manifest: cmdManifest,
	search: cmdSearch,
	component: cmdComponent,
	pattern: cmdPattern,
	block: cmdBlock,
	layout: cmdLayout,
	token: cmdToken,
	utility: cmdUtility,
	docs: cmdDocs,
	doctor: cmdDoctor,
	init: cmdInit,
	migrate: cmdMigrate,
	upgrade: cmdUpgrade,
	grade: cmdGrade,
	brief: cmdBrief,
	learn: cmdLearn,
	atlas: () => cmdDesignTool("design-atlas.mjs"),
	inspect: () => cmdDesignTool("design-inspect.mjs"),
	assets: () => cmdDesignTool("design-assets.mjs"),
	capture: () => cmdDesignTool("design-capture.mjs"),
	prefer: () => cmdDesignTool("design-preferences.mjs"),
	explore: () => cmdDesignTool("design-directions.mjs"),
	lint: cmdLint,
}

if (!command || flags.has("help") || command === "help") {
	if (command && command !== "help" && HANDLERS[command]) {
		const c = COMMANDS.find((x) => x.name === command)
		process.stdout.write(commandHelp(c))
		process.exit(0)
	}
	cmdManifest()
}

// Global flags are validated once, here, so a bad value is an error on every
// command — not only on the ones that happen to read it.
if (flags.has("detail")) detailLevel()

const handler = HANDLERS[command]
if (!handler)
	fail("ERR_UNKNOWN_COMMAND", `No command "${command}".`, [
		...nearest(command, Object.keys(HANDLERS)).map((n) => `Did you mean \`sable ${n}\`?`),
		"sable manifest — the full command list",
	])

await handler()
