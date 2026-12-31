#!/usr/bin/env node
/**
 * sable capture — photograph every screen and state of an app, for a review.
 *
 * `sable inspect --captures` photographs a URL. A review also needs the open
 * dialog, the third step of a flow and the refused form, at both widths and in
 * both modes, taken again after every fix. Those are listed once in a small
 * file in the app, with the steps that reach each one, and this takes them all.
 *
 * What it is careful about is what builds lost time to when each wrote its own:
 * a dark capture that was really light, a chart shot before it drew, a dialog
 * stretched down a full-page capture, and a failed step nobody noticed. A
 * picture that may be wrong is reported as suspect, never saved in silence.
 *
 * It drives the browser `sable inspect` drives, through the same launcher.
 */
import { createHash } from "node:crypto"
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { availableParallelism } from "node:os"
import { extname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "./cli-args.mjs"
import { MODE_SOURCE, SETTLE_SOURCE, WALK_SOURCE, heightFor, isSize, openBrowser, readSizes } from "./design-inspect.mjs"

import { CONTROL_SOURCE } from "./control-review.mjs"

const DEFAULT_OUT = join(".sable", "captures")
const DEFAULT_FILES = ["design/captures.json", "design/captures.mjs", "design/captures.js"]
const MODES = ["light", "dark"]
/** With no widths of its own a file gets these: a laptop, a phone, and the two large monitors nobody opens the build on. */
const DEFAULT_WIDTHS = [1440, 390, 1920, 2560]
const LARGE = 1800
const MAX_HEIGHT = 16000 // Chrome cannot paint a taller surface in one piece.

export const TEMPLATE = {
	base: "http://localhost:5173",
	out: ".sable/captures",
	modes: ["light", "dark"],
	requiredStates: ["home", "orders-empty", "orders-new", "orders-search"],
	screens: [
		{ name: "home", path: "/" },
		{ name: "orders-empty", path: "/orders?data=empty", note: "Nothing ordered yet" },
		{
			name: "orders-new",
			path: "/orders",
			note: "The dialog, refusing an empty form",
			steps: [{ click: { role: "button", name: "New order" } }, { waitFor: { role: "dialog" } }, { click: { role: "button", name: "Save" } }, { waitFor: { text: "Enter a customer" } }],
		},
		{
			name: "orders-search",
			path: "/orders",
			modes: ["light"],
			steps: [{ type: "Oru", into: { role: "searchbox", name: "Search orders" } }, { press: "Enter" }, { waitFor: { text: "Oru" } }],
		},
	],
}

/* ── The file: what to photograph. ───────────────────────────────────────── */

const configError = (message, suggestions = ["sable capture --template"]) => Object.assign(new Error(message), { code: "ERR_CAPTURE_CONFIG", suggestions })
const FILE_KEYS = ["base", "serve", "out", "widths", "modes", "fullPage", "motion", "scale", "storage", "timeout", "screens", "requiredStates"]
const SCREEN_KEYS = ["name", "path", "note", "steps", "widths", "modes", "fullPage", "motion", "storage"]
const ACTIONS = ["click", "hover", "scrollTo", "type", "press", "waitFor", "wait"]
const TARGET_KEYS = ["role", "name", "text", "selector", "nth"]

function onlyKeys(value, allowed, where) {
	for (const key of Object.keys(value)) if (!allowed.includes(key)) throw configError(`${where} has an unknown key "${key}". It takes: ${allowed.join(", ")}.`)
}

function checkTarget(target, where) {
	if (typeof target === "string" && target.trim()) return
	if (!target || typeof target !== "object" || Array.isArray(target)) throw configError(`${where} needs a target: { "role": "button", "name": "Save" }, { "text": "Save" } or { "selector": ".row" }.`)
	onlyKeys(target, TARGET_KEYS, where)
	if (!target.role && !target.text && !target.selector) throw configError(`${where} needs a role, a text or a selector.`)
}

function checkStep(step, where) {
	if (typeof step === "function") return
	if (!step || typeof step !== "object" || Array.isArray(step)) throw configError(`${where} is an object with one of: ${ACTIONS.join(", ")}.`)
	onlyKeys(step, [...ACTIONS, "into", "on"], where)
	const actions = ACTIONS.filter((action) => step[action] !== undefined)
	if (actions.length !== 1) throw configError(`${where} does ${actions.length ? `${actions.join(" and ")}; give each its own step` : `nothing. It takes one of: ${ACTIONS.join(", ")}`}.`)
	const [action] = actions
	if (action === "type") {
		if (typeof step.type !== "string") throw configError(`${where}: "type" is the text to type.`)
		if (step.into !== undefined) checkTarget(step.into, `${where} (into)`)
	} else if (step.into !== undefined) throw configError(`${where}: "into" goes with "type".`)
	else if (action === "press") {
		if (typeof step.press !== "string" || !step.press) throw configError(`${where}: "press" is a key or a combination, such as "Enter" or "Mod+k".`)
	} else if (action === "wait") {
		if (!Number.isFinite(step.wait) || step.wait < 0) throw configError(`${where}: "wait" is a number of milliseconds. To wait for something to appear, use "waitFor".`)
	} else checkTarget(step[action], where)
}

/** Every width as a named size. The first of each kind takes the plain name; another adds its width. */
export function nameSizes(widths) {
	const sizes = []
	for (const entry of widths) {
		const size = typeof entry === "number" ? { width: entry } : entry
		if (!size || !isSize(size.width) || (size.height !== undefined && !isSize(size.height))) throw configError('widths lists whole px from 240 to 4000, or sizes such as { "name": "tv", "width": 1920, "height": 1080 }.')
		if (sizes.some((known) => known.width === size.width && (size.height === undefined || known.height === size.height))) continue
		const kind = size.width < 600 ? "mobile" : size.width < 1024 ? "tablet" : "desktop"
		const name = size.name ?? (sizes.some((known) => known.name === kind) ? `${kind}-${size.width}` : kind)
		if (!/^[\w-]+$/.test(name) || sizes.some((known) => known.name === name)) throw configError(`Size name "${name}" must be unique, and only letters, digits, - and _.`)
		sizes.push({ name, width: size.width, height: size.height ?? (kind === "mobile" ? 844 : kind === "tablet" ? 1024 : size.width >= LARGE ? heightFor(size.width) : 900), touch: kind === "mobile" })
	}
	return sizes
}

const checkModes = (modes, where) => {
	if (!Array.isArray(modes) || !modes.length || modes.some((mode) => !MODES.includes(mode))) throw configError(`${where}: modes is a list of "light" and "dark".`)
	return modes
}

/** Validate the file and list every picture it asks for. */
export function planCaptures(config, { only, widths, mode, declared, strict = false } = {}) {
	if (!config || typeof config !== "object" || Array.isArray(config)) throw configError("A captures file holds one object with a list of screens.")
	onlyKeys(config, FILE_KEYS, "The captures file")
	if (!Array.isArray(config.screens) || !config.screens.length) throw configError("The captures file needs a list of screens.")
	const fileWidths = config.widths ?? declared ?? DEFAULT_WIDTHS
	if (!Array.isArray(fileWidths) || !fileWidths.length) throw configError("widths is a list, such as [1440, 390].")
	// Named over every width the file and the flags mention, so a retake at one width keeps its file name.
	const sizes = nameSizes([...fileWidths, ...config.screens.flatMap((screen) => (Array.isArray(screen?.widths) ? screen.widths : [])), ...(widths ?? [])])
	const sizeOf = (entry) => sizes.find((size) => (typeof entry === "number" ? size.width === entry : size.width === entry.width && (entry.height === undefined || size.height === entry.height)))
	const fileModes = checkModes(config.modes ?? MODES, "The captures file")
	const names = new Set()
	const shots = []
	for (const [i, screen] of config.screens.entries()) {
		const where = `Screen ${screen?.name ? `"${screen.name}"` : i + 1}`
		if (!screen || typeof screen !== "object") throw configError(`${where} is an object with a name and a path.`)
		onlyKeys(screen, SCREEN_KEYS, where)
		if (typeof screen.name !== "string" || !/^[\w-]+$/.test(screen.name)) throw configError(`${where} needs a name of letters, digits, - and _. It becomes the file name.`)
		if (names.has(screen.name)) throw configError(`Two screens are named "${screen.name}".`)
		names.add(screen.name)
		if (typeof screen.path !== "string") throw configError(`${where} needs a path, such as "/orders".`)
		if (screen.steps !== undefined && !Array.isArray(screen.steps)) throw configError(`${where}: steps is a list.`)
		for (const [n, step] of (screen.steps ?? []).entries()) {
			checkStep(step, `${where}, step ${n + 1}`)
			if (step.on !== undefined && !sizes.some((size) => size.name === step.on)) throw configError(`${where}, step ${n + 1}: "on" is one of ${sizes.map((size) => size.name).join(", ")}.`)
		}
		const own = widths ?? screen.widths ?? fileWidths
		if (!Array.isArray(own) || !own.length) throw configError(`${where}: widths must be a non-empty list.`)
		const modes = checkModes(screen.modes ?? fileModes, where)
		for (const entry of own) {
			const size = sizeOf(entry)
			// The large sizes are there for the layout, which is the same in both modes, so by default they are taken in one.
			const once = own === DEFAULT_WIDTHS && size.width >= LARGE
			for (const each of mode ? [mode] : once ? modes.slice(0, 1) : modes) shots.push({ id: `${screen.name}-${size.name}-${each}`, screen, size, mode: each })
		}
	}
	// Keep the state inventory independent of the steps, so removing a broken
	// recipe or reviewing just the default screen cannot silently pass.
	if (strict && config.requiredStates === undefined) throw configError("--strict needs requiredStates. List each state of the flow, including the populated, editing and expanded views where applicable.")
	if (config.requiredStates !== undefined) {
		const required = config.requiredStates
		if (!Array.isArray(required) || !required.length || required.some((name) => typeof name !== "string" || !name.trim()) || new Set(required).size !== required.length)
			throw configError("requiredStates needs distinct screen names.")
		const missing = required.filter((name) => !shots.some((shot) => shot.screen.name === name) || (strict && only?.length && !only.includes(name)))
		if (missing.length) throw configError("Missing required states: " + missing.join(", ") + ". Add their screens and steps, or retake a subset without --strict.")
		if (strict) {
			// Derive coverage from the file before applying CLI overrides. A phone
			// retake must not count as the whole review of a responsive flow.
			if (widths || mode) {
				const selected = new Set(shots.map((shot) => shot.id))
				const omitted = planCaptures(config, { declared }).shots.filter((shot) => required.includes(shot.screen.name) && !selected.has(shot.id))
				if (omitted.length) throw configError(`Missing required capture: ${omitted[0].id}. Retake a subset without --strict.`)
			}
			for (const shot of shots) {
				const { screen, size } = shot
				if (!required.includes(screen.name) || !screen.steps?.length) continue
				const last = screen.steps.findLast((step) => !step.on || step.on === size.name)
				if (!last?.waitFor)
					throw configError(`Screen "${screen.name}" at ${size.name}: end the steps with waitFor on a visible result unique to this state.`)
				shot.checkpoint = last
			}
		}
	}
	if (only?.length) {
		const unknown = only.filter((name) => !names.has(name))
		if (unknown.length) throw Object.assign(new Error(`No screen named ${unknown.map((name) => `"${name}"`).join(", ")}.`), { code: "ERR_CAPTURE_CONFIG", suggestions: [`Screens: ${[...names].join(", ")}`] })
	}
	return { shots: only?.length ? shots.filter((shot) => only.includes(shot.screen.name)) : shots, sizes, names: [...names] }
}

async function readFile(root, given) {
	const file = given ? resolve(root, given) : DEFAULT_FILES.map((name) => join(root, name)).find((path) => existsSync(path))
	if (!file || !existsSync(file)) throw configError(given ? `No captures file at ${given}.` : `No captures file. Looked for ${DEFAULT_FILES.join(", ")}.`, ["sable capture --template > design/captures.json, then list your screens"])
	if (extname(file) === ".json") {
		try {
			// PowerShell's > writes UTF-16, and a mark at the start either way.
			const bytes = readFileSync(file)
			return JSON.parse(bytes.toString(bytes[0] === 0xff && bytes[1] === 0xfe ? "utf16le" : "utf8").replace(/^\uFEFF/, ""))
		} catch (error) {
			throw configError(`${relative(root, file)} is not valid JSON: ${error.message}`)
		}
	}
	const { pathname } = pathToFileURL(file)
	// Written this way because Vite rewrites any other form when the tests load this file.
	const module = await import(`file://${pathname}`)
	return module.default
}

/* ── A folder as a site, so a build can be photographed with no dev server. ── */

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".txt": "text/plain" }

