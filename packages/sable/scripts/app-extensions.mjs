/**
 * app-extensions — the two places an app may be more expressive than Sable.
 *
 * Sable does not ship anyone's brushed metal. It gives it a place to live, so
 * themes, modes, checks and accessibility keep working. There are two places:
 *
 * 1. APP TOKENS: `--app-<material>-<part>` (`--app-metal-ground`, `-edge`,
 *    `-highlight`, `-shadow`, `-ink`; any value CSS takes, gradients, textures
 *    and masks included). They are declared once per mode on a THEME SCOPE:
 *    `:root`, `.dark`, `.light`, `[data-sable-theme="x"]` or `@theme`, in any
 *    stylesheet. A preset carries them in `appTokens`. One fixed prefix rather
 *    than the preset's id: a component names the token once, and switching
 *    preset swaps the value under it. Any custom property on one line was
 *    already exempt from the literal-colour rule; an app token is exempt from
 *    every colour rule, over as many lines as a gradient takes, but only on a
 *    theme scope. On a component's selector it is a literal with a longer name.
 *
 * 2. ART REGIONS: `data-sable-art="<name>"` on the root of a drawn object, and
 *    CSS whose selector sits at or under `[data-sable-art]` (nested, or in
 *    `@scope`). The attribute rather than a `*.art.css` file: a file name says
 *    nothing about what its selectors reach, while a selector that needs the
 *    attribute cannot paint outside the region. The region is what the source
 *    shows inside the element. A file of parts (an arm, a platter) that is only
 *    ever drawn inside a region says so: `// sable-art-part: deck`. That is a
 *    claim, and lint checks it (artProject): a region of that name exists, and
 *    nothing outside one draws the file's components. Its markup then counts as
 *    the region's, for what rests, for what does not, and for the art's share.
 *
 * Inside a region the surface, fade, shadow, radius and literal-colour rules
 * rest (ART_RELAXED). Everything about behaviour stays, and four rules are
 * added: art-control, art-name, art-motion, art-scope. There is no `<Art>`
 * component: it could only add the two attributes art-name already asks for,
 * and it could not go on an `<svg>`, a `<g>` or a Sable part's render element.
 *
 * An app that uses neither is linted exactly as before.
 *
 * Lexical, like lint-rules, which imports this file. The two import each other;
 * neither calls the other while loading.
 */
import { existsSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { appFiles } from "./app-files.mjs"
import { attrSource, attrSpan, maskMarkupTemplates, openingTags, skipBraces, splitSelectors, stripComments, tagEnd } from "./lint-rules.mjs"

const lineOf = (text, index) => text.slice(0, index).split("\n").length
/** `text` with every range blanked. Length and line breaks are kept. */
export function blank(text, ranges) {
	let out = text
	for (const { start, end } of ranges) out = out.slice(0, start) + out.slice(start, end).replace(/[^\n\r]/g, " ") + out.slice(end)
	return out
}

/* ── Reading CSS: each statement and block, with the preludes around it. ────── */

/**
 * Walk a stylesheet. `onBlock` gets each block when it closes and
 * `onDeclaration` each custom property, both with the open preludes. Quotes and
 * parentheses are tracked, so the `;` in a data URI does not end a value.
 */
function walkCss(css, { onBlock, onDeclaration }) {
	const src = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
	const stack = []
	let start = 0
	let quote = null
	let parens = 0
	const statement = (end) => {
		const raw = src.slice(start, end)
		const m = /^\s*(--[\w-]+)\s*:\s*/.exec(raw)
		if (m) onDeclaration?.({ name: m[1], value: raw.slice(m[0].length).trim(), start: start + raw.indexOf("--"), end, stack: stack.map((b) => b.prelude) })
	}
	for (let i = 0; i < src.length; i++) {
		const c = src[i]
		if (quote) {
			if (c === "\\") i++
			else if (c === quote) quote = null
		} else if (c === '"' || c === "'") quote = c
		else if (c === "(") parens++
		else if (c === ")") parens = Math.max(0, parens - 1)
		else if (parens) continue
		else if (c === ";") {
			statement(i)
			start = i + 1
		} else if (c === "{") {
			const raw = src.slice(start, i)
			stack.push({ prelude: raw.trim(), start: start + raw.length - raw.trimStart().length, body: i + 1 })
			start = i + 1
		} else if (c === "}") {
			statement(i)
			const block = stack.pop()
			if (block) onBlock?.({ ...block, end: i, stack: stack.map((b) => b.prelude) })
			start = i + 1
		}
	}
}

/* ── App tokens. ───────────────────────────────────────────────────────────── */

export const APP_TOKEN = /^--app-[a-z0-9]+(?:-[a-z0-9]+)*$/
/** What a finding says instead of only "no". Appended to the colour rules' reasons. */
export const APP_TOKEN_HINT =
	" A material of your own (a metal, a felt, a lamp) has a place too: declare it as an app token in your theme file, once per mode — `:root { --app-metal-edge: oklch(98% 0 0 / 0.7) }` and `.dark { --app-metal-edge: oklch(98% 0 0 / 0.13) }` — and use it by name, `border-(--app-metal-edge)`. A drawn object goes in an art region instead. Both: `sable docs building-an-expressive-surface`."

const DARK = /\.dark(?![\w-])|\[data-(?:mode|theme|color-scheme)=["']?dark|prefers-color-scheme:\s*dark/
const LIGHT = /\.light(?![\w-])|\[data-(?:mode|theme|color-scheme)=["']?light|prefers-color-scheme:\s*light/

/** Is every selector in this prelude the page or a theme, and nothing inside it? */
function isThemeScope(prelude) {
	if (/^@theme\b/.test(prelude)) return true
	if (!prelude || prelude.startsWith("@")) return false
	return splitSelectors(prelude).every((part) => {
		const bare = part.replace(/:not\([^)]*\)/g, "")
		const rest = bare.replace(/:(?:is|where)\(/g, "(").replace(/\[data-(?:sable-theme|mode|theme|color-scheme)[^\]]*\]|\.(?:dark|light)(?![\w-])|:root|:host|(?<![\w.#-])html(?![\w-])/g, "")
		return rest !== bare && /^[\s&(),]*$/.test(rest)
	})
}

/**
 * Every app token one stylesheet declares on a theme scope:
 * { name, value, mode: "base" | "light" | "dark", selector, start, end, line }.
 */
export function appTokenDeclarations(css) {
	if (!css.includes("--app-")) return []
	const out = []
	walkCss(css, {
		onDeclaration({ name, value, start, end, stack }) {
			if (!APP_TOKEN.test(name)) return
			const scopes = stack.filter((prelude) => !prelude.startsWith("@") || /^@theme\b/.test(prelude))
			if (!scopes.length || !scopes.every((prelude) => isThemeScope(prelude) || prelude.startsWith("&") && isThemeScope(prelude.slice(1)))) return
			const where = stack.join(" ").replace(/:not\([^)]*\)/g, "")
			out.push({ name, value, mode: DARK.test(where) ? "dark" : LIGHT.test(where) ? "light" : "base", selector: scopes.at(-1), start, end, line: lineOf(css, start) })
		},
	})
	return out
}

/** The names, for lintText's `appTokens` fact. */
export const appTokenFacts = (texts) => ({ appTokens: new Set(texts.flatMap((text) => appTokenDeclarations(text).map((d) => d.name))) })

/** A colour written out, as opposed to one that follows a theme token. */
const LITERAL_COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/

/**
 * The app's materials, from its stylesheets ({ rel, text }): the parts grouped
 * under each material, and the tokens whose colour is written for one mode only.
 */
export function materialReport(sheets) {
	const tokens = new Map()
	for (const { rel, text } of sheets)
		for (const d of appTokenDeclarations(text)) {
			const token = tokens.get(d.name) ?? { name: d.name, declared: [] }
			token.declared.push({ file: rel, line: d.line, selector: d.selector, mode: d.mode, value: d.value })
			tokens.set(d.name, token)
		}
	const materials = new Map()
	const oneMode = []
	for (const token of tokens.values()) {
		const [, material, ...part] = token.name.slice(2).split("-")
		materials.set(material, [...(materials.get(material) ?? []), part.join("-") || material])
		const has = (mode) => token.declared.some((d) => d.mode === mode)
		if (!has("dark") && token.declared.some((d) => LITERAL_COLOUR.test(d.value))) oneMode.push({ name: token.name, missing: "dark" })
		else if (has("dark") && !has("base") && !has("light")) oneMode.push({ name: token.name, missing: "light" })
	}
	return { informationalOnly: true, total: tokens.size, materials: [...materials].map(([name, parts]) => ({ name, parts })), tokens: [...tokens.values()], oneMode }
}

/** How a class reads an app token, from the last word of its name and what its value is. */
export function appTokenUse(name, value = "") {
	if (/-shadow$/.test(name)) return `shadow-(${name})`
	if (/-(?:ink|text)$/.test(name)) return `text-(${name})`
	if (/-mask$/.test(name)) return `mask-(${name})`
	if (/gradient\(|url\(/.test(value)) return `bg-(image:${name})`
	return /-(?:edge|border)$/.test(name) ? `border-(${name})` : `bg-(${name})`
}

/* ── Art regions: CSS. ─────────────────────────────────────────────────────── */

const ART = /\[data-sable-art[^\]]*\]/

/** Does this one selector match only at or under an art region's root? */
function staysInArt(selector) {
	const own = selector
		.replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, "")
		.replace(/:(?:is|where)\(((?:[^()]|\([^()]*\))*)\)/g, (_, list) => (splitSelectors(list).every((s) => ART.test(s)) ? "[data-sable-art]" : ""))
	// `[data-sable-art] + p` is the region's neighbour, not part of it.
	return [...own.matchAll(new RegExp(ART, "g"))].some((m) => !/^[^\s>+~]*\s*[+~]/.test(own.slice(m.index + m[0].length)))
}
function isArtPrelude(prelude) {
	const scope = /^@scope\s*\(([\s\S]*?)\)\s*(?:to\b|$)/.exec(prelude)
	if (!scope && prelude.startsWith("@")) return false
	return splitSelectors(scope ? scope[1] : prelude).every(staysInArt)
}

/** The blocks of a stylesheet that can only paint inside an art region: { name, start, body, end }. */
export function cssArt(css) {
	if (!css.includes("data-sable-art")) return []
	const out = []
	walkCss(css, {
		onBlock({ prelude, start, body, end, stack }) {
			// The outermost block is counted once; what is nested in it comes along.
			if (!isArtPrelude(prelude) || stack.some(isArtPrelude)) return
			out.push({ name: /data-sable-art\s*=\s*["']?([\w-]+)/.exec(prelude)?.[1] ?? null, start, body, end })
		},
	})
	return out
}

/* ── Art regions: markup. ──────────────────────────────────────────────────── */

const VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/

/** The offset after the element opened by `open` closes. */
function elementEnd(src, open) {
	if (/\/\s*$/.test(open.attrs) || VOID.test(open.tag)) return open.end + 1
	let depth = 0
	let i = open.end + 1
	while (i < src.length) {
		const c = src[i]
		if (c === "{") i = skipBraces(src, i) + 1
		else if (c === "<" && src[i + 1] === "/") {
			const close = src.indexOf(">", i)
			i = close === -1 ? src.length : close + 1
			if (depth-- === 0) return i
		} else if (c === "<" && /[A-Za-z>]/.test(src[i + 1] ?? "")) {
			const name = /^<([A-Za-z][\w.]*)?/.exec(src.slice(i, i + 80))[1] ?? ""
			const close = tagEnd(src, i)
			if (src[close - 1] !== "/" && !VOID.test(name)) depth++
			i = close + 1
		} else i++
	}
	return src.length
}

/** An attribute set on the tag itself, outside its other props' expressions. */
function attr(attrs, name) {
	const source = attrSource(attrs, name)
	if (source) return source.replace(/^\s*(["'`])([\s\S]*)\1\s*$/, "$2")
	return new RegExp(`(?:^|\\s)${name}(?=[\\s/]|$)`).test(outerAttrs(attrs)) ? "true" : null
}
/** The attribute list with every string and `{…}` value emptied, so only names are left. */
function outerAttrs(attrs) {
	let out = ""
	for (let i = 0; i < attrs.length; i++) {
		const c = attrs[i]
		if (c === '"' || c === "'" || c === "`") {
			const end = attrs.indexOf(c, i + 1)
			out += '""'
			i = end === -1 ? attrs.length : end
		} else if (c === "{") {
			const end = skipBraces(attrs, i)
			out += /^\{\s*\.\.\./.test(attrs.slice(i, end)) ? "{...}" : "{}"
			i = end
		} else out += c
	}
	return out
}

/** A file's claim that everything it draws is part of a region marked elsewhere. */
const ART_PART = /^[ \t]*(?:\/\/|\/\*+)[ \t]*sable-art-part:[ \t]*([\w-]+)/m
/** Does this text take part in an art region at all? Cheap, for skipping the rest. */
export const mentionsArt = (text) => text.includes("data-sable-art") || text.includes("sable-art-part")

/** A source's outermost elements, one per piece of markup it returns. */
function outermost(src) {
	const out = []
	let past = -1
	for (const open of openingTags(src, /./)) {
		// `useRef<HTMLElement>(…)` is a type argument, not an element.
		if (open.index < past || /[\w$)\]]/.test(src[open.index - 1] ?? "")) continue
		past = elementEnd(src, open)
		out.push({ open, start: open.index, end: past })
	}
	return out
}

/**
 * Every element marked as art in one source file: { name, tag, attrs, start, end, src }.
 * Offsets are the file's own. In a file that is part of a region in `names`
 * (artProject), its outermost elements as well, with `part: true`.
 */
export function markupArt(text, names) {
	if (!mentionsArt(text)) return []
	const src = maskMarkupTemplates(stripComments(text))
	const out = []
	const part = ART_PART.exec(text)?.[1]
	if (part && names?.has(part)) for (const { open, start, end } of outermost(src)) out.push({ name: part, tag: open.tag, attrs: open.attrs, start, end, src, part: true })
	for (const open of openingTags(src, /./)) {
		const value = attr(open.attrs, "data-sable-art")
		if (value === null || out.some((region) => region.part && region.start === open.index)) continue
		out.push({ name: /^[\w-]+$/.test(value) && value !== "true" ? value : null, tag: open.tag, attrs: open.attrs, start: open.index, end: elementEnd(src, open), src })
	}
	return out
}

/**
 * What the project's files say about its art that one file cannot:
 * `names`, each region's name and whether it is hidden from assistive tech, and
 * `problems`, by file: a part whose region does not exist or that is drawn elsewhere.
 */
export function artProject(sources) {
	const names = new Map()
	const problems = new Map()
	const markup = sources.filter((s) => !/\.(?:css|scss)$/.test(s.rel))
	for (const { text } of markup)
		for (const { name, attrs } of markupArt(text))
			if (name) names.set(name, names.get(name) || /^\s*(?:true)?\s*$/.test(attr(attrs, "aria-hidden") ?? "false") || /^(?:img|presentation|none)$/.test(attr(attrs, "role") ?? ""))
	for (const { rel, text } of markup) {
		const claim = ART_PART.exec(text)
		if (!claim) continue
		const name = claim[1]
		const index = claim.index
		if (!names.has(name)) {
			problems.set(rel, { index, match: `sable-art-part: ${name}, and nothing in the project is marked data-sable-art="${name}"` })
			continue
		}
		const file = rel.split("/").at(-1).replace(/\.\w+$/, "")
		const from = ((file === "index" && rel.split("/").at(-2)) || file).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
		const imports = new RegExp(`import\\s+([^;"']+?)\\s+from\\s*["'](?:[^"']*/)?${from}(?:\\.\\w+)?["']`, "g")
		for (const other of markup) {
			if (other.rel === rel || problems.has(rel) || ART_PART.exec(other.text)?.[1] === name) continue
			const locals = new Set([...other.text.matchAll(imports)].flatMap((m) => m[1].replace(/\b[\w$]+\s+as\s+/g, "").match(/\b[A-Z][\w$]*/g) ?? []))
			if (!locals.size) continue
			const regions = markupArt(other.text).filter((region) => region.name === name)
			const stray = [...openingTags(maskMarkupTemplates(stripComments(other.text)), /^[A-Z]/)].find((t) => locals.has(t.tag) && !regions.some((region) => t.index >= region.start && t.index < region.end))
			if (stray) problems.set(rel, { index, match: `sable-art-part: ${name}, and <${stray.tag}> is drawn outside art "${name}" at ${other.rel}:${lineOf(other.text, stray.index)}` })
		}
	}
	// A claim that does not hold rests nothing, and its file is judged as interface.
	return { names, problems }
}

/** The values of ColorScope's own `seed` and `accent`, as ranges of the file. */
export function scopeSeeds(text) {
	if (!text.includes("ColorScope")) return []
	const names = sableNames(text)
	return [...openingTags(maskMarkupTemplates(stripComments(text)), /^[A-Z]/)].flatMap((open) => {
		if (names.get(open.tag) !== "ColorScope") return []
		const from = open.index + 1 + open.tag.length
		return ["seed", "accent"].flatMap((name) => {
			const at = attrSpan(open.attrs, name)
			return at ? [{ start: from + at.start, end: from + at.end }] : []
		})
	})
}

/** Local names imported from Sable. */
function sableNames(text) {
	const out = new Map()
	for (const m of text.matchAll(/import\s+(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*["']@sableui\/react(?:\/[^"']*)?["']/g))
		for (const raw of m[1].split(",")) {
			const [name, local] = raw.trim().replace(/^type\s+/, "").split(/\s+as\s+/)
			if (name) out.set((local ?? name).trim(), name.trim())
		}
	return out
}

/** Rules that judge interface surfaces, and rest inside an art region. */
export const ART_RELAXED = new Set([
	"inline-color", "palette-ref", "raw-black-white", "hand-derived-surface", "hand-written-fade", "floating-surface", "surface-hover",
	"lookalike-card", "lookalike-media-frame", "lookalike-avatar", "lookalike-grid",
])

/** Sable controls, by the start of their name. Finding one makes the region interactive. */
const SABLE_CONTROL = /^(?:Slider|MediaScrubber|Knob|Button|CopyButton|SplitButton|Toggle|Switch|Checkbox|Radio|Select|Combobox|Input|SearchInput|Textarea|NumberField|MenuTrigger|Tabs)/
/** Sable hooks whose returned props make an element the control. */
const SABLE_CONTROL_HOOK = /^use(?:Range|Slider|MediaScrubber|Knob)/
const NATIVE_CONTROL = /^(?:button|select|textarea|summary)$/
const HANDLERS = ["onClick", "onDoubleClick", "onPointerDown", "onPointerUp", "onPointerMove", "onMouseDown", "onMouseUp", "onTouchStart", "onTouchMove", "onTouchEnd", "onWheel", "onKeyDown", "onKeyUp"]
const CONTROL_ROLE = /^(?:button|link|slider|switch|checkbox|radio|tab|menuitem|option|spinbutton|textbox|combobox|scrollbar)$/

/** What makes this intrinsic tag a control, or null. Hover handlers do not: they answer a pointer that is already there. */
function controlBy(tag, attrs) {
	if (NATIVE_CONTROL.test(tag)) return `<${tag}>`
	if (tag === "input" && attr(attrs, "type") !== "hidden") return "<input>"
	if (tag === "a" && attr(attrs, "href") !== null) return "<a href>"
	const handler = HANDLERS.find((name) => attrSource(attrs, name))
	if (handler) return `<${tag} ${handler}>`
	const role = attr(attrs, "role")
	if (role && CONTROL_ROLE.test(role)) return `<${tag} role="${role}">`
	const tab = attr(attrs, "tabIndex")
	return tab !== null && !/^-/.test(tab.trim()) ? `<${tag} tabIndex>` : null
}

/** Offsets inside a Sable component's `render` props, where its behaviour lands on the app's element. */
function sableSlots(src, names) {
	const out = []
	for (const open of openingTags(src, /^[A-Z]/)) {
		if (!names.has(open.tag.split(".")[0])) continue
		const from = open.index + 1 + open.tag.length
		for (const m of open.attrs.matchAll(/(?:^|\s)render\w*\s*=\s*\{/g)) {
			const at = from + m.index + m[0].length - 1
			out.push([at, skipBraces(src, at)])
		}
	}
	return out
}

/** Does the tag spread props that came from one of Sable's control hooks? */
function spreadsHook(attrs, src, names) {
	const hooks = [...names].filter(([, name]) => SABLE_CONTROL_HOOK.test(name)).map(([local]) => local)
	if (!hooks.length) return false
	const bound = new Set()
	for (const m of src.matchAll(new RegExp(`(?:const|let)\\s+(\\{[^}]*\\}|\\w+)\\s*=\\s*(?:${hooks.join("|")})\\s*(?:<[^>]*>)?\\(`, "g"))) for (const id of m[1].matchAll(/\w+/g)) bound.add(id[0])
	return [...attrs.matchAll(/\{\s*\.\.\.\s*(\w+)/g)].some((m) => bound.has(m[1]))
}

/** Page structure. Around any of these the region is a screen, not a drawing. */
const STRUCTURE = /^(?:main|nav|form|table|AppShell|AppHeader|TopBar|Workspace\w*|Sidebar\w*|SideNav|PageHeader|DataTable|Dialog|Sheet|Field|Form|Router|Routes|Outlet)$/

/** The findings of the art rules in one source file, by rule id. */
export function artFindings(text, artNames) {
	const out = { control: [], name: [], scope: [], motion: [] }
	const regions = markupArt(text, artNames)
	if (!regions.length) return out
	const { src } = regions[0]
	const names = sableNames(text)
	const slots = sableSlots(src, names)
	const seen = new Set()
	const tags = [...openingTags(src, /./)].filter((t) => !/[\w$)\]]/.test(src[t.index - 1] ?? ""))
	for (const region of regions) {
		const label = `art "${region.name ?? "(unnamed)"}"`
		const inside = tags.filter((t) => t.index >= region.start && t.index < region.end)
		const nested = regions.some((other) => other !== region && other.start <= region.start && other.end >= region.end)
		let interactive = false
		for (const t of inside) {
			const isSable = names.has(t.tag.split(".")[0])
			if (/^[A-Z]/.test(t.tag)) {
				const name = names.get(t.tag)
				/* A drag handed to the app's own drawing is still a control drawn by hand.
				 * onClick is not asked about: the app's wrapper round Button takes one. */
				const drag = isSable ? null : ["onPointerDown", "onMouseDown", "onTouchStart"].find((h) => attrSource(t.attrs, h))
				if (drag) {
					interactive = true
					if (!seen.has(t.index)) out.control.push({ index: t.index, match: `<${t.tag} ${drag}> in ${label} → give it useRange's controlProps, or the props of MediaScrubber's or Knob's render` })
					seen.add(t.index)
					continue
				}
				if (!isSable || !name || !SABLE_CONTROL.test(name)) continue
				interactive = true
				const named = ["aria-label", "aria-labelledby", "label"].some((a) => attr(t.attrs, a) !== null) || outerAttrs(t.attrs).includes("{...}")
				if (/^(?:Slider|Knob)$/.test(name) && !named && !seen.has(t.index)) out.name.push({ index: t.index, match: `<${t.tag}> in ${label} has no name → aria-label="Volume"` })
				seen.add(t.index)
				continue
			}
			const what = controlBy(t.tag, t.attrs)
			if (!what) {
				if (/^animate(?:Transform|Motion)?$/.test(t.tag) && !seen.has(t.index)) {
					seen.add(t.index)
					out.motion.push({ index: t.index, match: `<${t.tag}> in ${label}: SVG's own animation ignores reduced motion → CSS animation timed with var(--motion-scale)` })
				}
				continue
			}
			interactive = true
			if (seen.has(t.index)) continue
			seen.add(t.index)
			if (slots.some(([a, b]) => t.index > a && t.index < b) || spreadsHook(t.attrs, src, names)) continue
			out.control.push({ index: t.index, match: `${what} in ${label} → draw it in the render prop of MediaScrubber, Knob or Button, or spread useRange's controlProps` })
		}
		for (const m of src.slice(region.start, region.end).matchAll(/\b(?:animation|transition)(?:Duration)?\s*:\s*(["'`])((?:(?!\1).)*)\1/g))
			if (fixedTime(m[2])) out.motion.push({ index: region.start + m.index, match: `${m[0].slice(0, 60)} in ${label}` })

		const structure = inside.find((t) => STRUCTURE.test(t.tag))
		if (structure) out.scope.push({ index: region.start, match: `${label} holds <${structure.tag}>: that is interface, not artwork → mark only the drawn object` })

		const at = { index: region.start }
		// A part's name is on the region, in the other file; so is what may hide it.
		if (region.part) {
			if (interactive && artNames.get(region.name)) out.name.push({ ...at, match: `${label} is hidden from a screen reader or has role="img" where it is marked, and this part of it holds a control → role="group" with an aria-label there` })
			continue
		}
		if (!region.name) out.name.push({ ...at, match: `<${region.tag} data-sable-art> → name it: data-sable-art="deck"` })
		const spread = outerAttrs(region.attrs).includes("{...}")
		const hidden = /^\s*(?:true)?\s*$/.test(attr(region.attrs, "aria-hidden") ?? "false")
		const role = attr(region.attrs, "role")
		const named = ["aria-label", "aria-labelledby", ...(/^[A-Z]/.test(region.tag) ? ["label"] : []), ...(region.tag === "img" ? ["alt"] : [])].some((a) => attr(region.attrs, a) !== null)
		if (interactive && hidden) out.name.push({ ...at, match: `${label} is aria-hidden and holds a control → role="group" with an aria-label` })
		else if (interactive && /^(?:img|presentation|none)$/.test(role ?? "")) out.name.push({ ...at, match: `${label} has role="${role}", which hides the control inside it → role="group" with an aria-label` })
		else if (!hidden && !named && !spread && !nested) out.name.push({ ...at, match: `${label} says nothing to a screen reader → ${interactive ? 'role="group"' : 'role="img"'} with an aria-label, or aria-hidden="true" if it is decoration` })
		else if (named && role === null && !spread && !hidden && !/^(?:[A-Z].*|figure|section|img)$/.test(region.tag)) out.name.push({ ...at, match: `${label}: an aria-label on <${region.tag}> needs a role → role="${interactive ? "group" : "img"}"` })
	}
	return out
}

/** A comma-separated animation or transition value with a time that no motion token scales. */
function fixedTime(value) {
	return splitSelectors(value).some((part) => /(?<![\w.-])(?!0+(?:\.0+)?m?s\b)(?:\d+\.?\d*|\.\d+)m?s\b/.test(part) && !/var\(\s*--motion-/.test(part))
}

/** The motion findings of the art rules in one stylesheet. */
export function cssArtMotion(css) {
	const out = []
	const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
	const calm = []
	const blocks = cssArt(css)
	if (!blocks.length) return out
	walkCss(css, {
		onBlock({ prelude, body, end }) {
			if (/^@media[^{]*prefers-reduced-motion:\s*no-preference/.test(prelude)) calm.push([body, end])
		},
	})
	for (const block of blocks)
		for (const m of clean.slice(block.body, block.end).matchAll(/(?<![\w-])(animation|transition)(-duration)?\s*:\s*([^;{}]+)/g)) {
			const index = block.body + m.index
			if (fixedTime(m[3]) && !calm.some(([a, b]) => index > a && index < b)) out.push({ index, match: `${m[0].trim().slice(0, 60)}` })
		}
	return out
}

/* ── How much of the app is art. ───────────────────────────────────────────── */

/** Past this share of the UI's markup, the regions are the interface. */
export const ART_SHARE = 0.6
/** Too little markup to take a share of: one demo file is not an app. */
const ART_MIN_LINES = 10

/** The whole project's sources, for a share that does not depend on which path was linted. */
export function projectSources(targets, cwd, match) {
	const roots = new Set()
	for (const target of targets) {
		let at = statSync(target).isFile() ? dirname(target) : target
		while (!existsSync(join(at, "package.json")) && dirname(at) !== at) at = dirname(at)
		if (existsSync(join(at, "package.json"))) roots.add(at)
	}
	return [...roots].flatMap((root) => appFiles(root, (name) => match.test(name) && !/\.(?:test|spec)\./.test(name)).map((file) => ({ rel: relative(cwd, file).replaceAll("\\", "/"), text: readFileSync(file, "utf8") })))
}

/**
 * The app's art, measured: { regions, names, lines, share, overreach }.
 *
 * `lines` counts what the regions own, without blank lines: markup inside them
 * and the CSS that can only paint there. `share` follows components, so
 * `<div data-sable-art="x"><App /></div>`, or a wrapper that takes children, is
 * charged with the interface it wraps and not with its own one line. `all` is
 * the project the share is taken of.
 */
export function artReport(sources, all = sources) {
	const byRel = new Map([...all, ...sources].map((s) => [s.rel, s]))
	const project = artProject([...byRel.values()])
	const artIn = ({ rel, text }) => markupArt(text, project.problems.has(rel) ? null : project.names)
	const names = new Map()
	const entry = (name) => names.get(name) ?? names.set(name, { name, regions: 0, markup: 0, css: 0, files: new Set() }).get(name)
	const drawn = (text, start, end) => text.slice(start, end).split("\n").filter((line) => line.trim()).length
	const regions = []
	for (const { rel, text } of sources) {
		if (/\.(?:css|scss)$/.test(rel)) {
			for (const block of cssArt(text)) {
				const own = entry(block.name ?? "any region")
				own.css += drawn(text, block.start, block.end + 1)
				own.files.add(rel)
			}
			continue
		}
		const found = artIn({ rel, text })
		for (const region of found) {
			// A region inside another is already in the outer one's lines.
			const nested = found.some((other) => other !== region && other.start <= region.start && other.end >= region.end)
			const own = entry(region.name ?? "(unnamed)")
			if (!region.part) own.regions++
			own.files.add(rel)
			if (!nested) own.markup += drawn(text, region.start, region.end)
			regions.push({ file: rel, line: lineOf(text, region.start), index: region.start, name: region.name ?? "(unnamed)", nested, ...(region.part ? { part: true } : {}) })
		}
	}
	const list = [...names.values()].map((n) => ({ ...n, files: [...n.files] }))
	const lines = { markup: list.reduce((n, a) => n + a.markup, 0), css: list.reduce((n, a) => n + a.css, 0) }
	const report = { informationalOnly: true, total: regions.filter((r) => !r.part).length, regions, names: list, lines: { ...lines, total: lines.markup + lines.css }, share: 0, overreach: null }
	if (!regions.length) return report

	/* The share. Every file's outermost elements, by the component that returns them. */
	const files = [...byRel.values()].filter((s) => /\.(?:tsx|jsx)$/.test(s.rel)).map((s) => {
		const src = maskMarkupTemplates(stripComments(s.text))
		const elements = outermost(src).map(({ start, end }) => [start, end])
		const starts = [...src.matchAll(/(?:^|\n)[ \t]*(?:export\s+(?:default\s+)?)?(?:async\s+)?(?:function|const)\s+([A-Z]\w*)/g)].map((m) => ({ name: m[1], at: m.index }))
		return { ...s, src, elements, components: starts.map((d, i) => ({ name: d.name, start: d.at, end: starts[i + 1]?.at ?? src.length })) }
	})
	const lineKeys = (file, start, end) => {
		const first = lineOf(file.src, start)
		return file.src.slice(start, end).split("\n").flatMap((line, i) => (line.trim() ? [`${file.rel}:${first + i}`] : []))
	}
	const whole = new Set(files.flatMap((f) => f.elements.flatMap(([a, b]) => lineKeys(f, a, b))))
	const defined = new Map()
	for (const f of files) for (const c of f.components) defined.set(c.name, [...(defined.get(c.name) ?? []), { file: f, ...c }])
	const reach = (file, start, end) => {
		const lines = new Set()
		const seen = new Set()
		const visit = (f, a, b) => {
			for (const key of lineKeys(f, a, b)) lines.add(key)
			for (const m of f.src.slice(a, b).matchAll(/<([A-Z]\w*)/g)) {
				if (seen.has(m[1])) continue
				seen.add(m[1])
				const local = (defined.get(m[1]) ?? []).filter((c) => c.file === f)
				for (const c of local.length ? local : (defined.get(m[1]) ?? [])) for (const [x, y] of c.file.elements) if (x >= c.start && x < c.end) visit(c.file, x, y)
			}
		}
		visit(file, start, end)
		// A region around `children` holds whatever its callers put there.
		if (/\bchildren\b/.test(file.src.slice(start, end))) {
			const owner = file.components.find((c) => start >= c.start && start < c.end)?.name
			if (owner) for (const f of files) for (const open of openingTags(f.src, new RegExp(`^${owner}$`))) visit(f, open.end + 1, elementEnd(f.src, open))
		}
		return lines
	}
	const reached = regions.filter((r) => !r.nested).flatMap((region) => {
		const file = files.find((f) => f.rel === region.file)
		const art = file && artIn(file).find((r) => r.start === region.index)
		return art ? [{ region, lines: reach(file, art.start, art.end) }] : []
	})
	const art = new Set(reached.flatMap((r) => [...r.lines]))
	if (!whole.size) return report
	report.share = +(art.size / Math.max(whole.size, art.size)).toFixed(2)
	if (whole.size >= ART_MIN_LINES && report.share > ART_SHARE) {
		const { region } = reached.sort((a, b) => b.lines.size - a.lines.size)[0]
		report.overreach = { file: region.file, line: region.line, index: region.index, name: region.name, share: report.share, message: `${report.total === 1 ? "art region wraps" : `${report.total} art regions wrap`} ${Math.round(report.share * 100)}% of the UI: this is not artwork` }
	}
	return report
}

/** The source with its art taken out, for reports about interface. */
export const withoutArt = (text, names) => blank(text, markupArt(text, names))
export const cssWithoutArt = (css) => blank(css, cssArt(css))

/* ── One line each, for sable check and sable grade. ───────────────────────── */

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`
export const artSummary = (art) =>
	`${plural(art.total, "region")}, ${plural(art.lines.total, "line")}: ${art.names.filter((a) => a.regions).map((a) => a.name).join(", ")}. ${Math.round(art.share * 100)}% of the UI's markup${art.relaxed ? `; ${plural(art.relaxed, "surface or colour finding")} set aside` : ""}`
export const materialSummary = (report) =>
	`${plural(report.total, "app token")}: ${report.materials.map((m) => `${m.name} (${m.parts.join(", ")})`).join("; ")}${report.oneMode.length ? `. Set for one mode only: ${report.oneMode.map((t) => `${t.name} (no ${t.missing} value)`).join(", ")}` : ""}`
