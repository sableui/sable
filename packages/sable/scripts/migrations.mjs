/**
 * What each release broke, as steps `sable migrate` can carry out.
 *
 * A changelog tells an app what changed; it does not change the app. Each
 * entry here pairs a version with steps that either rewrite the old form or
 * point at the line a person has to decide on. The steps are also what the
 * release gate (check-breaking.mjs) counts: a removal that no step covers
 * fails, so a break cannot ship as prose alone.
 *
 * Steps, and what each does to an app:
 *   rename-export     { from, to }                      rewritten
 *   move-export       { names, to }                     rewritten: imported from another path
 *   rename-prop       { components, from, to }          rewritten
 *   rename-value      { props, map, components? }       rewritten when the old value is a result of the expression
 *   rename-token      { map }                           rewritten: variables and the utilities made from them
 *   rename-theme      { from, to }                      rewritten
 *   remove-export     { names, instead }                listed
 *   remove-prop       { components, prop, instead }     listed
 *   remove-value      { props, values, instead, components? }  listed
 *   remove-token      { names, instead }                listed
 *   remove-theme      { id, instead }                   listed
 *   change-default    { component, prop, instead }      listed where the prop is not set; needs --from
 *   change-signature  { components, prop, instead }     listed; needs --from
 *   compatible        { covers, reason }                nothing: a reviewed difference no app has to act on
 *
 * The last three groups read the same before and after the break, or cannot be
 * told apart from it, which is why they need the version the app came from.
 *
 * Lexical on purpose, like sable-lint: the package has no parser to ship. It
 * follows names imported from @sableui/react and leaves alone what it cannot
 * be sure of, such as a value that arrives through a variable or a wrapper.
 * The app's type check catches those.
 */
import { readFileSync, statSync, writeFileSync } from "node:fs"
import { relative } from "node:path"
import { appFiles } from "./app-files.mjs"
import { COLOR_PREFIX, openingTags } from "./lint-rules.mjs"
import { compareVersions } from "./update-check.mjs"