export async function serveFolder(folder) {
	const top = resolve(folder)
	if (!existsSync(join(top, "index.html"))) throw configError(`${folder} has no index.html to serve.`, ["Build the app first, or pass --base with the address of a running one"])
	const isFile = (path) => path.startsWith(top + sep) && existsSync(path) && statSync(path).isFile()
	const server = createServer((request, response) => {
		let path
		try {
			path = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
		} catch {
			return response.writeHead(400).end()
		}
		const at = resolve(top, `.${path}`)
		// A route the app draws itself gets index.html; a missing file is a 404, so it shows.
		const file = [at, `${at}.html`, join(at, "index.html")].find(isFile) ?? (extname(path) ? null : join(top, "index.html"))
		if (!file) return response.writeHead(404).end()
		const { size } = statSync(file)
		const type = TYPES[extname(file).toLowerCase()] ?? "application/octet-stream"
		response.writeHead(200, { "content-type": /^text|javascript|json/.test(type) ? `${type}; charset=utf-8` : type, "content-length": size })
		// A build that is running can take the file away between the two.
		createReadStream(file).on("error", () => response.destroy()).pipe(response)
	})
	await new Promise((done, fail) => server.once("error", fail).listen(0, "127.0.0.1", done))
	return {
		base: `http://127.0.0.1:${server.address().port}`,
		close: () => {
			server.closeAllConnections?.()
			server.close()
		},
	}
}

/* ── In the page. Each is self-contained: evaluated, never called here. ──── */

/**
 * Before the app runs: seed its storage, and give the colour preference the mode
 * asked for. SableThemeProvider and sableThemeScript both read it with
 * localStorage.getItem, under a key that carries the theme's name when the app
 * has its own default theme. So the key is taken from that read rather than
 * worked out here. Only an unset preference is filled: a step that switches the
 * mode keeps what it chose.
 */
const SEED_SOURCE = (mode, storage, modeKey) => `(() => {
	try {
		const mode = ${JSON.stringify(mode)}
		const read = Storage.prototype.getItem
		const asked = new Set()
		Object.defineProperty(window, Symbol.for("sable.capture.asked"), { value: asked })
		for (const [key, value] of Object.entries(${JSON.stringify({ ...(modeKey ? { [modeKey]: mode } : {}), ...storage })})) if (read.call(localStorage, key) === null) localStorage.setItem(key, String(value).replaceAll("{mode}", mode))
		Storage.prototype.getItem = function (key) {
			if (this === window.localStorage && typeof key === "string") {
				asked.add(key)
				if (/^sable-color-preference(:|$)/.test(key) && read.call(this, key) === null) this.setItem(key, mode)
			}
			return read.call(this, key)
		}
	} catch { /* A frame with no storage. */ }
})()`

/**
 * Is the page in the mode asked for? If not, an app with its own
 * \`colorStorageKey\` is the usual reason. Of the keys the app read, try each one
 * named like a colour mode, or holding one, and keep the one that turns the page.
 */
const MODE_CHECK_SOURCE = (mode) => `(async () => {
	const mode = ${JSON.stringify(mode)}
	const root = document.documentElement
	const pause = (ms) => new Promise((done) => setTimeout(done, ms))
	const right = () => root.classList.contains("dark") === (mode === "dark")
	const settled = async (ms) => { for (let t = 0; t <= ms; t += 40) { if (right()) return true; await pause(40) } return false }
	if (await settled(400)) return { ok: true }
	const asked = [...(window[Symbol.for("sable.capture.asked")] ?? [])]
	const sable = asked.filter((key) => /^sable-color-preference(:|$)/.test(key))
	// A provider scoped with \`target\` writes .dark on its own element.
	if (sable.length && mode === "dark" && document.querySelector("body .dark")) return { ok: true }
	const values = ["light", "dark", "system"]
	const likely = []
	for (const key of asked) {
		if (sable.includes(key)) continue
		const before = localStorage.getItem(key)
		if (!values.includes(before) && !(before === null && /colou?r|theme|mode|scheme|appearance|dark/i.test(key))) continue
		likely.push(key)
		const put = (value) => {
			if (value === null) localStorage.removeItem(key)
			else localStorage.setItem(key, value)
			dispatchEvent(new StorageEvent("storage", { key, newValue: value, storageArea: localStorage }))
		}
		put(mode)
		if (await settled(200)) return { ok: true, key }
		put(before)
	}
	return { ok: false, likely: likely.slice(0, 3) }
})()`

/** Some apps read their key once, as they start. Give it the mode, and the caller opens the page again. */
const STORE_SOURCE = (key, value) => `(() => { const key = ${JSON.stringify(key)}; const before = localStorage.getItem(key); const value = ${JSON.stringify(value)}; if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); return before })()`

/**
 * Find what a step points at and say where to press. Names are matched as a
 * person reads them: exact first, then the start, then anywhere, ignoring case.
 * What sits behind an open dialog is inert or aria-hidden, so it is skipped.
 */
