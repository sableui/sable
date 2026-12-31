/** Rendered controls are reviewed inside their own surface, including portaled sheets.
 * The same function travels inside inspect --probe and runs after capture's steps.
 * Keep it self-contained. The probe observes the page without activating controls. */
export const CONTROL_CHECKS = [
	{ id: "icon-meaning", title: "One icon has different effects", why: "A person following a repeated symbol expects the same kind of action each time.", question: "Can each effect have its own symbol or visible label?" },
	{ id: "control-column", title: "Controls miss a shared column", why: "A shifting action or text edge makes it harder to follow a list and aim at the right row.", question: "Can the header, fields and rows share a grid with one text edge and centered actions?" },
	{ id: "destructive-affordance", title: "Removal looks like dismissal", why: "Closing a surface leaves data intact. The same cue for deleting data makes the consequence hard to predict.", question: "Can you name the destructive action or give it a distinct icon?" },
]

export function inspectControls() {
	const findings = []
	const surface = "[data-sable-surface], dialog, [role=dialog], [role=alertdialog], [role=menu], [role=region], section[aria-label], section[aria-labelledby], aside, main"
	const row = "li, tr, [role=row], [role=listitem]"
	const groups = new Map()
	const shown = (el) => {
		if (el.closest("[hidden], [inert], [aria-hidden=true]")) return false
		if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
		const r = el.getBoundingClientRect()
		if (!r.width || !r.height || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false
		// An offscreen row below the fold of a scrollable sheet is still in the DOM.
		for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
			const style = getComputedStyle(p)
			if (style.overflowX === "visible" && style.overflowY === "visible") continue
			const box = p.getBoundingClientRect()
			if (style.overflowY !== "visible" && (r.bottom <= box.top || r.top >= box.bottom)) return false
			if (style.overflowX !== "visible" && (r.right <= box.left || r.left >= box.right)) return false
		}
		return true
	}
	const nameOf = (el) => {
		const ids = el.getAttribute("aria-labelledby")?.trim().split(/\s+/) ?? []
		return (ids.map((id) => document.getElementById(id)?.textContent).join(" ").trim() ||
			el.getAttribute("aria-label") || el.title || el.querySelector("svg[aria-label]")?.getAttribute("aria-label") ||
			el.querySelector("svg title")?.textContent || el.innerText || "").trim()
	}
	// A screen-reader label names the action but leaves the sighted user with
	// only the glyph. Conversely, a hidden responsive icon is not on screen.
	const painted = (el) => {
		const box = el.getBoundingClientRect()
		return box.width > 1 && box.height > 1 && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
	}
	const visibleLabel = (el) => {
		const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
		let text = ""
		for (let node = walk.nextNode(); node; node = walk.nextNode()) {
			if (!node.textContent.trim() || node.parentElement.closest("svg")) continue
			let parent = node.parentElement
			while (parent !== el && (painted(parent) || getComputedStyle(parent).display === "contents")) parent = parent.parentElement
			if (parent === el) text += node.textContent
		}
		return text.trim()
	}
	// Compare verbs, never the individual filenames, stop names or row numbers.
	const intentOf = (el, name) => {
		const explicit = el.getAttribute("data-sable-intent")?.trim()
		if (explicit) return explicit
		const verb = name.toLowerCase().match(/^[a-z]+/)?.[0]
		if (/^(close|dismiss|cancel)$/.test(verb)) return "dismiss"
		if (/^(delete|remove|trash|erase|discard)$/.test(verb)) return "remove"
		if (/^(edit|change|rename)$/.test(verb)) return "edit"
		if (/^(add|create|new)$/.test(verb)) return "add"
		if (/^(save|download|share|copy|clear|reset|search|open|back|more|expand|collapse|filter|refresh)$/.test(verb)) return verb
	}
	const shape = (svg) => Array.from(svg.querySelectorAll("path,use,line,polyline,polygon,circle,ellipse,rect"), (node) =>
		[node.localName, ...Array.from(node.attributes).filter((a) => /^(d|points|href|xlink:href|[xy][12]?|c[xy]|r[xy]?|width|height|transform)$/.test(a.name))
			.map((a) => a.name + "=" + a.value.replace(/[\s,]+/g, " ").trim()).sort()].join(" ")).join("|")
	const center = (r) => (r.left + r.right) / 2
	const label = (names) => names.map((n) => '"' + n.slice(0, 54) + '"').join(", ")
	for (const el of document.querySelectorAll("button, [role=button], a[href], [role=menuitem], [data-sable-column]")) {
		if (!shown(el)) continue
		const scope = el.closest(surface) ?? document.body
		if (!groups.has(scope)) groups.set(scope, { actions: [], columns: new Map() })
		const { actions, columns } = groups.get(scope)
		const box = el.getBoundingClientRect()
		const column = el.dataset.sableColumn
		if (column) {
			if (!columns.has(column)) columns.set(column, [])
			const x = el.dataset.sableAlign === "center" ? center(box) : getComputedStyle(el).direction === "rtl" ? box.right : box.left
			columns.get(column).push({ el, x })
		}
		const svg = Array.from(el.querySelectorAll("svg")).findLast(painted)
		const text = svg ? visibleLabel(el) : (el.innerText ?? el.textContent ?? "").trim()
		const cross = /^[×✕✖⨯x]$/i.test(text)
		if (!svg && !cross) continue
		const name = nameOf(el)
		const intent = intentOf(el, name)
		const only = !text || cross
		const icon = cross ? "cross" : shape(svg)
		const glyph = svg?.getBoundingClientRect()
		const x = glyph?.width ? center(glyph) : center(box)
		actions.push({ el, x, box, name, intent, only, icon, item: el.closest(row),
			cross: cross || /^(x|xmark|close|cross|times)$/i.test(svg?.getAttribute("data-icon") ?? "") })
	}
	for (const [scope, { actions, columns }] of groups) {
		const seen = new Map()
		const report = (check, el, detail) => {
			const existing = seen.get(check)
			if (existing) {
				if (!existing.detail.includes(detail) && existing.detail.length < 220) existing.detail += ". " + detail
				return
			}
			const finding = { check, el, detail }
			seen.set(check, finding)
			findings.push(finding)
		}
		const icons = new Map()
		for (const action of actions) {
			if (!action.only || !action.icon || !action.intent) continue
			if (!icons.has(action.icon)) icons.set(action.icon, new Map())
			const examples = icons.get(action.icon)
			if (!examples.has(action.intent)) examples.set(action.intent, action)
		}
		for (const byIntent of icons.values()) {
			const examples = [...byIntent.values()]
			if (examples.length > 1) {
				const rowAction = actions.find((a) => a.only && a.icon === examples[0].icon && a.item && a.intent && !examples.includes(a))
				if (rowAction && !examples.some((a) => a.intent === rowAction.intent && a.item)) examples.push(rowAction)
				report("icon-meaning", examples[0].el, "Same symbol for " + label(examples.map((a) => a.name || a.intent)))
			}
			const remove = byIntent.get("remove")
			if (remove && (byIntent.has("dismiss") || remove.cross)) {
				report("destructive-affordance", remove.el, label([remove.name || "remove"]) + " uses a dismissal symbol without a visible label")
			}
		}
		const compare = (name, points, inferred) => {
			if (points.length < 2) return
			const values = points.map((p) => p.x)
			const spread = Math.max(...values) - Math.min(...values)
			if (spread <= 1 || (inferred && spread > 16)) return
			const positions = [...new Set(values.map((x) => Number(x.toFixed(1))))].slice(0, 5)
			report("control-column", points[0].el, name + " at x " + positions.join(", ") + " (" + Number(spread.toFixed(1)) + "px apart, tolerance 1px)")
		}
		for (const [name, points] of columns) compare(name, points, false)
		// Infer a trailing action column only from repeated sibling rows. Adjacent
		// toolbar buttons and independent lists must never anchor each other.
		const lists = new Map()
		const rtl = getComputedStyle(scope).direction === "rtl"
		const edge = (rect) => rtl ? rect.left : rect.right
		const textPoint = (el) => {
			const range = document.createRange()
			range.selectNodeContents(el)
			const box = range.getBoundingClientRect()
			return { el, x: rtl ? box.right : box.left }
		}
		for (const a of actions) {
			if (!a.item || !scope.contains(a.item) || !a.only || Math.abs(a.x - edge(a.item.getBoundingClientRect())) > 40) continue
			const list = a.item.parentElement
			if (!lists.has(list)) lists.set(list, new Map())
			lists.get(list).set(a.item, a)
		}
		for (const [list, rows] of lists) {
			if (rows.size < 2) continue
			const points = [...rows.values()]
			const anchor = points[0].x
			const titles = [...rows.keys()].map((item) => item.querySelector("strong, [role=heading], h2, h3, h4"))
			const labels = titles.filter((el) => el && shown(el)).map(textPoint)
			compare("Row labels", labels, true)
			const bounds = list.getBoundingClientRect()
			if (Math.abs(edge(scope.getBoundingClientRect()) - edge(bounds)) < 40) {
				for (const a of actions) {
					if (a.item || a.box.bottom > bounds.top + 1 || Math.abs(a.x - anchor) > 16) continue
					if (a.only || a.box.width >= bounds.width * 0.7) points.push(a)
					// A field immediately above the list with the same row action
					// belongs to this group. A panel title or separate toolbar does not.
					if (!a.only || !a.intent || a.intent !== points[0].intent || labels.length < 2 || bounds.top - a.box.bottom > 48) continue
					const field = a.el.previousElementSibling
					const label = field?.previousElementSibling
					if (field?.matches("button, [role=button]") && label?.matches("span, label") && shown(field) && shown(label) &&
						field.innerText.trim() && label.innerText.trim() && field.getBoundingClientRect().width > bounds.width / 2) {
						compare("Field label, value and row title", [textPoint(label), textPoint(field), labels[0]], false)
					}
				}
			}
			compare("Trailing actions", points, true)
		}
	}
	return findings
}

export const CONTROL_SOURCE = "(" + inspectControls.toString() + ")().map(({check, detail}) => ({check, detail}))"
