// Metric-matched fallback faces for the bundled themes' web fonts.
//
// A theme names a web font first ("Figtree") and the app loads it with
// `display=swap`, so text paints in a system face and then reflows when the
// file arrives. Each theme CSS therefore declares a "<Family> Fallback" face: a
// local system font scaled to the web font's average glyph width and given its
// ascent, descent and line gap, so the swap changes letterforms and not line
// breaks or heights. This script derives those faces. Nothing is guessed.
//
//   Numbers: @capsizecss/metrics (per-family font metrics read from the font
//   files; https://github.com/seek-oss/capsize). Not a dependency. Unpack it
//   anywhere outside the repo and point this script at it:
//
//     cd <scratch> && npm pack @capsizecss/metrics && tar -xzf capsizecss-metrics-*.tgz
//     node scripts/font-fallbacks.mjs <scratch>/package/entireMetricsCollection --write
//
//   Maths (capsize's createFontStack):
//     size-adjust       = (font.xWidthAvg / font.unitsPerEm) / (local.xWidthAvg / local.unitsPerEm)
//     ascent-override   = font.ascent    / (font.unitsPerEm * size-adjust)
//     descent-override  = |font.descent| / (font.unitsPerEm * size-adjust)
//     line-gap-override = font.lineGap   / (font.unitsPerEm * size-adjust)
//
//   Two faces per family where the web font publishes a weight of 600 or more:
//   the system font's regular file for weights 100-500 (matched to the web
//   font's 400) and its bold file for 600-900 (matched to the web font's 600).
//   A system bold is much wider than its regular (Arial: +7.7%) while a web
//   font's 600 is usually only slightly wider (Figtree: +2%), so one face for
//   every weight leaves labels and headings off. A web font with no bold of its
//   own (DM Mono, Instrument Serif) gets one face for all weights.
//
// Modes: no flag prints the blocks; --write rewrites the region between the
// `font-fallbacks:start` / `font-fallbacks:end` markers in each theme CSS;
// --check exits 1 when a theme CSS differs from what the metrics give.
// The data files are read as text and never executed.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const THEMES_DIR = fileURLToPath(new URL("../src/themes/", import.meta.url))
const START = "/* font-fallbacks:start"
const END = "/* font-fallbacks:end */"

/** The system font each role falls back to: present on Windows, macOS and iOS.
 *  `local()` matches a full name or a PostScript name, so both are listed. */
const LOCAL = {
	sans: { key: "arial", regular: ["Arial", "ArialMT"], bold: ["Arial Bold", "Arial-BoldMT"] },
	serif: { key: "georgia", regular: ["Georgia"], bold: ["Georgia Bold", "Georgia-Bold"] },
	mono: { key: "courierNew", regular: ["Courier New", "CourierNewPSMT"], bold: ["Courier New Bold", "CourierNewPS-BoldMT"] },
}

/** `"DM Mono"` → `dMMono`, the folder @capsizecss/metrics files it under. */
const metricsKey = (family) => {
	const joined = family.replace(/\s+/g, "")
	return joined[0].toLowerCase() + joined.slice(1)
}

function readMetrics(root, key, variant) {
	const file = join(root, key, variant === "regular" ? "" : variant, "index.cjs")
	if (!existsSync(file)) return undefined
	// `subsets` repeats xWidthAvg per script; the top-level figure is the latin one.
	const head = readFileSync(file, "utf8").split("subsets")[0]
	const metrics = {}
	for (const name of ["ascent", "descent", "lineGap", "unitsPerEm", "xWidthAvg"]) {
		const found = head.match(new RegExp(`\\b${name}\\s*:\\s*(-?[\\d.]+)`))
		if (!found) throw new Error(`[font-fallbacks] ${file} has no ${name}`)
		metrics[name] = Number(found[1])
	}
	return metrics
}

const percent = (value) => `${(value * 100).toFixed(2)}%`