const LOCATE_SOURCE = (target, { point = true, checkpoint = false } = {}) => `((target, point, checkpoint) => {
	const clean = (text) => (text ?? "").replace(/\\s+/g, " ").trim()
	const shown = (el) => { const s = getComputedStyle(el); return el.getClientRects().length > 0 && s.visibility !== "hidden" }
	const reachable = (el) => !el.closest("[inert], [aria-hidden='true']")
	// A final result must be visible without scrolling the page for the test.
	// Sample several points so a sticky header covering one edge is harmless.
	const exposed = (el) => {
		if (!reachable(el) || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
		for (const r of el.getClientRects()) {
			const left = Math.max(0, r.left), right = Math.min(innerWidth, r.right)
			const top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom)
			if (right - left <= 1 || bottom - top <= 1) continue
			for (const x of [0.5, 0.15, 0.85]) for (const y of [0.5, 0.15, 0.85]) {
				const hit = document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)
				if (el.contains(hit)) return true
			}
		}
		return false
	}
	const IMPLICIT = {
		button: "button, summary, input:is([type=button], [type=submit], [type=reset])", link: "a[href]", checkbox: "input[type=checkbox]", radio: "input[type=radio]", slider: "input[type=range]",
		textbox: "textarea, input:not([type]), input:is([type=text], [type=email], [type=password], [type=tel], [type=url], [type=search]), [contenteditable='true']", searchbox: "input[type=search]", spinbutton: "input[type=number]", combobox: "select", option: "option",
		heading: "h1, h2, h3, h4, h5, h6", img: "img", dialog: "dialog", row: "tr", cell: "td", list: "ul, ol", listitem: "li", table: "table", navigation: "nav", main: "main",
	}
	const nameOf = (el) => {
		const by = el.getAttribute("aria-labelledby")
		if (by) { const text = clean(by.split(/\\s+/).map((id) => document.getElementById(id)?.textContent).join(" ")); if (text) return text }
		return clean(el.getAttribute("aria-label")) || clean([...(el.labels ?? [])].map((label) => label.textContent).join(" ")) || clean(el.alt) || (/^(submit|button|reset)$/.test(el.type) && el.tagName === "INPUT" ? clean(el.value) : "") || (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? "" : clean(el.innerText)) || clean(el.placeholder) || clean(el.title)
	}
	const wanted = (value, list, of) => {
		const want = clean(value).toLowerCase()
		const named = list.map((el) => [el, of(el).toLowerCase()])
		if (checkpoint) return named.filter(([, name]) => name === want).map(([el]) => el)
		for (const test of [(name) => name === want, (name) => name.startsWith(want), (name) => name.includes(want)]) { const hits = named.filter(([, name]) => test(name)); if (hits.length) return hits.map(([el]) => el) }
		return []
	}
	let found = []
	let seen = []
	try {
		if (target.selector) found = [...document.querySelectorAll(target.selector)].filter(shown)
		else if (target.role) {
			const all = [...document.querySelectorAll("[role]" + (IMPLICIT[target.role] ? ", " + IMPLICIT[target.role] : ""))].filter((el) => (el.hasAttribute("role") ? el.getAttribute("role").trim().split(/\\s+/)[0] === target.role : true) && reachable(el) && shown(el))
			found = target.name === undefined ? all : wanted(target.name, all, nameOf)
			seen = all.map(nameOf).filter(Boolean)
		} else {
			// The smallest element that holds the text, so the press lands on it.
			const want = clean(target.text).toLowerCase()
			const holds = (el) => clean(el.innerText).toLowerCase().includes(want)
			const all = [...document.querySelectorAll("body *")].filter((el) => reachable(el) && !/^(SCRIPT|STYLE)$/.test(el.tagName) && el.textContent && shown(el) && holds(el))
			found = wanted(target.text, all.filter((el) => ![...el.children].some((child) => all.includes(child))), (el) => clean(el.innerText))
		}
	} catch (error) { return { problem: error.message, fatal: true } }
	if (checkpoint) {
		if (target.nth !== undefined) {
			const match = found[target.nth - 1]
			if (!match || !exposed(match)) return { problem: "the requested match is missing or not visible in the viewport" }
		} else {
			found = found.filter(exposed)
			if (found.length > 1) return { problem: found.length + " visible matches. Use a more specific result or nth" }
		}
	}
	const el = found[(target.nth ?? 1) - 1]
	if (!el) return { problem: found.length ? "only " + found.length + " matched" : "nothing on the screen matched", seen: [...new Set(seen)].slice(0, 8).map((name) => name.slice(0, 40)) }
	if (!point) return { ok: true }
	// A custom checkbox hides its input, so its label is what a person presses.
	const own = el.getBoundingClientRect()
	const press = own.width < 4 || own.height < 4 ? (el.labels?.[0] ?? el.closest("label") ?? el.parentElement) : el
	const before = press.getBoundingClientRect()
	if (before.top < 0 || before.left < 0 || before.bottom > innerHeight || before.right > innerWidth) press.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" })
	// A link that wraps has a gap in the middle of its box; its first line does not.
	const box = press.getBoundingClientRect()
	const line = [...press.getClientRects()].find((rect) => rect.width > 0 && rect.height > 0) ?? box
	const at = getComputedStyle(press).display === "inline" ? line : box
	const x = Math.min(Math.max(at.left + at.width / 2, 1), innerWidth - 1)
	const y = Math.min(Math.max(at.top + at.height / 2, 1), innerHeight - 1)
	const top = document.elementFromPoint(x, y)
	const covered = !top || !(press.contains(top) || top.contains(press) || top.closest("label") === press.closest("label") && press.closest("label"))
	return { ok: true, x, y, box: [before.left, before.top, before.width, before.height].map(Math.round).join(), covered: covered ? "<" + (top?.tagName.toLowerCase() ?? "nothing") + "> " + clean(top?.innerText).slice(0, 40) : null }
})(${JSON.stringify(target)}, ${point}, ${checkpoint})`

/** Empty the focused field, so typing replaces what it held, as a person would by selecting it. */
const SELECT_ALL_SOURCE = `(() => {
	const el = document.activeElement
	if (!el || el === document.body) return false
	if (typeof el.select === "function") el.select()
	else if (el.isContentEditable) getSelection().selectAllChildren(el)
	return true
})()`

/** The top layer that is open, if any: it is centred on the window, so a taller window would move it. */
const OVERLAY = `[...document.querySelectorAll("dialog[open], [role='dialog'], [role='alertdialog'], [role='menu'], [role='listbox'], [popover]")].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 20 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert]") && r.bottom > 0 && r.top < innerHeight && [el, el.parentElement, el.parentElement?.parentElement].some((node) => node && /fixed|absolute/.test(getComputedStyle(node).position)) })`

/** How tall the window must be to show the whole screen, counting a main panel that scrolls on its own. A short list or a side column that scrolls is left as it is. */
const HEIGHT_SOURCE = `(() => {
	let inner = 0
	for (const pane of document.querySelectorAll("body *")) if (pane.scrollHeight > pane.clientHeight + 1 && pane.clientHeight > innerHeight * 0.5 && pane.clientWidth > innerWidth * 0.5 && /auto|scroll/.test(getComputedStyle(pane).overflowY)) inner = Math.max(inner, pane.scrollHeight - pane.clientHeight)
	return Math.ceil(Math.max(document.documentElement.scrollHeight, innerHeight + inner))
})()`

/** Finish what ends, drop what loops, and hide the text cursor, so two pictures of one screen are the same picture. */
const STILL_SOURCE = `(() => {
	if (!document.getElementById("sable-capture-still")) {
		const style = document.createElement("style")
		style.id = "sable-capture-still"
		style.textContent = "*{caret-color:transparent!important}"
		document.head.append(style)
	}
	for (const animation of document.getAnimations()) {
		if (animation.timeline !== document.timeline) continue // Driven by scrolling, not by time.
		try { if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish(); else animation.cancel() } catch {}
	}
	return true
})()`

/**
 * What must have drawn, and where it is in the picture. A Sable chart renders
 * nothing until it has measured its box, and its svg is the sign that it has.
 */
const DRAWN_SOURCE = `(() => {
	const problems = []
	const boxes = []
	const overlays = ${OVERLAY}
	const modal = overlays.filter((el) => el.matches("dialog, [role='dialog'], [role='alertdialog']")).at(-1)
	const scope = modal ?? document
	const label = (el) => (el.getAttribute("aria-label") || el.closest("[aria-label]")?.getAttribute("aria-label") || el.dataset?.slot || el.tagName.toLowerCase()).replace(/\\s+/g, " ").trim().slice(0, 60)
	const place = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height } }
	const seen = (el) => { const r = el.getBoundingClientRect(); return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth }
	for (const el of scope.querySelectorAll("[aria-roledescription='chart']")) {
		if (!seen(el)) continue
		const table = document.getElementById(el.getAttribute("aria-describedby"))
		if (table && !table.querySelector("tbody tr")) continue // No data, so nothing to draw.
		const box = place(el)
		const what = 'chart "' + label(el) + '"'
		if (box.width < 8 || box.height < 8) problems.push(what + " has no size (" + Math.round(box.width) + " by " + Math.round(box.height) + "px)")
		else if (!el.querySelector(":scope > svg :is(path, rect, circle, line, polyline, polygon, ellipse, text)")) problems.push(what + " has not drawn")
		else if (el.closest("[data-reveal]")?.dataset.reveal === "out") problems.push(what + " has not finished arriving")
		else boxes.push({ what, ...box })
	}
	for (const el of scope.querySelectorAll("canvas, video")) {
		const box = place(el)
		if (seen(el) && box.width >= 40 && box.height >= 40 && getComputedStyle(el).opacity !== "0") boxes.push({ what: el.tagName.toLowerCase() + ' "' + label(el) + '"', ...box })
	}
	for (const el of scope.querySelectorAll("img")) if (seen(el) && el.currentSrc && !el.naturalWidth) problems.push("image " + (el.complete ? "did not load: " : "is still loading: ") + el.currentSrc.split("?")[0].slice(-60))
	if (document.querySelector("vite-error-overlay")) problems.push("the dev server is showing a build error")
	return { problems, boxes, dark: document.documentElement.classList.contains("dark"), sideways: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth) }
})()`

