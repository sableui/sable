/*
 * What the board reads from the page and draws on it. The rendered order is the
 * only order the board knows: it never holds a copy of the app's data, so a
 * filter, a sort or a refetch cannot leave it out of date.
 */

export interface Place {
	column: string
	/** Position in the column, from 0. */
	index: number
	count: number
	element: HTMLElement
}

export function columnElements(root: HTMLElement): HTMLElement[] {
	return [...root.querySelectorAll<HTMLElement>("[data-board-column]")]
}

export function columnElement(root: HTMLElement, id: string): HTMLElement | undefined {
	return columnElements(root).find((el) => el.dataset.boardColumn === id)
}

/** The card slots (`<li>`) of one column, in the order they read. */
export function cardElements(scope: HTMLElement): HTMLElement[] {
	return [...scope.querySelectorAll<HTMLElement>("[data-board-card]")]
}

/** The column's cards without the one being moved: what an `index` counts. */
export function otherCards(column: HTMLElement, id: string): HTMLElement[] {
	return cardElements(column).filter((el) => el.dataset.boardCard !== id)
}

/** The focusable card inside a slot. */
export function cardOf(slot: HTMLElement): HTMLElement | null {
	return slot.querySelector<HTMLElement>('[data-slot="board-card"]')
}

export function findCard(root: HTMLElement, id: string): Place | null {
	for (const column of columnElements(root)) {
		const cards = cardElements(column)
		const index = cards.findIndex((el) => el.dataset.boardCard === id)
		if (index !== -1) {
			return { column: column.dataset.boardColumn ?? "", index, count: cards.length, element: cards[index] }
		}
	}
	return null
}

/** How far outside the board a pointer may stray before a drop means "never mind". */
const STRAY_PX = 48

/** The column and position under a point, or null when it is off the board. */
export function hitTest(
	root: HTMLElement,
	id: string,
	x: number,
	y: number,
): { column: string; index: number } | null {
	const bounds = root.getBoundingClientRect()
	if (
		x < bounds.left - STRAY_PX ||
		x > bounds.right + STRAY_PX ||
		y < bounds.top - STRAY_PX ||
		y > bounds.bottom + STRAY_PX
	) {
		return null
	}
	let nearest: HTMLElement | null = null
	let distance = Number.POSITIVE_INFINITY
	for (const column of columnElements(root)) {
		const rect = column.getBoundingClientRect()
		const away = Math.max(rect.left - x, x - rect.right, 0)
		if (away < distance) {
			nearest = column
			distance = away
		}
	}
	if (!nearest) return null
	const cards = otherCards(nearest, id)
	const before = cards.findIndex((el) => {
		const rect = el.getBoundingClientRect()
		return y < rect.top + rect.height / 2
	})
	return { column: nearest.dataset.boardColumn ?? "", index: before === -1 ? cards.length : before }
}

/* ── Auto-scroll ──────────────────────────────────────────────────────────── */

const EDGE_PX = 56
const SPEED_PX_PER_MS = 0.9

/** -1 to 1: how hard a point presses into either end of a span. */
export function edgePressure(at: number, start: number, end: number): number {
	const zone = Math.min(EDGE_PX, (end - start) / 4)
	if (zone <= 0) return 0
	if (at < start + zone) return -Math.min(1, (start + zone - at) / zone)
	if (at > end - zone) return Math.min(1, (at - (end - zone)) / zone)
	return 0
}

/** The scroll container that moves this element up and down, the page included. */
function verticalScroller(from: HTMLElement | null): HTMLElement | null {
	for (let el = from; el; el = el.parentElement) {
		if (el.scrollHeight <= el.clientHeight) continue
		const overflow = getComputedStyle(el).overflowY
		if (overflow === "auto" || overflow === "scroll") return el
	}
	return document.scrollingElement as HTMLElement | null
}

/** One frame of scrolling toward the edge the pointer is near. True when anything moved. */
export function autoScroll(
	root: HTMLElement,
	viewport: HTMLElement,
	over: string | null,
	x: number,
	y: number,
	elapsed: number,
): boolean {
	const step = SPEED_PX_PER_MS * Math.min(elapsed, 64)
	const sides = viewport.getBoundingClientRect()
	const left = viewport.scrollLeft
	viewport.scrollLeft += edgePressure(x, Math.max(0, sides.left), Math.min(window.innerWidth, sides.right)) * step
	let moved = viewport.scrollLeft !== left

	const list = over === null ? null : columnElement(root, over)?.querySelector<HTMLElement>("[data-board-scroll]")
	const scroller = verticalScroller(list ?? root)
	if (scroller) {
		const page = scroller === document.scrollingElement
		const ends = scroller.getBoundingClientRect()
		const top = scroller.scrollTop
		const start = page ? 0 : Math.max(0, ends.top)
		const end = page ? window.innerHeight : Math.min(window.innerHeight, ends.bottom)
		scroller.scrollTop += edgePressure(y, start, end) * step
		moved ||= scroller.scrollTop !== top
	}
	return moved
}