function face(family, locals, weightRange, font, local) {
	const sizeAdjust = font.xWidthAvg / font.unitsPerEm / (local.xWidthAvg / local.unitsPerEm)
	const override = (units) => percent(Math.abs(units) / (font.unitsPerEm * sizeAdjust))
	return [
		"@font-face {",
		`\tfont-family: "${family} Fallback";`,
		`\tsrc: ${locals.map((name) => `local("${name}")`).join(", ")};`,
		...(weightRange ? [`\tfont-weight: ${weightRange};`] : []),
		`\tsize-adjust: ${percent(sizeAdjust)};`,
		`\tascent-override: ${override(font.ascent)};`,
		`\tdescent-override: ${override(font.descent)};`,
		`\tline-gap-override: ${override(font.lineGap)};`,
		"}",
	].join("\n")
}

/** Every `--font-<role>` stack a theme CSS declares, comments removed. */
export function fontStacks(css) {
	const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
	return [...bare.matchAll(/--font-(sans|mono|display)\s*:\s*([^;]+);/g)].map(([, role, stack]) => ({
		role,
		families: stack.split(",").map((part) => part.trim().replace(/^["']|["']$/g, "")),
	}))
}

export function fallbackBlock(css, metricsRoot) {
	const faces = []
	const seen = new Set()
	for (const { role, families } of fontStacks(css)) {
		const [family] = families
		if (seen.has(family)) continue
		seen.add(family)
		const generic = families.at(-1)
		const local = LOCAL[role === "mono" ? "mono" : generic === "serif" ? "serif" : "sans"]
		const key = metricsKey(family)
		const regular = readMetrics(metricsRoot, key, "regular")
		if (!regular) throw new Error(`[font-fallbacks] no published metrics for "${family}" (${key})`)
		const bold = readMetrics(metricsRoot, key, "600") ?? readMetrics(metricsRoot, key, "700")
		const localRegular = readMetrics(metricsRoot, local.key, "regular")
		const localBold = readMetrics(metricsRoot, local.key, "700")
		if (bold) {
			faces.push(face(family, local.regular, "100 500", regular, localRegular))
			faces.push(face(family, local.bold, "600 900", bold, localBold))
		} else faces.push(face(family, local.regular, undefined, regular, localRegular))
	}
	return [
		`${START} — generated by scripts/font-fallbacks.mjs from @capsizecss/metrics; do not edit by hand.`,
		"   A local system font scaled to each web font's width and vertical metrics,",
		"   so the swap from fallback to web font does not move the layout. Named",
		"   second in the --font-* stacks below; an app that sets its own stack never",
		"   references these faces and is unaffected. */",
		faces.join("\n"),
		END,
	].join("\n")
}

function main() {
	const [metricsRoot, flag] = process.argv.slice(2)
	if (!metricsRoot || !existsSync(join(metricsRoot, "arial"))) {
		console.error("usage: node scripts/font-fallbacks.mjs <unpacked @capsizecss/metrics>/entireMetricsCollection [--write|--check]")
		process.exit(2)
	}
	let stale = 0
	for (const entry of readdirSync(THEMES_DIR, { withFileTypes: true })) {
		const file = join(THEMES_DIR, entry.name, `${entry.name}.css`)
		if (!entry.isDirectory() || !existsSync(file)) continue
		const css = readFileSync(file, "utf8")
		const eol = css.includes("\r\n") ? "\r\n" : "\n"
		const block = fallbackBlock(css, metricsRoot).split("\n").join(eol)
		if (!flag) {
			console.log(`/* ${entry.name} */\n${block}\n`)
			continue
		}
		const from = css.indexOf(START)
		const to = css.indexOf(END)
		if (from === -1 || to === -1) throw new Error(`[font-fallbacks] ${file} has no font-fallbacks markers`)
		const next = css.slice(0, from) + block + css.slice(to + END.length)
		if (next === css) continue
		stale++
		if (flag === "--write") writeFileSync(file, next)
		console.log(`[font-fallbacks] ${entry.name}.css ${flag === "--write" ? "updated" : "is stale"}`)
	}
	if (flag === "--check" && stale) process.exit(1)
	if (flag && !stale) console.log("[font-fallbacks] theme CSS matches the metrics")
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