/** In a blank page, where no content policy can refuse the image: which boxes are one flat colour, and a small copy for the sheet. */
const READ_SOURCE = (shot, boxes, viewWidth, thumbWidth) => `(async () => {
	const image = new Image()
	image.src = "data:image/png;base64,${shot}"
	await image.decode()
	const boxes = ${JSON.stringify(boxes)}
	const scale = image.width / ${viewWidth}
	const flat = (canvas) => {
		const { data } = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height)
		for (let i = 4; i < data.length; i += 4) if (Math.abs(data[i] - data[0]) > 4 || Math.abs(data[i + 1] - data[1]) > 4 || Math.abs(data[i + 2] - data[2]) > 4) return false
		return true
	}
	const draw = (x, y, w, h, width, height) => {
		const canvas = document.createElement("canvas")
		canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height))
		const ctx = canvas.getContext("2d", { willReadFrequently: true })
		ctx.imageSmoothingQuality = "high"
		ctx.drawImage(image, x, y, w, h, 0, 0, canvas.width, canvas.height)
		return canvas
	}
	const empty = []
	for (const box of boxes) {
		const x = Math.max(0, box.x * scale), y = Math.max(0, box.y * scale)
		const w = Math.min(image.width, (box.x + box.width) * scale) - x, h = Math.min(image.height, (box.y + box.height) * scale) - y
		if (w >= 8 && h >= 8 && flat(draw(x, y, w, h, w, h))) empty.push(box.what)
	}
	const thumb = draw(0, 0, image.width, image.height, ${thumbWidth}, (image.height / image.width) * ${thumbWidth})
	return { empty, blank: flat(thumb), width: image.width, height: image.height, thumb: thumb.toDataURL("image/webp", 0.82).split(",")[1] }
})()`

/** Two pictures of one screen can differ by a shade along the edge of a letter. This counts only what a person could see. */
const DIFFER_SOURCE = (a, b) => `(async () => {
	const read = async (data) => {
		const image = new Image()
		image.src = "data:image/png;base64," + data
		await image.decode()
		const canvas = document.createElement("canvas")
		canvas.width = image.width; canvas.height = image.height
		const ctx = canvas.getContext("2d", { willReadFrequently: true })
		ctx.drawImage(image, 0, 0)
		return ctx.getImageData(0, 0, image.width, image.height)
	}
	const [one, two] = await Promise.all([read("${a}"), read("${b}")])
	if (one.width !== two.width || one.height !== two.height) return true
	// The average of each 16px block: a letter drawn a hair to one side cancels out, and a new shade or word does not.
	const across = Math.ceil(one.width / 16)
	const sums = new Float64Array(across * Math.ceil(one.height / 16) * 3)
	for (let i = 0; i < one.data.length; i += 4) {
		const at = i / 4
		const block = (Math.floor(Math.floor(at / one.width) / 16) * across + Math.floor((at % one.width) / 16)) * 3
		for (let c = 0; c < 3; c++) sums[block + c] += one.data[i + c] - two.data[i + c]
	}
	for (const sum of sums) if (Math.abs(sum) / 256 > 2) return true
	return false
})()`

/* ── Taking one picture. ─────────────────────────────────────────────────── */

const pause = (ms) => new Promise((done) => setTimeout(done, ms))

class StepError extends Error {}

/** A page gets this long to fire its load event. After it, what is on the screen is photographed, and the note says what was missing. */
const LOAD_LIMIT = 20_000
/** A step written as code gets this long, or the file's timeout when that is longer. */
const FUNCTION_LIMIT = 30_000

/** Requests under way. A quiet moment is what "loaded" means once a step has changed the route. */
function watchRequests(raw, strained = () => {}) {
	const open = new Set()
	let last = Date.now()
	raw.on("request", (request) => {
		if (/eventsource|websocket|ping/.test(request.resourceType())) return
		open.add(request)
		last = Date.now()
	})
	for (const event of ["requestfinished", "requestfailed"])
		raw.on(event, (request) => {
			if (open.delete(request)) last = Date.now()
			if (event === "requestfailed" && NO_ANSWER.test(request.failure()?.errorText ?? "")) strained()
		})
	// What the app itself asks for may be refused on purpose, by a step that shows the error. Its files may not.
	raw.on("response", (response) => {
		if (/^(429|502|503|504)$/.test(response.status()) && !/xhr|fetch/.test(response.request().resourceType())) strained()
	})
	const quiet = async (idle, limit) => {
		const end = Date.now() + limit
		while (Date.now() < end) {
			if (!open.size && Date.now() - last >= idle) return true
			await pause(25)
		}
		return false
	}
	/** What is still unanswered, for the message that says why a page never came to rest. */
	quiet.waiting = () => [...open].map((request) => request.url().split("?")[0].slice(-80))
	return quiet
}
/** The server gave up on a request, which is what a small one does when several pages load at once. */
const NO_ANSWER = /ERR_(CONNECTION_(REFUSED|RESET|CLOSED|TIMED_OUT|ABORTED)|EMPTY_RESPONSE|TIMED_OUT|HTTP2_\w+)/

export function describeStep(step) {
	if (typeof step === "function") return `the function ${step.name || "in the file"}`
	const target = (value) => (typeof value === "string" ? value : value.selector ? value.selector : value.text ? `"${value.text}"` : `${value.role}${value.name !== undefined ? ` "${value.name}"` : ""}`) + (value.nth ? ` (number ${value.nth})` : "")
	const action = ACTIONS.find((name) => step[name] !== undefined)
	if (action === "type") return `type "${step.type.slice(0, 40)}"${step.into ? ` into ${target(step.into)}` : ""}`
	if (action === "press") return `press ${step.press}`
	if (action === "wait") return `wait ${step.wait}ms`
	return `${{ click: "click", hover: "hover", scrollTo: "scroll to", waitFor: "wait for" }[action]} ${target(step[action])}`
}