/* ── The lifted copy ──────────────────────────────────────────────────────── */

export interface Ghost {
	moveBy: (x: number, y: number) => void
	/** Glide to where the card now is, then leave. Leaves at once without motion. */
	land: (slot: HTMLElement | null, animate: boolean) => void
	remove: () => void
}

/** The motion tokens as the slot resolves them (its classes set both). */
function timing(slot: HTMLElement): { duration: number; easing: string } {
	const style = getComputedStyle(slot)
	const raw = Number.parseFloat(style.transitionDuration) || 0
	return {
		duration: style.transitionDuration.trim().endsWith("ms") ? raw : raw * 1000,
		easing: style.transitionTimingFunction || "ease-out",
	}
}

/**
 * A copy of the card that follows the pointer. The card itself stays in its
 * column, which clips, so the copy goes in the top layer (a manual popover):
 * nothing around the board can clip it, and it stays inside the board's own
 * theme and density scope, which a copy on <body> would leave.
 */
export function createGhost(root: HTMLElement, slot: HTMLElement): Ghost | null {
	const card = cardOf(slot)
	if (!card) return null
	const rect = card.getBoundingClientRect()
	const holder = document.createElement("div")
	holder.setAttribute("aria-hidden", "true")
	holder.setAttribute("inert", "")
	holder.setAttribute("popover", "manual")
	holder.dataset.boardGhost = ""
	Object.assign(holder.style, {
		position: "fixed",
		inset: "auto",
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
		margin: "0",
		padding: "0",
		border: "0",
		background: "transparent",
		color: "inherit",
		overflow: "visible",
		pointerEvents: "none",
		zIndex: "var(--z-overlay)",
	})
	const copy = card.cloneNode(true) as HTMLElement
	// A copy is not a second card: no duplicate ids, and no radio stealing the
	// original's checked state by sharing its name.
	for (const el of [copy, ...copy.querySelectorAll<HTMLElement>("[id], [name]")]) {
		el.removeAttribute("id")
		el.removeAttribute("name")
	}
	copy.removeAttribute("data-slot")
	copy.dataset.lifted = "ghost"
	copy.style.height = "100%"
	holder.append(copy)
	root.append(holder)
	holder.showPopover?.()

	let x = 0
	let y = 0
	const remove = () => holder.remove()
	return {
		moveBy(nextX, nextY) {
			x = nextX
			y = nextY
			holder.style.transform = `translate(${x}px, ${y}px)`
		},
		land(target, animate) {
			const { duration, easing } = target ? timing(target) : { duration: 0, easing: "" }
			if (!target || !animate || !duration || !holder.animate) return remove()
			const to = target.getBoundingClientRect()
			const flight = holder.animate(
				[
					{ transform: `translate(${x}px, ${y}px)` },
					{ transform: `translate(${to.left - rect.left}px, ${to.top - rect.top}px)` },
				],
				{ duration, easing, fill: "forwards" },
			)
			// The real card waits for the copy, by opacity so it can hold focus.
			target.animate([{ opacity: 0 }, { opacity: 0 }], { duration })
			flight.onfinish = remove
			flight.oncancel = remove
		},
		remove,
	}
}

/** Where every slot sits now, for `shiftFrom` after the move is rendered. */
export function measureSlots(root: HTMLElement): Map<string, { top: number; column: string }> {
	const at = new Map<string, { top: number; column: string }>()
	for (const column of columnElements(root)) {
		for (const slot of cardElements(column)) {
			at.set(slot.dataset.boardCard ?? "", {
				top: slot.getBoundingClientRect().top,
				column: column.dataset.boardColumn ?? "",
			})
		}
	}
	return at
}

/** Slide the neighbours a move displaced from where they were to where they are. */
export function shiftFrom(root: HTMLElement, before: ReturnType<typeof measureSlots>, moved: string) {
	for (const column of columnElements(root)) {
		for (const slot of cardElements(column)) {
			const id = slot.dataset.boardCard ?? ""
			const was = before.get(id)
			if (id === moved || !was || was.column !== column.dataset.boardColumn || !slot.animate) continue
			const by = was.top - slot.getBoundingClientRect().top
			const { duration, easing } = Math.abs(by) < 1 ? { duration: 0, easing: "" } : timing(slot)
			if (duration) slot.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration, easing })
		}
	}
}
