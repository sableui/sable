import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { cn } from "../lib/cn"
import { TYPE_OVERLINE_TOKENS, TYPE_REFINEMENT_TOKENS, TYPE_SCALE_TOKENS, TYPE_UI_TOKENS } from "./_contract"
import { tokenDoc } from "./token-docs"

const css = readFileSync(resolve(import.meta.dirname, "../styles.css"), "utf8")
const utilities = [...css.matchAll(/@utility text-([\w-]+)\s*\{([^}]+)\}/g)]
const declared = new Set([...TYPE_SCALE_TOKENS, ...TYPE_REFINEMENT_TOKENS, ...TYPE_OVERLINE_TOKENS, ...TYPE_UI_TOKENS])

describe("typography art direction", () => {
	it("floors the fluid display tier at the tier below it", () => {
		const size = utilities.find((u) => u[1] === "display-4xl")?.[2]
		expect(size).toMatch(/max\(clamp\([^)]*\), var\(--type-display-3xl-size, 6rem\)\)/)
	})

	it("sets tabular figures on a description list's values", () => {
		const list = css.slice(css.indexOf("@utility sable-list-dl {"), css.indexOf("@utility sable-list-dl-2"))
		expect(list).toContain("font-variant-numeric: tabular-nums;")
	})

	it("wraps list items as body text wraps, so none ends on a stranded word", () => {
		for (const name of ["sable-list", "sable-list-numbered"]) {
			const start = css.indexOf(`@utility ${name} {`)
			expect(css.slice(start, css.indexOf("\n}", start)), name).toContain("text-wrap-style: pretty;")
		}
	})

	it("advertises every typography variable consumed by a paired utility", () => {
		const unadvertised = utilities.flatMap((match) => [...match[2].matchAll(/var\(--(type-[\w-]+)/g)]
			.map((token) => token[1]).filter((token) => !declared.has(token as never)))
		expect(unadvertised).toEqual([])
	})

	it("keeps refinement hooks optional, usable, and documented", () => {
		for (const token of TYPE_REFINEMENT_TOKENS) {
			expect(utilities.some((utility) => utility[2].includes(`var(--${token},`)), token).toBe(true)
			expect(tokenDoc(token)?.whenToUse, token).toBeTruthy()
		}
	})

	it("lets a theme retune the whole body, label, caption, num and mono tier without decomposing it", () => {
		const properties = { size: "font-size", weight: "font-weight", leading: "line-height", tracking: "letter-spacing" }
		for (const [, tier, block] of utilities.filter((utility) => /^(body|label|caption|num|mono)(-|$)/.test(utility[1]))) {
			for (const [suffix, property] of Object.entries(properties)) {
				// Leading is the theme's ratio, snapped to the baseline step.
				const expected =
					suffix === "leading"
						? `line-height: round(nearest, calc(var(--type-${tier}-leading,`
						: suffix === "size"
							? `font-size: calc(var(--type-${tier}-size,`
							: `${property}: var(--type-${tier}-${suffix},`
				expect(block, `${tier} ${property}`).toContain(expected)
			}
		}
	})

	it("puts every page-tier leading on the baseline step (half a step for the small reading tiers), keeping the theme's ratio", () => {
		// Their ratio falls between two whole steps, which rounded them down to a 1.2 line.
		const halfStep = ["title-sm", "body-sm", "num-sm", "mono-md"]
		const page = utilities.filter((utility) => !utility[1].startsWith("ui-"))
		for (const [, tier, block] of page) {
			const leading = block.match(/line-height:\s*([^;]+);/)?.[1]
			if (!leading) continue
			expect(leading, tier).toMatch(
				halfStep.includes(tier)
					? /^round\(nearest, calc\(var\(--type-[\w-]+-leading, (?:[\d.]+|var\(--type-body-sm-leading, [\d.]+\))\) \* var\(--leading-scale, 1\) \* 1em\), calc\(var\(--baseline-step, 0\.25rem\) \/ 2\)\)$/
					: /^round\(nearest, calc\(var\(--type-[\w-]+-leading, (?:[\d.]+|var\(--type-body-md-leading, [\d.]+\))\)( \* var\(--leading-scale, 1\))? \* 1em\), var\(--baseline-step, 0\.25rem\)\)$/,
			)
		}
	})

	it("opens the reading tiers with --leading-scale and leaves display, heading and label shapes alone", () => {
		const scaled = (tier: string) => utilities.find((u) => u[1] === tier)?.[2].includes("var(--leading-scale, 1)")
		for (const tier of ["body-lg", "body-md", "body-sm", "body-xs", "title-lg", "title-sm", "caption", "num-md", "num-sm", "mono-md"]) expect(scaled(tier), tier).toBe(true)
		for (const tier of ["display-4xl", "heading-1", "heading-4", "label-md", "overline", "num-2xl", "mono-sm"]) expect(scaled(tier), tier).toBe(false)
	})

	it("derives the baseline from the body text, and the spacing scale from the baseline", () => {
		const block = css.match(/:root,\s*\[data-sable-theme\],\s*\[data-screen\]\s*\{\s*--leading-scale[^}]+\}/)?.[0] ?? ""
		expect(block).toContain("var(--type-body-md-size, 0.9375rem) * var(--type-base, 16) / 16 * var(--screen-scale, 1) * var(--type-body-md-leading, 1.55) * var(--leading-scale) / var(--baseline-split)")
		expect(block).toContain("--spacing: calc(var(--baseline-step) / 2);")
		expect(block).toContain("--baseline: calc(var(--baseline-step) * var(--baseline-split));")
	})

	it("preserves fallback sizes and naming-case while allowing scoped overrides", () => {
		expect(css).toContain("font-size: calc(var(--type-display-4xl-size, max(clamp(4.5rem, 12vw, 12rem), var(--type-display-3xl-size, 6rem))) * var(--type-base, 16) / 16 * var(--screen-scale, 1))")
		expect(css).toContain("font-weight: var(--type-body-md-weight, 400)")
		// Controls and navigation sit one step over body, below titles and headings.
		for (const tier of ["lg", "md", "sm", "xs"]) expect(css).toContain(`font-weight: var(--type-label-${tier}-weight, 500)`)
		expect(css).not.toMatch(/--type-label-\w+-weight, 600/)
		// label-xs is sentence case; the uppercase eyebrow is text-overline.
		expect(css).toContain("text-transform: var(--type-label-xs-transform, none)")
	})
	it("sets the last-line rule on the tier, as a longhand so truncate keeps its wrap mode", () => {
		const block = (tier: string) => utilities.find((u) => u[1] === tier)?.[2] ?? ""
		for (const [, tier, body] of utilities.filter((u) => /^(display|heading)-/.test(u[1]))) expect(body, tier).toContain("text-wrap-style: balance;")
		for (const tier of ["title-lg", "title-sm", "body-lg", "body-md", "body-sm"]) expect(block(tier), tier).toContain("text-wrap-style: pretty;")
		// The shorthand also sets text-wrap-mode, half of `white-space: nowrap`.
		for (const [, tier, body] of utilities) expect(body, tier).not.toMatch(/text-wrap:/)
	})

	it("keeps the Sable theme's display weights and tracking equal to the fallbacks", () => {
		const sable = readFileSync(resolve(import.meta.dirname, "sable/sable.css"), "utf8")
		for (const tier of ["4xl", "3xl", "2xl", "xl", "lg"]) for (const part of ["weight", "tracking"]) {
			const fallback = css.match(new RegExp(`var\\(--type-display-${tier}-${part}, ([^)]+)\\)`))?.[1]
			expect(sable, `${tier} ${part}`).toContain(`--type-display-${tier}-${part}: ${fallback};`)
		}
	})

	describe("the base size rebuilds the page scale", () => {
		const page = utilities.filter((utility) => !utility[1].startsWith("ui-") && /font-size:/.test(utility[2]))
		const SIZE = /font-size: calc\(var\(--type-([\w-]+)-size, ((?:max\()?clamp\(([\d.]+)rem, [^)]*\)(?:, var\(--type-display-3xl-size, [\d.]+rem\)\))?|(?:var\(--type-body-(?:md|sm)-size, )?([\d.]+)rem\)?)\) \* var\(--type-base, 16\) \/ 16 \* var\(--screen-scale, 1\)\);/

		it("scales every page tier by --type-base where the size is used", () => {
			// At the use site, so a theme's declared tier values and a consumer's
			// per-tier overrides scale too, on any element the base is set on.
			const unscaled = page.filter(([, , block]) => !SIZE.test(block)).map(([, tier]) => tier)
			expect(unscaled, "page tiers whose font-size ignores --type-base").toEqual([])
		})

		it("keeps every tier's ratio to the base: a 14 base is 14/16 of each 16-base size", () => {
			// The calc is linear in the base, so evaluating the fallback at two bases
			// is the whole contract: same ratio for every tier, headings and body alike.
			const at = (rem: number, base: number) => rem * 16 * (base / 16)
			const sizes = page.map(([, tier, block]) => {
				const m = block.match(SIZE)
				const rem = Number(m?.[3] ?? m?.[4])
				return { tier, at16: at(rem, 16), at14: at(rem, 14) }
			})
			expect(sizes.length).toBeGreaterThanOrEqual(20)
			for (const { tier, at16, at14 } of sizes) expect(at14 / at16, tier).toBeCloseTo(14 / 16, 10)
			const body = sizes.find((s) => s.tier === "body-md")
			const h1 = sizes.find((s) => s.tier === "heading-1")
			expect(body?.at14).toBeCloseTo(13.125)
			expect(h1!.at14 / body!.at14).toBeCloseTo(h1!.at16 / body!.at16, 10)
		})

		it("carries the rhythm with it: the baseline step reads the scaled body size", () => {
			const block = css.match(/:root,\s*\[data-sable-theme\],\s*\[data-screen\]\s*\{\s*--leading-scale[^}]+\}/)?.[0] ?? ""
			expect(block).toMatch(/var\(--type-body-md-size, 0\.9375rem\) \* var\(--type-base, 16\) \/ 16 \* var\(--screen-scale, 1\)/)
		})

		it("compresses the compact remaps from the scaled page size, so a smaller base still never grows inside a tool", () => {
			const compact = css.slice(css.indexOf("The type half of the density ladder"))
			const mins = [...compact.matchAll(/font-size: min\(([^;]+)\);/g)].map((m) => m[1].replace(/, var\(--type-ui-[\w-]+, \d+px\)$/, ""))
			expect(mins.length).toBeGreaterThan(8)
			// The page side is the page utility's own expression, refinement token
			// included, so a preset that sets a tier small is not grown back up.
			for (const page of mins) expect(page).toMatch(/^calc\(var\(--type-[\w-]+-size, (?:[\d.]+rem|var\(--type-body-(?:md|sm)-size, [\d.]+rem\))\) \* var\(--type-base, 16\) \/ 16 \* var\(--screen-scale, 1\)\)$/)
		})

		it("multiplies the type and the control ladder by --screen-scale, and names the common distances", () => {
			// The same linear calc: a tier at tv scale is 1.5 of itself at any base.
			expect(page.every(([, , block]) => block.includes("* var(--screen-scale, 1)"))).toBe(true)
			for (const [name, scale] of [["kiosk", "1.25"], ["tv", "1.5"], ["presentation", "2"]]) expect(css).toMatch(new RegExp(`\\[data-screen="${name}"\\]\\s*\\{\\s*--screen-scale: ${scale.replace(".", "\\.")};`))
			const ladder = css.match(/:root,\s*\[data-density="comfortable"\],\s*\[data-screen\]:not\(\[data-density="compact"\]\)\s*\{[^}]+\}/)?.[0] ?? ""
			for (const [step, px] of [["xs", 28], ["sm", 32], ["md", 40], ["cta", 44], ["lg", 48]]) expect(ladder).toContain(`--control-${step}: calc(${px}px * var(--screen-scale, 1));`)
			// The rhythm is declared wherever the scale can be set, or spacing would stay the page's.
			expect(css).toMatch(/:root,\s*\[data-sable-theme\],\s*\[data-screen\]\s*\{\s*--leading-scale/)
			expect(tokenDoc("screen-scale")?.whenToUse).toMatch(/data-screen/)
		})

		it("leaves the ui chrome tiers in absolute px", () => {
			for (const [, tier, block] of utilities.filter((u) => u[1].startsWith("ui-"))) expect(block, tier).not.toContain("--type-base")
		})

		it("is a refinement token a preset can set", () => {
			expect(TYPE_REFINEMENT_TOKENS).toContain("type-base")
			expect(tokenDoc("type-base")?.whenToUse).toMatch(/preset/)
		})
	})

	it("compresses code in a compact scope to the chrome sizes, keeping its own weight", () => {
		// A CodeBlock beside xs inputs in a compact dialog stayed at 13px.
		const compact = css.slice(css.indexOf("The type half of the density ladder"))
		const rule = (tier: string) => compact.match(new RegExp(`& \\.text-${tier}:not[^{]*\\{([^}]+)\\}`))?.[1] ?? ""
		expect(rule("mono-md")).toContain("var(--type-ui-md-size, 12px)")
		expect(rule("mono-caption")).toContain("var(--type-ui-sm-size, 11px)")
		for (const tier of ["mono-md", "mono-caption"]) expect(rule(tier), tier).not.toContain("font-weight")
		expect(rule("mono-lg")).toBe("")
	})

	it("sets numbers in the text face with tabular lining figures, registered with cn()", () => {
		const nums = utilities.filter((u) => u[1].startsWith("num-"))
		expect(nums.map((u) => u[1])).toEqual(["num-display", "num-2xl", "num-xl", "num-lg", "num-md", "num-sm"])
		for (const [, tier, block] of nums) {
			expect(block, tier).toContain(tier === "num-display" ? "font-family: var(--font-display, var(--font-sans));" : "font-family: var(--font-sans);")
			expect(block, tier).toContain("font-variant-numeric: tabular-nums lining-nums;")
			// Unregistered, tailwind-merge reads the tier as a colour and drops the real one.
			expect(cn(`text-${tier}`, "text-success"), tier).toBe(`text-${tier} text-success`)
			expect(cn("text-title-lg", `text-${tier}`), tier).toBe(`text-${tier}`)
		}
	})

	it("keeps row amounts at the body text's size and leading, on the page and in a compact scope", () => {
		const block = (tier: string) => utilities.find((u) => u[1] === tier)?.[2] ?? ""
		const compact = css.slice(css.indexOf("The type half of the density ladder"))
		const rule = (tier: string) => compact.match(new RegExp(`& \\.text-${tier}:not[^{]*\\{([^}]+)\\}`))?.[1] ?? ""
		for (const [size, ui] of [["md", "--type-ui-md-size, 12px"], ["sm", "--type-ui-sm-size, 11px"]]) {
			// Prism sets body-md at 16px; an amount pinned at 15 would sit smaller than its row.
			expect(block(`num-${size}`)).toContain(`var(--type-num-${size}-size, var(--type-body-${size}-size,`)
			expect(block(`num-${size}`)).toContain(`var(--type-num-${size}-leading, var(--type-body-${size}-leading,`)
			expect(rule(`num-${size}`)).toContain(ui)
			expect(rule(`num-${size}`)).not.toContain("font-weight")
		}
		expect(rule("num-lg")).toBe("")
	})

	it("gives a compact panel title its own tier above the description", () => {
		const title = utilities.find((u) => u[1] === "ui-title")?.[2] ?? ""
		expect(title).toContain("font-size: var(--type-ui-title-size, 14px)")
		expect(TYPE_UI_TOKENS).toContain("type-ui-title-size")
		const compact = css.slice(css.indexOf("The type half of the density ladder"))
		const titleLg = compact.match(/& \.text-title-lg[^{]*\{([^}]+)\}/)?.[1] ?? ""
		expect(titleLg).toContain("var(--type-ui-title-size, 14px)")
		expect(titleLg).not.toContain("--type-ui-md-size")
	})
})