async function find(page, value, timeout, options) {
	const target = typeof value === "string" ? { selector: value } : value
	const end = Date.now() + timeout
	let last
	let box = null
	do {
		last = await page.evaluate(LOCATE_SOURCE(target, options)).catch((error) => {
			// The step before may have moved to another page; look again on the new one.
			if (/context|navigat|detached/i.test(String(error.message))) return { problem: "the page was still changing" }
			throw error
		})
		if (last.fatal || (!last.ok && timeout === 0)) break
		// Uncovered, and in the same place twice: a sheet still sliding in is pressed where it lands.
		if (last.ok && (options?.point === false || (!last.covered && last.box === box))) return last
		box = last.box
		await pause(60)
	} while (Date.now() < end)
	if (last.ok) throw new StepError(last.covered ? `it is covered by ${last.covered}` : "it never stopped moving")
	const looksLikeText = typeof value === "string" && !/[.#[\]>:*=]/.test(value) ? ' A plain string is a CSS selector; for a label use { "role": "button", "name": "..." } or { "text": "..." }.' : ""
	throw new StepError(`${last.problem}${last.seen?.length ? `. On screen with that role: ${last.seen.map((name) => `"${name}"`).join(", ")}` : ""}.${looksLikeText}`)
}

async function runStep(page, step, shot, timeout) {
	const { mouse, keyboard } = page.raw
	const activate = (x, y) => shot.size.touch ? page.raw.touchscreen.tap(x, y) : mouse.click(x, y)
	if (typeof step === "function") {
		// It may wait for a signal the page never gives, and nothing else would end it.
		const limit = Math.max(FUNCTION_LIMIT, timeout)
		let timer
		const late = new Promise((_, fail) => {
			timer = setTimeout(() => fail(new StepError(`it had not finished after ${limit / 1000}s. If it waits for a signal from the page, the signal never came: give that wait a timeout of its own, or use { "waitFor": target }`)), limit)
		})
		const work = Promise.resolve(step(page.raw, { size: shot.size.name, width: shot.size.width, mode: shot.mode }))
		work.catch(() => {}) // Late, it fails when its page closes, and the run is past it.
		return Promise.race([work, late]).finally(() => clearTimeout(timer))
	}
	if (step.click !== undefined) {
		const { x, y } = await find(page, step.click, timeout)
		return activate(x, y)
	}
	if (step.hover !== undefined) {
		const { x, y } = await find(page, step.hover, timeout)
		return mouse.move(x, y)
	}
	if (step.scrollTo !== undefined) return find(page, step.scrollTo, timeout)
	if (step.waitFor !== undefined) return find(page, step.waitFor, timeout, { point: false, checkpoint: step === shot.checkpoint })
	if (step.wait !== undefined) return pause(step.wait)
	if (step.type !== undefined) {
		if (step.into !== undefined) {
			const { x, y } = await find(page, step.into, timeout)
			await activate(x, y)
		}
		if (!(await page.evaluate(SELECT_ALL_SOURCE))) throw new StepError('no field has focus. Add "into".')
		return keyboard.type(step.type)
	}
	const keys = step.press === "+" ? ["+"] : step.press.split("+").map((key) => (key === "Mod" ? (process.platform === "darwin" ? "Meta" : "Control") : key))
	const held = keys.slice(0, -1)
	for (const key of held) await keyboard.down(key)
	try {
		await keyboard.press(keys.at(-1))
	} finally {
		for (const key of held.reverse()) await keyboard.up(key)
	}
}

/** The same frame twice in a row, and that frame is the picture: a shot taken as a chart redraws is never the one kept. */
async function steadyShot(page, take, still) {
	let last = null
	for (let i = 0; i < 8; i++) {
		if (still) await page.evaluate(STILL_SOURCE)
		const next = Buffer.from(await take())
		if (last?.equals(next)) return { shot: next, steady: true }
		last = next
		await pause(60)
	}
	return { shot: last, steady: false }
}

/** Show the whole screen by growing the window, so pinned bars and side panels reach the bottom as they do on a tall display. */
async function growToFit(page, size) {
	let tall = await page.evaluate("innerHeight")
	for (let i = 0; i < 2; i++) {
		const needed = await page.evaluate(HEIGHT_SOURCE)
		if (needed <= tall + 1) return { fits: true }
		if (needed > MAX_HEIGHT) break
		tall = needed
		await page.resize({ width: size.width, height: tall })
		await page.evaluate(SETTLE_SOURCE)
	}
	if ((await page.evaluate(HEIGHT_SOURCE)) <= tall + 1) return { fits: true }
	// Taller again: something is sized to the window, such as a full-height opening. Leave the window alone.
	await page.resize({ width: size.width, height: size.height })
	await page.evaluate(WALK_SOURCE)
	return { fits: false }
}

/** One picture, or the reason there is none. A page that stops answering costs its own capture and not the run. */
async function takeOne(run, shot) {
	const limit = 90_000
	let page
	let timer
	const at = { doing: "opening the page" }
	const late = new Promise((done) => {
		timer = setTimeout(() => done({ failed: `the page did not answer within ${limit / 1000}s. It stopped while ${at.doing}`, picture: null, notes: [] }), limit)
	})
	try {
		return await Promise.race([late, photograph(run, shot, (opened) => (page = opened), at)])
	} finally {
		clearTimeout(timer)
		// Not waited for: closing a page that has stopped answering can take as long again.
		page?.close().catch(() => {})
	}
}

/** A page of this shot's size and mode, with what goes wrong on it collected. */
async function openPage(run, shot, motion) {
	const { config, browser } = run
	const { size, mode } = shot
	const notes = []
	const say = (text) => notes.includes(text) || notes.push(text)
	const page = await browser.page({ ...size, mode, isolated: true, reduced: !motion, scale: config.scale ?? 1 })
	let strained = false
	const quiet = watchRequests(page.raw, () => (strained = true))
	page.raw.on("pageerror", (error) => say(`error on the page: ${String(error.message ?? error).split("\n")[0].slice(0, 200)}`))
	page.raw.on("console", (message) => message.type() === "error" && !/Failed to load resource/.test(message.text()) && say(`console error: ${message.text().split("\n")[0].slice(0, 200)}`))
	page.raw.on("response", (response) => response.status() >= 400 && say(`${response.status()} from ${response.url().slice(0, 120)}`))
	return { page, quiet, notes, say, strained: () => strained }
}

/** Open the screen in the mode asked for, and run its steps. */
async function reach(run, shot, { page, quiet, say }, { at = {}, reloaded = () => {}, onStep = () => {} } = {}) {
	const { config, base } = run
	const { screen, size, mode } = shot
	let whole = true
	const rest = async () => {
		if ((await quiet(250, whole ? 8000 : 1500)) || !whole) return
		const waiting = quiet.waiting()
		if (waiting.length) say(`still waiting for ${waiting.slice(0, 2).join(" and ")}${waiting.length > 2 ? ` and ${waiting.length - 2} more` : ""} after 8s, and taken without it`)
	}
	at.doing = `opening ${screen.path}`
	await page.focus().catch(() => {})
	await page.before(SEED_SOURCE(mode, { ...config.storage, ...screen.storage }, run.modeKey))
	try {
		await page.load(/^[a-z]+:/i.test(screen.path) ? screen.path : `${base.replace(/\/$/, "")}/${screen.path.replace(/^\//, "")}`, LOAD_LIMIT)
	} catch (error) {
		// Drawn, with one file that never arrives, is still a page to look at. Nothing drawn is not.
		const drawn = /timeout/i.test(`${error.name} ${error.message}`) && (await Promise.race([page.evaluate("document.readyState !== 'loading' && document.body?.childElementCount > 0"), pause(3000)]).catch(() => false))
		const waiting = quiet.waiting()
		const missing = waiting.length ? `, still waiting for ${waiting.slice(0, 2).join(" and ")}` : ""
		if (!drawn) throw new StepError(`open ${screen.path}: ${/timeout/i.test(error.message) ? `nothing had loaded after ${LOAD_LIMIT / 1000}s${missing}` : error.message.split("\n")[0]}`)
		whole = false
		say(`the page never finished loading (${LOAD_LIMIT / 1000}s${missing}), and was taken as it stood`)
	}
	await rest()
	at.doing = "checking its color mode"
	let found = await page.evaluate(MODE_CHECK_SOURCE(mode))
	for (const key of found.likely ?? []) {
		const before = await page.evaluate(STORE_SOURCE(key, mode))
		reloaded()
		await page.raw.reload({ waitUntil: "load", timeout: 45000 })
		await quiet(250, 8000)
		if ((await page.evaluate(MODE_CHECK_SOURCE(mode))).ok) {
			found = { ok: true, key }
			break
		}
		await page.evaluate(STORE_SOURCE(key, before))
	}
	if (found.key) run.modeKey ??= found.key
	if (!found.ok) {
		await page.evaluate(MODE_SOURCE(mode))
		say(`no stored color preference turned this page ${mode}, so the class was set on <html>. If the app stores it under a key of its own, add "storage": { "<key>": "{mode}" }`)
	}
	await page.evaluate(SETTLE_SOURCE)

	for (const [i, step] of (screen.steps ?? []).entries()) {
		if (step.on && step.on !== size.name) continue
		at.doing = `on step ${i + 1}, ${describeStep(step)}`
		onStep(`step ${i + 1}, ${describeStep(step)}`)
		try {
			await runStep(page, step, shot, config.timeout ?? 5000)
			await quiet(80, 5000)
			await page.evaluate(SETTLE_SOURCE)
		} catch (error) {
			const picture = await page.frame().catch(() => null)
			const hint = step === shot.checkpoint ? " Expected one visible result with an exact match." : ""
			throw Object.assign(new StepError(`step ${i + 1}, ${describeStep(step)}: ${error.message.split("\n")[0]}${hint}`), { picture })
		}
	}
	at.doing = "taking the picture"
	return found
}

async function photograph(run, shot, opened, at) {
	const { config } = run
	const { screen, size, mode } = shot
	const motion = run.motion || (screen.motion ?? config.motion ?? false)
	const open = await openPage(run, shot, motion)
	const { page, quiet, notes, say } = open
	opened(page)
	try {
		const found = await reach(run, shot, open, { at })

		// A dialog or menu sits in the window, so it is taken in the window it opened in.
		const overlay = await page.evaluate(`${OVERLAY}.length > 0`)
		const full = screen.fullPage ?? (overlay ? false : (config.fullPage ?? true))
		let native = false
		if (full) {
			native = !(await growToFit(page, size)).fits
			await quiet(100, 5000)
		}
		const take = () => (native ? page.raw.screenshot({ fullPage: true }) : page.frame())
		let result
		for (let attempt = 0; attempt < 2; attempt++) {
			await page.evaluate(SETTLE_SOURCE)
			let { shot: picture, steady } = await steadyShot(page, take, !motion)
			// A route that arrived late made the page taller after it was measured.
			for (let i = 0; full && !native && i < 3 && (await page.evaluate(HEIGHT_SOURCE)) > (await page.evaluate("innerHeight")) + 1; i++) {
				native = !(await growToFit(page, size)).fits
				;({ shot: picture, steady } = await steadyShot(page, take, !motion))
			}
			const drawn = await page.evaluate(DRAWN_SOURCE)
			// A transient confirmation can disappear between the wait and the still.
			if (shot.checkpoint) {
				try {
					await find(page, shot.checkpoint.waitFor, 0, { point: false, checkpoint: true })
				} catch (error) {
					throw Object.assign(new StepError(`At capture, ${describeStep(shot.checkpoint)}: ${error.message}`), { picture })
				}
			}
			const read = await run.lab.evaluate(READ_SOURCE(picture.toString("base64"), native ? [] : drawn.boxes, size.width, size.touch ? 360 : 680))
			const suspect = [...drawn.problems, ...read.empty.map((what) => `${what} is one flat color`)]
			if (read.blank) suspect.push("the whole picture is one flat color")
			if (!found.ok && drawn.dark !== (mode === "dark")) suspect.push(`asked for ${mode}, and the page went back to ${drawn.dark ? "dark" : "light"}`)
			result = { picture, read, suspect, steady, sideways: drawn.sideways }
			if (!suspect.length) break
			if (attempt === 0) {
				// A nudge to the window makes every chart measure itself again.
				const height = await page.evaluate("innerHeight")
				await page.resize({ width: size.width - 1, height })
				await pause(150)
				await page.resize({ width: size.width, height })
				await pause(400)
			}
		}
		// Measure the state reached by the steps, including portaled surfaces.
		// Design findings are stable across retries. Attach them after browser retries.
		result.controls = await page.evaluate(CONTROL_SOURCE)
		if (!result.steady && !motion) say("still changing when it was taken")
		if (result.sideways > 0) say(`the page scrolls sideways by ${result.sideways}px`)
		return { ...result, notes, full, motion: motion ? "full" : "reduced", strained: open.strained() }
	} catch (error) {
		return { failed: error instanceof StepError ? error.message : `the browser said: ${error.message.split("\n")[0]}`, picture: error.picture ?? null, notes, strained: open.strained() }
	}
}

/* ── The index and the contact sheets: every screen at once. ─────────────── */

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const PAGE_CSS = "*{box-sizing:border-box}body{margin:0;padding:16px;background:#8a8a8a;color:#111;font:13px/18px system-ui,sans-serif}h1{font-size:18px;line-height:24px;margin:0 0 12px}h2{font-size:15px;line-height:20px;margin:24px 0 8px}.g{display:grid;gap:14px;align-items:start}figure{margin:0;min-width:0}figcaption{margin-bottom:4px;overflow-wrap:anywhere}a{color:inherit}.f{display:block;overflow:hidden}.f img{display:block;width:100%}.bad{outline:4px solid #c00}.bad+p,.n{margin:4px 0 0;color:#7a0000;font-weight:600}"

const tile = (entry, src, max) => `<figure><figcaption><b>${escape(entry.screen)}</b> ${entry.mode}${entry.note ? `. ${escape(entry.note)}` : ""}</figcaption><a class="f${entry.suspect?.length ? " bad" : ""}" style="max-height:${max}px" href="${escape(entry.file)}"><img alt="" src="${src}"></a>${entry.suspect?.length ? `<p>Suspect: ${escape(entry.suspect.join("; "))}</p>` : ""}</figure>`

async function writeSheets(run, dir, entries, failed) {
	for (const file of readdirSync(dir)) if (/^contact-sheet-[\w-]+\.png$/.test(file)) rmSync(join(dir, file))
	const groups = run.sizes.map((size) => ({ size, entries: entries.filter((entry) => entry.size === size.name) })).filter((group) => group.entries.length)
	const thumb = (entry) => join(dir, "thumbs", entry.file.replace(/\.png$/, ".webp"))
	const sheets = []
	for (const { size, entries: list } of groups) {
		const [columns, rows, max] = size.touch ? [8, 3, 620] : [4, 4, 560]
		const per = columns * rows
		for (let i = 0; i < list.length; i += per) {
			const file = `contact-sheet-${size.name}${list.length > per ? `-${i / per + 1}` : ""}.png`
			const tiles = list.slice(i, i + per).map((entry) => tile(entry, existsSync(thumb(entry)) ? `data:image/webp;base64,${readFileSync(thumb(entry)).toString("base64")}` : "", max))
			await run.sheet.raw.setContent(`<!doctype html><style>${PAGE_CSS}.f{background:#fff}</style><div class="g" style="grid-template-columns:repeat(${Math.min(columns, tiles.length)},1fr)">${tiles.join("")}</div>`)
			await run.sheet.evaluate(`Promise.all([...document.images].map((image) => image.decode().catch(() => {}))).then(() => true)`)
			await run.sheet.screenshot(join(dir, file))
			sheets.push(file)
		}
	}
	const section = ({ size, entries: list }) => `<h2>${size.name}, ${size.width}px</h2><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(${size.touch ? 190 : 340}px,1fr))">${list.map((entry) => tile(entry, `thumbs/${entry.file.replace(/\.png$/, ".webp")}`, size.touch ? 700 : 620)).join("")}</div>`
	const missing = failed.length ? `<h2>Not captured</h2>${failed.map((entry) => `<p class="n">${escape(entry.file)}: ${escape(entry.reason)}</p>`).join("")}` : ""
	writeFileSync(join(dir, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Captures</title><style>${PAGE_CSS}</style><h1>${entries.length} captures</h1>${missing}${groups.map(section).join("")}</html>\n`)
	return sheets
}

/* ── The run. ────────────────────────────────────────────────────────────── */

/** The folder to serve, or the address of the running app. */
function whereIs(config, options) {
	const folder = options.base ? null : (options.serve ?? config.serve)
	const address = options.base ?? (options.serve ? null : config.base)
	if (!folder && !address) throw configError("Nothing to open: the file names no base.", ["sable capture --base http://localhost:5173", "sable capture --serve dist"])
	if (!folder && !/^(https?|file):/i.test(address)) throw configError(`The base "${address}" is not an address. Start it with http://.`)
	return { folder, address }
}

async function answers(address) {
	if (!/^https?:/i.test(address ?? "")) return
	await fetch(address, { signal: AbortSignal.timeout(20_000) }).catch(() => {
		throw Object.assign(new Error(`Nothing is answering at ${address}.`), { code: "ERR_CAPTURE_BASE", suggestions: ["Start the app, or pass --base with its address", "Or build it and run sable capture --serve dist"] })
	})
}

/** The product's own sizes from .sable/inspect.json, for a file that names none. */
function declaredSizes(root, config) {
	const declared = config?.widths === undefined ? readSizes(root) : null
	return declared?.widths.map((width, i) => ({ width, ...(declared.heights[i] ? { height: declared.heights[i] } : {}) }))
}

export async function capture(root, config, options = {}) {
	const started = Date.now()
	const declared = declaredSizes(root, config)
	const plan = planCaptures(config, { ...options, declared })
	const everything = options.only?.length || options.widths || options.mode ? planCaptures(config, { declared }).shots : plan.shots
	const { folder, address } = whereIs(config, options)
	const out = options.out ?? config.out ?? DEFAULT_OUT
	const dir = resolve(root, out)
	const shown = (file) => join(out, file).split("\\").join("/")
	const site = folder ? await serveFolder(resolve(root, folder)) : null
	let browser
	try {
		// One clear answer, rather than the same refusal once for every screen.
		await answers(address)
		browser = await openBrowser(root)
		mkdirSync(join(dir, "thumbs"), { recursive: true })
		const run = { config, browser, base: site?.base ?? address, motion: options.motion, modeKey: null, sizes: plan.sizes, lab: await browser.page({ width: 200, height: 200 }), sheet: await browser.page({ width: 1440, height: 900 }) }
		const results = new Map()
		// A folder served from here keeps up with four pages. Somebody's dev server may not, so it is asked for two.
		const jobs = options.jobs ?? Math.min(site ? 4 : 2, Math.max(1, availableParallelism() >> 1))
		let lanes = jobs
		const queue = [...plan.shots]
		const later = []
		const doubtful = (result) => result.suspect?.length || result.strained || /^(the browser said|open )/.test(result.failed ?? "")
		const worker = async (lane) => {
			while (lane < lanes && queue.length) {
				const shot = queue.shift()
				let result = await takeOne(run, shot)
				if (result.strained && jobs > 1) {
					// The server dropped requests: go on with one page, and take this one again when the others are done.
					lanes = 1
					later.push(shot)
					results.set(shot.id, result)
					continue
				}
				// Once more from a fresh page: most blank charts and dropped connections do not happen twice.
				if (doubtful(result)) {
					if (result.strained) await pause(1000)
					result = await takeOne(run, shot)
				}
				results.set(shot.id, result)
			}
		}
		await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, (_, lane) => worker(lane)))
		for (const shot of later) {
			await pause(500)
			results.set(shot.id, await takeOne(run, shot))
		}

		let previous = []
		try {
			previous = JSON.parse(readFileSync(join(dir, "captures.json"), "utf8")).captures.filter((entry) => entry.screen)
		} catch {
			/* The first run here. */
		}
		const hashes = new Map()
		const taken = []
		const failed = []
		// Only pictures: --out may be a folder that already had a "failed" of its own.
		const refused = join(dir, "failed")
		if (existsSync(refused)) for (const file of readdirSync(refused)) if (file.endsWith(".png")) rmSync(join(refused, file), { force: true })
		for (const { id, screen, size, mode } of plan.shots) {
			const file = `${id}.png`
			const { failed: reason, picture, read, suspect, notes, full, motion } = results.get(id)
			if (reason) {
				// The last run's picture would pass for this one, so it goes.
				rmSync(join(dir, file), { force: true })
				if (picture) {
					mkdirSync(join(dir, "failed"), { recursive: true })
					writeFileSync(join(dir, "failed", file), picture)
				}
				failed.push({ file, screen: screen.name, size: size.name, mode, reason, ...(picture ? { stoppedAt: shown(`failed/${file}`) } : {}), notes })
				continue
			}
			for (const { check, detail } of results.get(id).controls) suspect.push(check + ": " + detail)
			const sha256 = createHash("sha256").update(picture).digest("hex")
			const twin = hashes.get(sha256)
			if (twin && (screen.steps?.length || config.requiredStates?.includes(screen.name))) suspect.push(`the same picture as ${twin}, so its steps may have changed nothing`)
			else if (!twin) hashes.set(sha256, id)
			const before = existsSync(join(dir, file)) ? readFileSync(join(dir, file)) : null
			const changed = before ? !before.equals(picture) && (await run.lab.evaluate(DIFFER_SOURCE(before.toString("base64"), picture.toString("base64"))).catch(() => true)) : null
			writeFileSync(join(dir, file), picture)
			writeFileSync(join(dir, "thumbs", `${id}.webp`), Buffer.from(read.thumb, "base64"))
			taken.push({
				file, screen: screen.name, path: screen.path, size: size.name, width: size.width, height: size.height, mode, motion, sha256,
				what: `${screen.name}${screen.note ? ` (${screen.note})` : ""}, ${size.width}px, ${mode}, ${full ? "full page" : "one window"}`,
				...(screen.note ? { note: screen.note } : {}), changed, ...(suspect.length ? { suspect } : {}), ...(notes.length ? { notes } : {}),
			})
		}
		// A retake of one screen keeps the rest of the set in the index.
		const now = new Set(plan.shots.map((shot) => shot.id))
		const kept = new Map([...previous.filter((entry) => !now.has(entry.file.replace(/\.png$/, "")) && existsSync(join(dir, entry.file))), ...taken].map((entry) => [entry.file, entry]))
		const order = [...new Set([...everything, ...plan.shots].map((shot) => `${shot.id}.png`))]
		const captures = order.map((file) => kept.get(file)).filter(Boolean)
		const stale = previous.filter((entry) => !order.includes(entry.file) && existsSync(join(dir, entry.file))).map((entry) => shown(entry.file))
		const sheets = await writeSheets(run, dir, captures, failed)
		writeFileSync(join(dir, "captures.json"), `${JSON.stringify({ captures, ...(failed.length ? { failed } : {}) }, null, "\t")}\n`)
		return { out: out.split("\\").join("/"), seconds: Math.round((Date.now() - started) / 100) / 10, captures: taken.map((entry) => ({ ...entry, file: shown(entry.file) })), failed, stale, index: shown("index.html"), sheets: sheets.map(shown), browser: browser.note, jobs, ...(later.length ? { slowed: { retaken: later.map((shot) => shot.id) } } : {}) }
	} finally {
		await browser?.close()
		site?.close()
	}
}

export function renderRun(result) {
	const suspect = result.captures.filter((entry) => entry.suspect)
	const changed = result.captures.filter((entry) => entry.changed)
	const again = result.captures.filter((entry) => entry.changed !== null)
	const lines = [`sable capture: ${result.captures.length} captured, ${suspect.length} suspect, ${result.failed.length} failed, in ${result.seconds}s.`]
	if (result.failed.length) lines.push("", "Failed. No picture was kept:", ...result.failed.flatMap((entry) => [`  ${entry.file.replace(/\.png$/, "")}: ${entry.reason}`, ...(entry.stoppedAt ? [`    where it stopped: ${entry.stoppedAt}`] : [])]))
	if (suspect.length) lines.push("", "Suspect. Check these captures before review:", ...suspect.map((entry) => `  ${entry.file}: ${entry.suspect.join("; ")}`))
	if (result.slowed) lines.push("", `The server dropped requests with ${result.jobs} pages open, so the rest were taken one at a time and ${result.slowed.retaken.length} again. Next time: --jobs 1.`)
	const notes = new Map()
	for (const entry of [...result.captures, ...result.failed]) for (const note of entry.notes ?? []) notes.set(note, [...(notes.get(note) ?? []), `${entry.screen} ${entry.size} ${entry.mode}`])
	if (notes.size) lines.push("", "Noticed on the way:", ...[...notes].slice(0, 12).map(([note, where]) => `  ${note} (${where.slice(0, 3).join(", ")}${where.length > 3 ? ` and ${where.length - 3} more` : ""})`), ...(notes.size > 12 ? [`  and ${notes.size - 12} more, in captures.json`] : []))
	if (again.length) lines.push("", changed.length ? `Changed since the last run (${changed.length} of ${again.length}): ${changed.slice(0, 20).map((entry) => entry.file.split("/").at(-1).replace(/\.png$/, "")).join(", ")}${changed.length > 20 ? ` and ${changed.length - 20} more` : ""}` : `Nothing changed since the last run (${again.length} retaken).`)
	if (result.stale.length) lines.push("", `No longer in the file, and still in the folder: ${result.stale.join(", ")}`)
	lines.push("", `Every screen at once: ${[...result.sheets, result.index].join(", ")}`)
	if (result.captures.length) lines.push("Look at them before handing them on. A capture shows a screen; it does not approve one: sable docs design-critique.")
	if (result.browser) lines.push(result.browser)
	return lines.join("\n")
}

/* ── A recording: what a still cannot show. ──────────────────────────────── */

/** Before the app runs: when each frame began, to find the ones that took long. */
const FRAMES_SOURCE = `(() => {
	const gaps = []
	let last
	const tick = (now) => { if (last !== undefined && now - last > 34 && !document.hidden) gaps.push([Math.round(performance.timeOrigin + last), Math.round(now - last)]); last = now; requestAnimationFrame(tick) }
	requestAnimationFrame(tick)
	Object.defineProperty(window, Symbol.for("sable.capture.gaps"), { value: gaps })
})()`

/** In a blank page: keep a small copy of the frame, and say how much of it differs from the one before. */
const TAKE_FRAME_SOURCE = (data) => `(async () => {
	const kept = (window.kept ??= [])
	const image = new Image()
	image.src = "data:image/jpeg;base64,${data}"
	await image.decode()
	const canvas = document.createElement("canvas")
	canvas.width = 320; canvas.height = Math.max(1, Math.round((image.height / image.width) * 320))
	const ctx = canvas.getContext("2d", { willReadFrequently: true })
	ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
	const now = ctx.getImageData(0, 0, canvas.width, canvas.height).data
	const before = kept.at(-1)
	kept.push(now)
	if (!before || before.length !== now.length) return 0
	let changed = 0
	for (let i = 0; i < now.length; i += 4) if (Math.max(Math.abs(now[i] - before[i]), Math.abs(now[i + 1] - before[i + 1]), Math.abs(now[i + 2] - before[i + 2])) > 20) changed++
	return changed / (now.length / 4)
})()`

/**
 * A flicker is a change that is taken back: a pixel that leaves its colour and
 * returns to it within a fifth of a second. A fade and content
 * arriving go somewhere, so they do not count. Something large that sweeps
 * across does, so this is a place to look and not a verdict.
 */
const FLICKER_SOURCE = (times) => `(() => {
	const kept = window.kept ?? []
	const times = ${JSON.stringify(times)}
	const far = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
	const found = []
	for (let i = 1; i < kept.length - 1; i++) {
		let best = null
		for (let j = i + 1; j < kept.length && times[j] - times[i] <= 200; j++) {
			const [a, b, c] = [kept[i - 1], kept[i], kept[j]]
			if (a.length !== b.length || b.length !== c.length) break
			let share = 0
			for (let k = 0; k < b.length; k += 4) if (far(a, b, k) > 20 && far(b, c, k) > 20 && far(a, c, k) < 10) share++
			share /= b.length / 4
			if (share > (best?.share ?? 0)) best = { frame: i, back: j, share }
		}
		if (best && best.share >= 0.005) found.push(best)
	}
	window.kept = []
	return found
})()`

const MAX_FRAMES = 600

/** Film one screen as it loads and runs its steps, and measure what a still misses. */
export async function record(root, config, name, options = {}) {
	// Git Bash turns a leading / into its own folder before the command sees it.
	name = name.replace(/^[A-Z]:\/(?:Program Files\/)?Git(?=\/)/i, "")
	// A path on its own needs no captures file: sable capture --record / --base http://localhost:5173
	const adHoc = /^(\/|https?:)/i.test(name)
	const file = adHoc ? { ...config, requiredStates: undefined, screens: [{ name: (name.replace(/^https?:\/\/[^/]+/i, "").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "") || "page").slice(0, 60), path: name }] } : config
	const plan = planCaptures(file, { only: adHoc ? undefined : [name], widths: options.widths, mode: options.mode, declared: declaredSizes(root, file) })
	// One film unless sizes were asked for: it is watched, and more of them are not watched better.
	const shots = options.widths ? plan.shots.filter((shot) => shot.mode === plan.shots[0].mode) : plan.shots.slice(0, 1)
	const place = /^https?:/i.test(name) ? { folder: null, address: name } : whereIs(file, options)
	const out = options.out ?? file.out ?? DEFAULT_OUT
	const site = place.folder ? await serveFolder(resolve(root, place.folder)) : null
	let browser
	try {
		await answers(place.address)
		browser = await openBrowser(root)
		const run = { config: file, browser, base: site?.base ?? place.address, modeKey: null }
		const recordings = []
		for (const shot of shots) recordings.push(await film(run, shot, root, join(out, "recordings", shot.id)))
		return { recordings, browser: browser.note }
	} finally {
		await browser?.close()
		site?.close()
	}
}