/** Newest last. `version` is the release that carries the break. */
export const MIGRATIONS = [
	{
		version: "0.2.0",
		summary: "Description is removed.",
		steps: [{ op: "remove-export", names: ["Description", "DescriptionItem", "DescriptionTerm", "DescriptionDetail", "descriptionVariants", "descriptionMeta"], instead: 'Write <dl className="sable-list-dl"> with <dt> and <dd> children; sable-list-dl-2 puts two pairs on a row.' }],
	},
	{
		version: "0.3.0",
		summary: "DotsMenu is now OverflowMenu.",
		steps: [
			{ op: "rename-export", from: "DotsMenu", to: "OverflowMenu" },
			{ op: "rename-export", from: "dotsMenuMeta", to: "overflowMenuMeta" },
		],
	},
	{
		version: "0.4.0",
		summary: "The default theme is called sable, not base.",
		steps: [
			{ op: "rename-theme", from: "base", to: "sable" },
			{ op: "rename-export", from: "baseTheme", to: "sableTheme" },
		],
	},
	{
		version: "0.7.0",
		summary: "The Reicon icon set moved to its own import, and Grid minItemWidth keeps empty columns.",
		steps: [
			{ op: "move-export", names: ["reiconIconSet", "reiconIconNames", "fallbackIconSet"], to: "@sableui/react/icons/reicon" },
			{ op: "change-default", component: "Grid", prop: "track", when: "minItemWidth", instead: 'Add track="fit" if this is a fixed set of cards that should stretch to share the row.' },
		],
	},
	{
		version: "0.10.0",
		summary: "The edition, collectible and standard tones are 1, 2 and 3.",
		steps: [
			{ op: "rename-value", props: ["tone", "negativeTone", "tones"], map: { edition: "1", collectible: "2", standard: "3" } },
			{ op: "rename-token", map: { "tone-edition": "tone-1", "tone-collectible": "tone-2", "tone-standard": "tone-3" } },
		],
	},
	{
		version: "0.22.0",
		summary: "The Atelier theme is removed.",
		steps: [
			{ op: "remove-theme", id: "atelier", instead: "Drop the import and the theme id, or move to sable." },
			{ op: "remove-export", names: ["atelierTheme"], instead: "Drop it, or use sableTheme." },
		],
	},
	{
		version: "0.25.0",
		summary: "Block callbacks follow one naming rule, and several defaults changed.",
		steps: [
			{ op: "remove-prop", components: ["FeedbackFormBlock"], prop: "onDone", instead: "Use onSkip() and onSend({ score, notes })." },
			{ op: "remove-prop", components: ["EventCardBlock"], prop: "onRespond", instead: "Use onJoin() and onDecline()." },
			{ op: "remove-prop", components: ["MessageReactionsBlock"], prop: "onReact", instead: "Use onReactionChange(messageId, { emoji, reacted })." },
			{ op: "rename-prop", components: ["NotificationSettingsBlock"], from: "onChange", to: "onSettingChange" },
			{ op: "change-signature", components: ["PricingTableBlock"], prop: "onChoose", instead: "It takes one object now: onChoose({ tier, period })." },
			{ op: "change-signature", components: ["ProfileFormBlock"], prop: "onSave", instead: "It takes { displayName, handle, bio, timezone } now, not FormData." },
			{ op: "change-signature", components: ["DataTable"], prop: "rowKey", instead: "Its index is the row's index in data, not its sorted position. Key by a stable id if you relied on the position." },
			{ op: "change-default", component: "Scroller", prop: "smoothWheel", instead: "Vertical scrolling is native now. Add smoothWheel to keep the eased mouse wheel." },
			{ op: "change-default", component: "SheetContent", prop: "showCloseButton", instead: "A left or right sheet shows a close button now. Drop your own, or pass showCloseButton={false}." },
			{ op: "compatible", covers: ["prop:DataTable.className"], reason: "The table still takes className, through the DOM props it forwards." },
			{ op: "compatible", covers: ["default:DatePicker.placeholder"], reason: "The documented default was reworded." },
		],
	},
	{
		version: "0.35.0",
		summary: "Chart lines are straight by default.",
		steps: ["LineChart", "AreaChart", "Sparkline"].map((component) => ({ op: "change-default", component, prop: "curve", instead: 'The line runs straight between values now. Add curve="smooth" to keep the old look, for an average or a general trend.' })).concat([
			{ op: "change-default", component: "ColorField", prop: "label", instead: 'The default label is spelled "Color" now. A test or script that looks for "Colour" needs the new word, or pass label="Colour".' },
			{ op: "change-default", component: "ColorField", prop: "eyedropperLabel", instead: 'The default reads "Pick color from screen" now. Pass eyedropperLabel to keep the old wording.' },
		]),
	},
]

/* ── What a step covers, for the gate. ─────────────────────────────────────── */

const each = (list, fn) => (list ?? ["*"]).flatMap(fn)

/** The surface ids (api-surface.mjs) a step accounts for; `*` matches any run of characters. */
export function stepCovers(step) {
	switch (step.op) {
		case "rename-export":
			return [`component:${step.from}`, `export:*#${step.from}`]
		case "move-export":
		case "remove-export":
			return step.names.flatMap((n) => [`component:${n}`, `export:*#${n}`])
		case "rename-prop":
			return each(step.components, (c) => [`prop:${c}.${step.from}`])
		case "remove-prop":
			return each(step.components, (c) => [`prop:${c}.${step.prop}`])
		case "rename-value":
		case "remove-value":
			return each(step.components, (c) => step.props.flatMap((p) => (step.values ?? Object.keys(step.map)).map((v) => `value:${c}.${p}=${v}`)))
		case "rename-token":
		case "remove-token":
			return (step.names ?? Object.keys(step.map)).flatMap((n) => [`token:${n}`, `token:${n}-foreground`, `token:${n}-dark`, `token:${n}-text`])
		case "rename-theme":
		case "remove-theme": {
			const id = step.from ?? step.id
			return [`theme:${id}`, `path:./theme/${id}`, `path:./theme/${id}.css`, `export:./theme/${id}#*`]
		}
		case "change-default":
			return [`default:${step.component}.${step.prop}`]
		case "change-signature":
			return each(step.components, (c) => [`signature:${c}.${step.prop}`, `default:${c}.${step.prop}`])
		case "compatible":
			return step.covers
		default:
			throw new Error(`Unknown migration step "${step.op}".`)
	}
}

