/**
 * What an app can depend on by name, read from a registry.json, and what a
 * newer registry took away.
 *
 * The changelog is written by hand, so a removed prop or token could ship with
 * no word of it and no migration. The registry is generated, and one is
 * committed at every release tag, so the two can be compared.
 */

/** The string literals in a prop's documented type, or null when it also takes anything wider. */
function literals(type) {
	if (typeof type !== "string") return null
	const arms = type.split("|").map((s) => s.trim())
	if (arms.length < 2 || !arms.every((a) => /^(["'])[^"']*\1$/.test(a) || /^(?:true|false|null|undefined|\d+)$/.test(a))) return null
	return arms.map((a) => a.replace(/^["']|["']$/g, ""))
}

function tokenNames(tokens) {
	const out = new Set()
	const visit = (value) => {
		if (Array.isArray(value)) value.forEach(visit)
		else if (value && typeof value === "object") {
			if (typeof value.name === "string") out.add(value.name)
			Object.values(value).forEach((v) => typeof v === "object" && visit(v))
		}
	}
	visit(tokens)
	return out
}

/**
 * Every name as one id, mapped to its value where a change of value is itself
 * a break (a prop's default):
 *   component:Button · prop:Button.size · value:Button.size=lg ·
 *   default:Scroller.smoothWheel → "false" · token:card · utility:sable-well ·
 *   icon:check · theme:prism
 * build-api-surface.mjs adds what only the types know: export:.#useToast,
 * path:./blocks, and signature:FormBlock.onSave → its type.
 */
export function surfaceOf(registry) {
	const out = {}
	const add = (id, value = true) => { out[id] = value }
	const units = [
		...(registry.components ?? []),
		...(registry.blocks?.items ?? []),
		...(registry.patterns?.items ?? []),
		...(registry.layoutPrimitives?.primitives ?? []),
		...(registry.providers?.items ?? []),
	]
	for (const unit of units) {
		add(`component:${unit.name}`)
		for (const prop of unit.props ?? []) {
			if (!/^[\w-]+$/.test(prop.name ?? "")) continue
			add(`prop:${unit.name}.${prop.name}`)
			if (prop.default !== undefined) add(`default:${unit.name}.${prop.name}`, String(prop.default))
			for (const value of literals(prop.type) ?? []) add(`value:${unit.name}.${prop.name}=${value}`)
		}
	}
	for (const [name, props] of Object.entries(registry.propSurface?.items ?? {})) for (const prop of props) add(`prop:${name}.${prop}`)
	for (const name of tokenNames(registry.tokens)) add(`token:${name}`)
	for (const u of registry.utilities?.items ?? []) add(`utility:${u.name}`)
	for (const name of registry.iconContract?.names ?? []) add(`icon:${name}`)
	for (const theme of registry.themes?.available ?? []) add(`theme:${theme.id ?? theme}`)
	return out
}

/** Between the forms of a callback that a props union types more than one way. */
export const FORM_SEPARATOR = " or "

/** Kinds whose value, not only whose name, is the contract. */
const VALUED = /^(default|signature):/

/** The same value, or for a callback every form it had, whatever forms were added. */
function stillAccepts(id, before, after) {
	if (!id.startsWith("signature:")) return before === after
	const forms = after.split(FORM_SEPARATOR)
	return before.split(FORM_SEPARATOR).every((f) => forms.includes(f))
}

/**
 * What `next` took away from `previous`: ids that are gone, and defaults or
 * callback signatures that changed. A removed component is one break, not one
 * per prop. A default that is merely newly documented, or no longer
 * documented, is not a change.
 */
export function surfaceBreaks(previous, next) {
	const gone = new Set(Object.keys(previous).filter((id) => !(id in next) && !VALUED.test(id)))
	const goneExports = new Set([...gone].filter((id) => id.startsWith("export:")).map((id) => id.split("#")[1]))
	const breaks = [...gone]
		.filter((id) => {
			const [, kind, owner, prop] = /^(component|prop|value):([^.]+)(?:\.([^=]+))?/.exec(id) ?? []
			if (!kind) return true
			if (goneExports.has(owner)) return false // the export says it once
			if (kind === "component") return true
			return !gone.has(`component:${owner}`) && (kind === "prop" || !gone.has(`prop:${owner}.${prop}`))
		})
		.map((id) => ({ id, change: "removed" }))
	for (const [id, value] of Object.entries(previous))
		if (VALUED.test(id) && id in next && !stillAccepts(id, value, next[id])) breaks.push({ id, change: "changed", from: value, to: next[id] })
	return breaks.sort((a, b) => a.id.localeCompare(b.id))
}