async function film(run, shot, root, folder) {
	const dir = resolve(root, folder)
	const shown = (file) => join(folder, file).split("\\").join("/")
	const open = await openPage(run, shot, true)
	const { page, notes } = open
	const frames = []
	const marks = []
	let dropped = 0
	await page.front?.()
	const session = await page.cdp()
	session.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
		if (frames.length < MAX_FRAMES) frames.push({ data, time: (metadata.timestamp ?? Date.now() / 1000) * 1000 })
		else dropped++
		session.send("Page.screencastFrameAck", { sessionId }).catch(() => {})
	})
	await page.before(FRAMES_SOURCE)
	await session.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: 1600, maxHeight: 1600, everyNthFrame: 1 })
	const began = Date.now()
	let failed = null
	try {
		// Opened a second time to find its colour mode, the page starts again, and so does the film.
		await reach(run, shot, open, { reloaded: () => frames.splice(0), onStep: (text) => marks.push({ time: Date.now(), text }) })
	} catch (error) {
		failed = error.message.split("\n")[0]
	}
	// What the last step set going: a hand-over from a picture to the live thing comes after the page looks ready.
	await pause(1500)
	const gaps = await page.evaluate(`window[Symbol.for("sable.capture.gaps")] ?? []`).catch(() => [])
	await session.send("Page.stopScreencast").catch(() => {})
	await page.close()
	const start = frames[0]?.time ?? began
	if (!frames.length) return { id: shot.id, failed: failed ?? "the browser sent no frames", frames: 0, notes }

	rmSync(dir, { recursive: true, force: true })
	mkdirSync(dir, { recursive: true })
	const lab = await run.browser.page({ width: 200, height: 200 })
	const list = []
	for (const [i, frame] of frames.entries()) {
		const at = Math.round(frame.time - start)
		const file = `${String(i + 1).padStart(4, "0")}-${at}ms.jpg`
		writeFileSync(join(dir, file), Buffer.from(frame.data, "base64"))
		list.push({ file, at, changed: Math.round((await lab.evaluate(TAKE_FRAME_SOURCE(frame.data))) * 10000) / 10000 })
	}
	const raw = await lab.evaluate(FLICKER_SOURCE(list.map((frame) => frame.at)))
	await lab.close()
	// Neighbouring frames of one flicker are one flicker, kept at its worst.
	const flickers = []
	for (const hit of raw) {
		const last = flickers.at(-1)
		const next = { at: list[hit.frame].at, ms: list[hit.back].at - list[hit.frame].at, share: Math.round(hit.share * 1000) / 1000, frame: list[hit.frame].file }
		if (last && next.at - last.at < 200) {
			if (next.share > last.share) flickers[flickers.length - 1] = next
		} else flickers.push(next)
	}
	const jump = list.slice(1).reduce((most, frame) => (frame.changed > (most?.changed ?? 0) ? frame : most), null)
	const longest = gaps.map(([time, ms]) => ({ at: Math.max(0, Math.round(time - start)), ms })).reduce((most, gap) => (gap.ms > (most?.ms ?? 0) ? gap : most), null)

	// The strip shows the worst flicker frame by frame, or else the whole film in even steps.
	const worst = flickers.reduce((most, flicker) => (flicker.share > (most?.share ?? 0) ? flicker : most), null)
	const centre = worst ? list.findIndex((frame) => frame.file === worst.frame) : -1
	const picks = worst ? list.slice(Math.max(0, centre - 4), centre + 8) : list.filter((_, i) => list.length <= 12 || i % Math.ceil(list.length / 12) === 0 || i === list.length - 1)
	const sheet = await run.browser.page({ width: 1440, height: 900 })
	const figures = picks.map((frame) => `<figure><figcaption>${frame.at}ms, ${Math.round(frame.changed * 1000) / 10}% changed</figcaption><img alt="" style="display:block;width:100%" src="data:image/jpeg;base64,${readFileSync(join(dir, frame.file)).toString("base64")}"></figure>`)
	await sheet.raw.setContent(`<!doctype html><style>${PAGE_CSS}</style><div class="g" style="grid-template-columns:repeat(4,1fr)">${figures.join("")}</div>`)
	await sheet.evaluate(`Promise.all([...document.images].map((image) => image.decode().catch(() => {}))).then(() => true)`)
	await sheet.screenshot(join(dir, "strip.png"))
	await sheet.close()

	const result = {
		id: shot.id,
		width: shot.size.width,
		mode: shot.mode,
		dir: folder.split("\\").join("/"),
		strip: shown("strip.png"),
		frames: list.length,
		ms: list.at(-1).at,
		flickers,
		largestChange: jump && { at: jump.at, share: jump.changed, frame: jump.file },
		longestFrame: longest,
		steps: marks.map(({ time, text }) => ({ at: Math.max(0, Math.round(time - start)), text })),
		...(dropped ? { dropped } : {}),
		...(failed ? { failed } : {}),
		notes,
	}
	writeFileSync(join(dir, "recording.json"), `${JSON.stringify({ ...result, timeline: list }, null, "\t")}\n`)
	return result
}