const glob = (pattern) => new RegExp(`^${pattern.split("*").map(escape).join(".*")}$`)

/** The breaks no step in `migrations` covers. */
export function uncovered(breaks, migrations) {
	const covers = migrations.flatMap((m) => m.steps.flatMap(stepCovers)).map(glob)
	return breaks.filter((b) => !covers.some((re) => re.test(b.id)))
}

/* ── Reading app source. ───────────────────────────────────────────────────── */

function escape(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
const lineAt = (text, index) => text.slice(0, index).split("\n").length
const newlines = (s) => s.split("\n").length - 1

/** The text with comments blanked to spaces, so every index still lines up. */
function maskComments(text, css = false) {
	const blank = (s) => s.replace(/[^\n]/g, " ")
	if (css) return text.replace(/\/\*[\s\S]*?\*\//g, blank)
	// A quote ends at its line: an apostrophe in JSX text must not swallow the file.
	return text.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, (m) => (m.startsWith("/") ? blank(m) : m))
}

const IMPORT = /\b(import|export)(\s+type)?\s+(?:([\w$]+)\s*,\s*)?\{([^{}]*)\}\s*from\s*(["'])(@sableui\/react(?:\/[\w./-]+)?)\5/g
const NAMESPACE = /\bimport\s*\*\s*as\s+([\w$]+)\s+from\s*["']@sableui\/react(?:\/[\w./-]+)?["']/g

function* specifiers(clause) {
	for (const m of clause.matchAll(/(?:(type)\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?/g)) yield { type: Boolean(m[1]), name: m[2], local: m[3] ?? m[2], index: m.index, text: m[0] }
}

/** Resolves a JSX tag to the Sable export it renders, or null. */
function sableTags(masked) {
	const locals = new Map()
	for (const m of masked.matchAll(IMPORT)) if (m[1] === "import") for (const s of specifiers(m[4])) locals.set(s.local, s.name)
	const spaces = new Set([...masked.matchAll(NAMESPACE)].map((m) => m[1]))
	return (tag) => {
		const [head, member] = tag.split(".")
		return member ? (spaces.has(head) ? member : null) : (locals.get(tag) ?? null)
	}
}

/** A tag's own attributes, with positions in the file. `value` includes its quotes or braces. */
function attributes(attrs, offset) {
	const out = []
	let i = 0
	const block = (open) => {
		let depth = 0
		let quote = null
		for (let j = open; j < attrs.length; j++) {
			const c = attrs[j]
			if (quote) {
				if (c === "\\") j++
				else if (c === quote) quote = null
			} else if (c === '"' || c === "'" || c === "`") quote = c
			else if (c === "{") depth++
			else if (c === "}" && --depth === 0) return j + 1
		}
		return attrs.length
	}
	while (i < attrs.length) {
		if (attrs[i] === "{") {
			i = block(i) // {...spread}
			continue
		}
		const name = /^[A-Za-z_][\w:-]*/.exec(attrs.slice(i))?.[0]
		if (!name) {
			i++
			continue
		}
		const start = i
		i += name.length
		const equals = /^\s*=\s*/.exec(attrs.slice(i))
		let from = i
		if (equals) {
			from = i += equals[0].length
			if (attrs[i] === "{") i = block(i)
			else {
				const end = attrs.indexOf(attrs[i], i + 1)
				i = end === -1 ? attrs.length : end + 1
			}
		}
		out.push({ name, index: offset + start, valueIndex: offset + from, value: attrs.slice(from, i) })
	}
	return out
}

/** Every Sable element in the file that a step's `components` names. */
function* elements(text, components) {
	const masked = maskComments(text)
	const resolveTag = sableTags(masked)
	for (const el of openingTags(masked, /./)) {
		const component = resolveTag(el.tag)
		if (!component || (components && !components.includes(component))) continue
		yield { component, index: el.index, attrs: attributes(el.attrs, el.index + 1 + el.tag.length), spread: /\{\s*\.\.\./.test(el.attrs) }
	}
}

/**
 * The quoted old values in an attribute, each marked `result` when it is what
 * the expression evaluates to: the whole value, a branch of a conditional, or
 * an item of an array. `kind === "edition"` compares the app's own data, so it
 * is not one.
 */
function* oldValues(value, names) {
	const re = new RegExp(`(["'])(${names.map(escape).join("|")})\\1`, "g")
	const inner = value.startsWith("{") ? value.slice(1, -1).trim() : null
	const list = inner !== null && inner.startsWith("[") && inner.endsWith("]")
	for (const m of value.matchAll(re)) {
		const before = value.slice(0, m.index).trimEnd()
		const after = value.slice(m.index + m[0].length).trimStart()
		const opens = inner === null || before === "{" || /(?:[?:]|\|\||&&)$/.test(before) || (list && /[[,]$/.test(before))
		const closes = after === "" || after === "}" || after.startsWith(":") || (list && /^[\],]/.test(after))
		yield { index: m.index, text: m[0], quote: m[1], name: m[2], result: opens && closes, compared: /[!=]==?$/.test(before) || /^[!=]==?/.test(after) }
	}
}

const TOKEN_TAIL = "(?:-(?:foreground|dark|text|\\d{2,3}))*(?![\\w-])"
const tokenUse = (names) => new RegExp(`(?<![\\w])(--(?:color-|theme-)?|${COLOR_PREFIX}-(?:(?:[trblxyse]|offset)-)?)(${names.map(escape).join("|")})(?=${TOKEN_TAIL})`, "g")
/** The places a theme id is written: the attribute, the provider and setter, and the import path. */
const themeUse = (id) =>
	new RegExp(`(data-sable-theme\\s*(?:=|:)\\s*\\{?\\s*\\\\?["']|data-sable-theme["']\\s*[,:]\\s*["']|dataset\\.sableTheme\\s*=\\s*["']|(?:setThemeId|applySableTheme)\\(\\s*["']|defaultThemeId\\s*[=:]\\s*\\{?\\s*["']|@sableui/react/theme/)(${escape(id)})(?=\\\\?["']|\\.css["'])`, "g")

/* ── The steps. Each returns edits [{ start, end, text }] or findings [{ index, message }]. ── */

const isCss = (path) => /\.(css|scss)$/.test(path)

const REWRITES = {
	"rename-export"(text, { from, to }) {
		const masked = maskComments(text)
		const edits = []
		for (const m of masked.matchAll(IMPORT)) {
			const clauseAt = m.index + m[0].indexOf("{") + 1
			for (const s of specifiers(m[4])) {
				if (s.name !== from) continue
				const start = clauseAt + s.index
				const prefix = s.type ? "type " : ""
				const tags = [...masked.matchAll(new RegExp(`(?<=</?)${escape(from)}(?=[\\s/><])`, "g"))]
				const uses = [...masked.matchAll(new RegExp(`(?<![\\w$])${escape(from)}(?![\\w$])`, "g"))].filter((u) => u.index < m.index || u.index >= m.index + m[0].length)
				// Used only as a tag, and the new name is free: rename it throughout.
				// Otherwise keep the app's local name, which is right whatever it does with it.
				const free = !new RegExp(`(?<![\\w$])${escape(to)}(?![\\w$])`).test(masked)
				const throughout = m[1] === "import" && s.local === from && free && tags.length === uses.length
				edits.push({ start, end: start + s.text.length, text: throughout ? `${prefix}${to}` : `${prefix}${to} as ${s.local}` })
				if (throughout) for (const t of tags) edits.push({ start: t.index, end: t.index + from.length, text: to })
			}
		}
		for (const el of namespaceTags(masked, from)) edits.push({ start: el, end: el + from.length, text: to })
		return edits
	},
	"rename-prop"(text, { components, from, to }) {
		const edits = []
		for (const el of elements(text, components)) for (const a of el.attrs) if (a.name === from) edits.push({ start: a.index, end: a.index + from.length, text: to })
		return edits
	},
	"rename-value"(text, { components, props, map }) {
		const edits = []
		for (const el of elements(text, components))
			for (const a of el.attrs)
				if (props.includes(a.name))
					for (const v of oldValues(a.value, Object.keys(map)))
						if (v.result) edits.push({ start: a.valueIndex + v.index, end: a.valueIndex + v.index + v.text.length, text: `${v.quote}${map[v.name]}${v.quote}` })
		return edits
	},
	"rename-token"(text, { map }, { css }) {
		return [...maskComments(text, css).matchAll(tokenUse(Object.keys(map)))].map((m) => ({ start: m.index + m[1].length, end: m.index + m[0].length, text: map[m[2]] }))
	},
	"rename-theme"(text, { from, to }, { css }) {
		return [...maskComments(text, css).matchAll(themeUse(from))].map((m) => ({ start: m.index + m[1].length, end: m.index + m[0].length, text: to }))
	},
	"move-export"(text, { names, to }) {
		const edits = []
		for (const m of maskComments(text).matchAll(IMPORT)) {
			if (m[6] === to) continue
			const all = [...specifiers(m[4])]
			const moved = all.filter((s) => names.includes(s.name))
			if (!moved.length) continue
			const q = m[5]
			if (moved.length === all.length && !m[3]) {
				const at = m.index + m[0].lastIndexOf(m[6])
				edits.push({ start: at, end: at + m[6].length, text: to })
				continue
			}
			const kept = all.filter((s) => !moved.includes(s))
			const eol = text.includes("\r\n") ? "\r\n" : "\n"
			const list = (specs) => specs.map((s) => s.text).join(", ")
			const clause = kept.length === 0 ? "" : /\n/.test(m[4]) ? `{${eol}${kept.map((s) => `\t${s.text},`).join(eol)}${eol}}` : `{ ${list(kept)} }`
			const head = `${m[1]}${m[2] ?? ""} `
			const end = m.index + m[0].length
			const semi = text[end] === ";" ? ";" : ""
			edits.push({ start: m.index, end: end + semi.length, text: `${head}${[m[3], clause].filter(Boolean).join(", ")} from ${q}${m[6]}${q}${semi}${eol}${head}{ ${list(moved)} } from ${q}${to}${q}${semi}` })
		}
		return edits
	},
}

/** Indexes of `Name` in `<Sable.Name>` and `</Sable.Name>` for a namespace import. */
function namespaceTags(masked, name) {
	return [...masked.matchAll(NAMESPACE)].flatMap((n) => [...masked.matchAll(new RegExp(`(?<=</?${escape(n[1])}\\.)${escape(name)}(?=[\\s/><])`, "g"))].map((m) => m.index))
}

const FINDINGS = {
	"remove-export"(text, { names }) {
		const masked = maskComments(text)
		const out = []
		for (const m of masked.matchAll(IMPORT)) for (const s of specifiers(m[4])) if (names.includes(s.name)) out.push({ index: m.index + m[0].indexOf("{") + 1 + s.index, what: `${s.name} is removed.` })
		for (const name of names) for (const index of namespaceTags(masked, name)) out.push({ index, what: `${name} is removed.` })
		return out
	},
	"remove-prop"(text, { components, prop }) {
		return [...elements(text, components)].flatMap((el) => el.attrs.filter((a) => a.name === prop).map((a) => ({ index: a.index, what: `${el.component} has no ${prop} prop.` })))
	},
	"remove-value": (text, step, ctx) => leftoverValues(text, step, step.values, ctx),
	"rename-value": (text, step, ctx) => leftoverValues(text, step, Object.keys(step.map), ctx),
	"remove-token"(text, { names }, { css }) {
		return [...maskComments(text, css).matchAll(tokenUse(names))].map((m) => ({ index: m.index, what: `${m[1]}${m[2]} is removed.` }))
	},
	"remove-theme"(text, { id }, { css }) {
		return [...maskComments(text, css).matchAll(themeUse(id))].map((m) => ({ index: m.index, what: `The ${id} theme is removed.` }))
	},
	"change-default"(text, { component, prop, when }, { from }) {
		if (!from) return []
		return [...elements(text, [component])]
			.filter((el) => !el.spread && !el.attrs.some((a) => a.name === prop) && (!when || el.attrs.some((a) => a.name === when)))
			.map((el) => ({ index: el.index, what: `${component}'s ${prop} default changed.` }))
	},
	"change-signature"(text, { components, prop }, { from }) {
		if (!from) return []
		return [...elements(text, components)].flatMap((el) => el.attrs.filter((a) => a.name === prop).map((a) => ({ index: a.index, what: `${el.component}'s ${prop} changed.` })))
	},
}

/**
 * Old values with no safe rewrite. A removed value that a prop is plainly
 * given is certain. One inside a lookup or a call, or in the app's own
 * `{ tone: "edition" }` data, may have nothing to do with Sable, so those are
 * listed only for an app known to come from before the change.
 */
function leftoverValues(text, { components, props, map: renames, values }, names, { from }) {
	const out = []
	const say = (name) => (renames ? `"${name}" is now "${renames[name]}".` : `"${name}" is removed.`)
	for (const el of elements(text, components))
		for (const a of el.attrs)
			if (props.includes(a.name)) for (const v of oldValues(a.value, names)) if (v.result ? values : from && !v.compared) out.push({ index: a.valueIndex + v.index, what: `${el.component} ${a.name}: ${say(v.name)}` })
	const masked = maskComments(text)
	if (from && /@sableui\/react/.test(masked))
		for (const m of masked.matchAll(new RegExp(`(?<![\\w$.-])(?:${props.join("|")})\\s*:\\s*["'](${names.map(escape).join("|")})["']`, "g"))) out.push({ index: m.index, what: `If this reaches a Sable ${props[0]}: ${say(m[1])}` })
	return out
}

function applyEdits(text, edits) {
	let out = text
	for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end)
	return out
}

/* ── The run. ──────────────────────────────────────────────────────────────── */

const MAX_BYTES = 1024 * 1024 // a bundle, not source

const isSource = (name) => /\.(?:[cm]?[jt]sx?|mdx|css|scss|html)$/.test(name) && !/\.d\.ts$|\.min\./.test(name)

const declares = (rule, name) => new RegExp(`(?<![\\w-])--(?:color-)?${escape(name)}\\s*:`).test(rule)

/**
 * Tokens and theme ids the app declares for itself. Without the version it
 * came from, `--tone-edition: …` in its stylesheet may be its own token that
 * happens to share an old Sable name. In a rule that also sets Sable's core
 * tokens it is a theme for Sable, and the old name there sets nothing.
 */
function appOwned(files) {
	const css = files.filter((f) => isCss(f.path)).map((f) => maskComments(f.text, true)).join("\n")
	const rules = css.match(/\{[^{}]*\}/g) ?? []
	return {
		token: (name) => rules.some((r) => declares(r, name) && !["primary", "background", "card"].some((core) => declares(r, core))),
		/** One rule sets both names: renaming would replace the value in use. */
		both: (name, next) => rules.some((r) => declares(r, name) && declares(r, next)),
		theme: (id) => new RegExp(`\\[data-sable-theme\\s*=\\s*["']?${escape(id)}["']?\\s*\\]`).test(css),
	}
}

function guarded(step, owned, from) {
	if (step.op === "rename-token") {
		const map = Object.fromEntries(Object.entries(step.map).filter(([name, next]) => !owned.both(name, next) && (from || !owned.token(name))))
		return Object.keys(map).length ? { ...step, map } : null
	}
	if (from) return step
	if (step.op === "remove-token") {
		const names = step.names.filter((n) => !owned.token(n))
		return names.length ? { ...step, names } : null
	}
	if ((step.op === "rename-theme" || step.op === "remove-theme") && owned.theme(step.from ?? step.id)) return null
	return step
}

/**
 * Plan every step on files given as [{ path, text }]. With `from`, only the
 * releases after it, and the breaks that read the same before and after are
 * listed too. Returns { files: [{ path, text }], changes, findings }; writes nothing.
 */
export function planMigrations(input, { from = null, migrations = MIGRATIONS, written = true } = {}) {
	const owned = appOwned(input)
	const steps = migrations
		.filter((m) => !from || compareVersions(m.version, from) > 0)
		.sort((a, b) => compareVersions(a.version, b.version))
		.flatMap((m) => m.steps.map((step) => ({ version: m.version, step: guarded(step, owned, from) })))
		.filter((s) => s.step)
	// Moving an import can add a line, so it goes last and the lines after it are shifted.
	const rewrites = [...steps.filter((s) => s.step.op !== "move-export"), ...steps.filter((s) => s.step.op === "move-export")].filter((s) => REWRITES[s.step.op])
	const files = []
	const changes = []
	const findings = []
	for (const { path, text: original } of input) {
		const css = isCss(path)
		const ctx = { css, from }
		const applies = (op) => !css || /token|theme/.test(op)
		let text = original
		let settled = null
		const shifts = []
		const mine = []
		for (const { version, step } of rewrites) {
			if (!applies(step.op)) continue
			if (step.op === "move-export") settled ??= text
			const edits = REWRITES[step.op](text, step, ctx)
			for (const e of edits) {
				const before = text.slice(e.start, e.end)
				const line = lineAt(text, e.start)
				mine.push({ version, path, line, before, after: e.text })
				const added = newlines(e.text) - newlines(before)
				if (added) shifts.push({ line, added })
			}
			text = applyEdits(text, edits)
		}
		const found = steps.flatMap(({ version, step }) =>
			FINDINGS[step.op] && applies(step.op) ? FINDINGS[step.op](settled ?? text, step, ctx).map((f) => ({ version, path, line: lineAt(settled ?? text, f.index), what: f.what, instead: step.instead ?? "Change it here, or where the value comes from." })) : [],
		)
		// Lines are those of the file as it will be on disk when this is read.
		const place = (item) => ({ ...item, line: item.line + (written ? shifts.filter((s) => s.line < item.line).reduce((n, s) => n + s.added, 0) : 0) })
		changes.push(...mine.map(place))
		findings.push(...found.map(place))
		if (text !== original) files.push({ path, text })
	}
	return { files, changes, findings }
}

/**
 * Read the app at `root`, plan, and write unless `dryRun`. Only the app's own
 * source is read (app-files.mjs), or what is under `paths`. Paths come back
 * relative to `root`.
 */
export function runMigrations(root, { from = null, dryRun = false, paths = [], migrations = MIGRATIONS } = {}) {
	// Bytes that are not UTF-8 would not survive the round trip, so such a file is left alone.
	const input = appFiles(root, isSource, paths).filter((path) => statSync(path).size <= MAX_BYTES).map((path) => ({ path, text: readFileSync(path, "utf8") })).filter((f) => !f.text.includes("\uFFFD"))
	const plan = planMigrations(input, { from, migrations, written: !dryRun })
	if (!dryRun) for (const f of plan.files) writeFileSync(f.path, f.text)
	const local = (item) => ({ ...item, path: relative(root, item.path).split("\\").join("/") })
	return { from, dryRun, files: plan.files.map((f) => local(f).path), changes: plan.changes.map(local), findings: plan.findings.map(local) }
}

/** The doctor check: code that names something this Sable no longer has. */
export function migrationChecks(root) {
	const { changes, findings } = runMigrations(root, { dryRun: true })
	const all = [...changes.map((c) => ({ ...c, text: `${c.before} is now ${c.after}` })), ...findings.map((f) => ({ ...f, text: f.what }))]
	if (!all.length) return []
	// A stylesheet may not be loaded by anything, which this cannot tell; source that names a removed thing is broken.
	const broken = all.some((x) => !isCss(x.path))
	const shown = all.slice(0, 3).map((x) => `${x.path}:${x.line} (${x.text.replace(/\s+/g, " ")})`).join("; ")
	return [{
		status: broken ? "fail" : "warn",
		name: "migrations",
		detail: `${all.length} use(s) of something an earlier Sable had and this one does not: ${shown}${all.length > 3 ? "; …" : ""}`,
		fix: "sable migrate rewrites what it can and lists the rest; sable migrate --dry-run previews it.",
	}]
}