export function renderRecordings({ recordings, browser }) {
	const lines = []
	const percent = (share) => `${Math.round(share * 1000) / 10}%`
	for (const film of recordings) {
		lines.push(`sable capture --record: ${film.id}, ${film.frames} frames${film.ms !== undefined ? ` over ${(film.ms / 1000).toFixed(1)}s` : ""}.`)
		if (film.failed) lines.push(`  Stopped: ${film.failed}`)
		if (!film.frames) continue
		for (const step of film.steps) lines.push(`  ${step.at}ms  ${step.text}`)
		lines.push(
			film.flickers.length ? `  Possible flicker: ${film.flickers.length}. ${film.flickers.slice(0, 5).map((f) => `at ${f.at}ms ${percent(f.share)} of the picture changed and changed back within ${f.ms}ms (${f.frame})`).join("; ")}. Something large passing across reads the same, so look at the strip.` : "  Flicker: none measured (nothing changed and changed back within 200ms).",
			`  Largest change between two frames: ${film.largestChange ? `${percent(film.largestChange.share)} at ${film.largestChange.at}ms (${film.largestChange.frame})` : "none large enough to see as a step"}.`,
			`  Longest frame: ${film.longestFrame ? `${film.longestFrame.ms}ms, at ${film.longestFrame.at}ms. Recording slows a page a little, so compare two recordings rather than trust one` : "none over 34ms"}.`,
			`  Look at: ${film.strip}, and every frame in ${film.dir}.`,
			...(film.dropped ? [`  Only the first ${film.frames} frames were kept; ${film.dropped} came after.`] : []),
			...film.notes.slice(0, 6).map((note) => `  Noticed: ${note}`),
			"",
		)
	}
	if (browser) lines.push(browser)
	lines.push("A frame is recorded when the picture changes, so a pause between two frames is stillness, not a stall.")
	return lines.join("\n")
}

/* ── CLI ─────────────────────────────────────────────────────────────────── */
const FLAGS = {
	values: ["--base", "--serve", "--out", "--only", "--mode", "--widths", "--jobs", "--record"],
	switches: ["--template", "--motion", "--strict", "--json"],
	repeat: ["--only"],
	suggestions: ["sable capture --help"],
}

export function parseOptions(argv) {
	const { flags, positional } = parseArgs(argv, FLAGS)
	const only = (flags.get("--only") ?? []).flatMap((value) => value.split(",").map((name) => name.trim()).filter(Boolean))
	const bad = (message) => Object.assign(new Error(message), { code: "ERR_BAD_FLAG", suggestions: FLAGS.suggestions })
	const widths = flags.get("--widths")?.split(",").map((value) => Number(value.trim()))
	if (widths && !widths.every(isSize)) throw bad("--widths takes viewport widths in px, e.g. 1440,390.")
	const mode = flags.get("--mode")
	if (mode !== undefined && !MODES.includes(mode) && mode !== "both") throw bad("--mode is light, dark or both.")
	const jobs = flags.has("--jobs") ? Number(flags.get("--jobs")) : undefined
	if (jobs !== undefined && !(Number.isInteger(jobs) && jobs >= 1 && jobs <= 16)) throw bad("--jobs is a whole number from 1 to 16.")
	if (flags.has("--base") && flags.has("--serve")) throw bad("Pass --base or --serve, not both.")
	if (flags.has("--strict") && flags.has("--record")) throw bad("--strict checks the full set of stills. Run --record separately for motion.")
	return { flags, file: positional[0], options: { base: flags.get("--base"), serve: flags.get("--serve"), out: flags.get("--out"), only, mode: mode === "both" ? undefined : mode, widths, jobs, strict: flags.has("--strict"), motion: flags.has("--motion"), record: flags.get("--record") } }
}

async function main() {
	const root = process.cwd()
	const { flags, file, options } = parseOptions(process.argv.slice(2))
	const json = flags.has("--json")
	const emit = (type, data, text) => process.stdout.write(json ? `${JSON.stringify({ type, data }, null, 1)}\n` : `${text}\n`)
	if (flags.has("--template")) return emit("capture.template", TEMPLATE, JSON.stringify(TEMPLATE, null, "\t"))
	if (options.record) {
		const loose = /^(\/|https?:|[A-Z]:\/)/i.test(options.record)
		// A path needs no captures file, and uses the one that is there for its base and storage.
		const config = await readFile(root, file).catch((error) => {
			if (loose && !file && /^No captures file/.test(error.message)) return {}
			throw error
		})
		const result = await record(root, config, options.record, options)
		emit("capture.recording", result, renderRecordings(result))
		if (result.recordings.some((film) => film.failed)) process.exitCode = 1
		return
	}
	const result = await capture(root, await readFile(root, file), options)
	emit("capture", result, renderRun(result))
	if (result.failed.length || (flags.has("--strict") && result.captures.some((entry) => entry.suspect))) process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		const code = error.code && String(error.code).startsWith("ERR_") ? error.code : "ERR_CAPTURE"
		process.stderr.write(`${JSON.stringify({ type: "error", code, message: error.message, suggestions: error.suggestions ?? ["sable capture --help"] })}\n`)
		process.exitCode = 1
	})
}
