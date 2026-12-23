"use client"

import type { ComponentPropsWithRef, KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react"
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useDensity } from "../../lib/density"
import { mergeRefs } from "../../lib/refs"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { useMotion } from "../../motion"
import { MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator } from "../menu"
import { Scroller } from "../scroller"
import {
	autoScroll,
	cardElements,
	cardOf,
	columnElement,
	columnElements,
	createGhost,
	findCard,
	hitTest,
	measureSlots,
	otherCards,
	shiftFrom,
	type Ghost,
} from "./board-dom"
import { boardCardVariants, boardColumnVariants } from "./board.variants"

export interface BoardMove {
	/** The card that moved. */
	id: string
	/** The column it left. */
	from: string
	/** The column it goes to; equal to `from` when it was reordered. */
	to: string
	/**
	 * Its position in `to`, counted with the card itself taken out: remove the
	 * card from your list, then insert it at this index.
	 */
	index: number
}

/** A card and where it is, in the words an announcement needs. */
export interface BoardPosition {
	card: string
	column: string
	/** From 1. */
	position: number
	/** Cards in that column, this one included. */
	count: number
}

/** A column as a card's "Move to" menu sees it. */
export interface BoardDestination {
	id: string
	label: string
	/** Whether the column's `accepts` allows this card. */
	accepted: boolean
	/** The column's reason when it does not. */
	rejectedLabel: string
	/** The column the card is in now. */
	current: boolean
}

type Lift = {
	id: string
	card: string
	from: string
	fromIndex: number
	mode: "pointer" | "keyboard"
	/** The column it would land in; null when the pointer is off the board. */
	over: string | null
	index: number
	accepted: boolean
}

type ColumnEntry = {
	label: string
	rejectedLabel: string
	accepts?: (card: { id: string; from: string }) => boolean
}

type BoardApi = {
	instructionsId: string
	describe: (id: string, entry: ColumnEntry) => void
	forget: (id: string) => void
	pointerDown: (event: ReactPointerEvent<HTMLElement>, id: string, label: string) => void
	keyDown: (event: KeyboardEvent<HTMLElement>, id: string, label: string) => void
	blur: (id: string) => void
	settle: () => void
	destinations: (id: string) => BoardDestination[]
	locate: (id: string) => { column: string; index: number; count: number } | null
	moveTo: (id: string, label: string, column: string, index?: number) => void
}

const BoardApiContext = createContext<BoardApi | null>(null)
const LiftContext = createContext<Lift | null>(null)
const VariantContext = createContext<"plain" | "filled">("plain")
const CardContext = createContext<{ id: string; label: string } | null>(null)

function useBoardApi(part: string): BoardApi {
	const api = useContext(BoardApiContext)
	if (!api) throw new Error(`${part} must be inside a <Board>.`)
	return api
}

/** A mouse press travels this far before it is a drag and not a click. */
const DRAG_PX = 5
/** A finger rests this long before the card lifts; sooner is a scroll. */
const HOLD_MS = 220
/** Movement during the hold that means the finger is scrolling. */
const HOLD_SLOP_PX = 8
/** How long a move holds focus on its card while a menu closes. */
const FOCUS_HOLD_MS = 600
/** A move the app has not rendered by now is not announced as made. */
const SETTLE_MS = 10_000

/** Controls that need the press for themselves. */
const NO_DRAG =
	"input, textarea, select, [contenteditable]:not([contenteditable=false]), [aria-haspopup], [role=slider], [data-no-drag]"

export interface BoardProps extends Omit<ComponentPropsWithRef<"div">, "aria-label"> {
	/** Names the board for assistive tech: "Deal pipeline". */
	label: string
	/**
	 * A card was dropped somewhere new. Update your data; the board holds none.
	 * Update it in the same tick (optimistically) so the card lands where it was
	 * dropped, and put it back if the server refuses.
	 */
	onMove: (move: BoardMove) => void
	/** "filled" gives each column a well; "plain" leaves the cards on the page. @default "plain" */
	variant?: "plain" | "filled"
	/** How to move a card from the keyboard, read after each card's name. */
	instructionsLabel?: string
	/** Announced when a card is picked up from the keyboard. */
	liftedLabel?: (at: BoardPosition) => string
	/** Announced as a picked-up card passes over a position. */
	overLabel?: (at: BoardPosition) => string
	/** Announced once a move has landed. */
	movedLabel?: (at: BoardPosition) => string
	/** Announced when a move is cancelled. */
	cancelledLabel?: (card: string) => string
}

/**
 * Board — columns of cards a person moves between them: a deal pipeline, an
 * issue board, a hiring funnel.
 *
 * The app owns the data and what a card looks like. The board owns moving: the
 * drag (press and hold on touch), the same moves from the keyboard, the
 * insertion line, auto-scroll, announcements, and keeping focus on the card
 * that moved. `BoardMoveItems` in a card's menu is the path with no dragging.
 *
 *   <Board label="Deal pipeline" onMove={move}>
 *     {stages.map((stage) => (
 *       <BoardColumn key={stage.id} id={stage.id} title={stage.name} count={stage.deals.length}>
 *         {stage.deals.map((deal) => (
 *           <BoardCard key={deal.id} id={deal.id} label={deal.company}>…</BoardCard>
 *         ))}
 *       </BoardColumn>
 *     ))}
 *   </Board>
 *
 * Give it a height (`h-full`, `min-h-0 flex-1`) and each column scrolls on its
 * own; without one the board is as tall as its longest column.
 */
export function Board({
	label,
	onMove,
	variant = "plain",
	instructionsLabel = "Press Space or Enter to pick up this card, the arrow keys to move it, Enter to drop it and Escape to cancel.",
	liftedLabel = (at) => `Picked up ${at.card}. ${at.column}, position ${at.position} of ${at.count}.`,
	overLabel = (at) => `${at.column}, position ${at.position} of ${at.count}.`,
	movedLabel = (at) => `Moved ${at.card} to ${at.column}, position ${at.position} of ${at.count}.`,
	cancelledLabel = (card) => `Move cancelled. ${card} is back where it was.`,
	className,
	children,
	ref,
	...props
}: BoardProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const viewportRef = useRef<HTMLDivElement>(null)
	const setRoot = useMemo(() => mergeRefs(ref, rootRef), [ref])
	const instructionsId = useId()
	const { enabled: motion } = useMotion()
	const [lift, setLiftState] = useState<Lift | null>(null)
	const [message, setMessage] = useState("")

	// Read by listeners that outlive a render.
	const latest = useRef({ onMove, motion, liftedLabel, overLabel, movedLabel, cancelledLabel })
	useIsomorphicLayoutEffect(() => {
		latest.current = { onMove, motion, liftedLabel, overLabel, movedLabel, cancelledLabel }
	})

	// Made once: a gesture spans many renders, so its state cannot belong to one.
	const [board] = useState(() => {
		const columns = new Map<string, ColumnEntry>()
		let current: Lift | null = null
		let gesture: AbortController | null = null
		let dragging = false
		let ghost: Ghost | null = null
		let focusHold: AbortController | null = null
		let pending: { id: string; card: string; from: string; fromIndex: number; to: string; at: number } | null = null
		// True while `onMove` is rendering: that render is the person's own move.
		let committing = false

		const setLift = (next: Lift | null) => {
			current = next
			setLiftState(next)
		}

		// The same words twice in a row are no change to a live region, so the
		// repeat carries an invisible difference.
		const announce = (text: string) => setMessage((last) => (last === text ? `${text}\u00a0` : text))

		const nameOf = (column: string) => columns.get(column)?.label ?? column

		const accepts = (id: string, from: string, to: string) =>
			from === to || (columns.get(to)?.accepts?.({ id, from }) ?? true)

		const focusCard = (id: string) => {
			const slot = rootRef.current && findCard(rootRef.current, id)?.element
			const card = slot && cardOf(slot)
			if (!card) return
			card.focus({ preventScroll: true })
			card.scrollIntoView?.({ block: "nearest", inline: "nearest" })
		}

		/**
		 * A menu that closes returns focus to its trigger, or to nowhere when the
		 * move remounted the card and took the trigger with it. Hold the card's
		 * focus until that has passed. The person's next press ends the hold, and
		 * focus that went anywhere else (a dialog the app opened) is left alone.
		 */
		const holdFocus = (id: string) => {
			focusHold?.abort()
			const hold = new AbortController()
			focusHold = hold
			const { signal } = hold
			const release = () => hold.abort()
			const timer = window.setTimeout(release, FOCUS_HOLD_MS)
			signal.addEventListener("abort", () => window.clearTimeout(timer))
			window.addEventListener("pointerdown", release, { capture: true, signal })
			window.addEventListener("keydown", release, { capture: true, signal })
			const check = () => {
				if (signal.aborted) return
				const active = document.activeElement
				const slot = rootRef.current && findCard(rootRef.current, id)?.element
				const lost = !active || active === document.body || active.closest("[role=menu]") !== null
				const inside = slot?.contains(active) && active !== cardOf(slot)
				if (lost || inside) focusCard(id)
			}
			const later = () => window.setTimeout(check)
			document.addEventListener("focusin", later, { signal })
			document.addEventListener("focusout", later, { signal })
			focusCard(id)
			later()
		}

		/** Once the app has rendered a move: say so, and keep focus with the card. */
		const settle = (): boolean => {
			const move = pending
			const root = rootRef.current
			if (!move || !root) return false
			const place = findCard(root, move.id)
			if (!place || place.column !== move.to) return false
			if (move.from === move.to && place.index === move.fromIndex) return false
			pending = null
			// Rendered long after it was asked for, it is some other change.
			if (Date.now() - move.at > SETTLE_MS) return false
			announce(
				latest.current.movedLabel({
					card: move.card,
					column: nameOf(move.to),
					position: place.index + 1,
					count: place.count,
				}),
			)
			// A late render must not pull focus from wherever the person has gone.
			if (committing || !document.activeElement || document.activeElement === document.body) holdFocus(move.id)
			return true
		}

		const commit = (id: string, card: string, from: string, fromIndex: number, to: string, index: number) => {
			const root = rootRef.current
			if (!root) return
			const { motion: animate } = latest.current
			const slot = findCard(root, id)?.element
			const flying = ghost ?? (animate && slot ? createGhost(root, slot) : null)
			ghost = null
			const before = animate ? measureSlots(root) : null
			pending = { id, card, from, fromIndex, to, at: Date.now() }
			committing = true
			try {
				// Rendered now, not later: the card is measured, focused and announced
				// where it landed, in the same frame the drop happened.
				flushSync(() => {
					setLift(null)
					latest.current.onMove({ id, from, to, index })
				})
				settle()
			} finally {
				committing = false
				flying?.land(findCard(root, id)?.element ?? null, animate)
			}
			if (before) shiftFrom(root, before, id)
		}

		const endGesture = () => {
			gesture?.abort()
			gesture = null
			dragging = false
		}

		const cancel = () => {
			const lifted = current
			endGesture()
			if (!lifted) return
			setLift(null)
			const root = rootRef.current
			ghost?.land((root && findCard(root, lifted.id)?.element) ?? null, latest.current.motion)
			ghost = null
			// Back to the card, if the keyboard had carried the view elsewhere.
			if (lifted.mode === "keyboard" && root) {
				const card = findCard(root, lifted.id)?.element
				if (card?.contains(document.activeElement)) card.scrollIntoView?.({ block: "nearest", inline: "nearest" })
			}
			announce(latest.current.cancelledLabel(lifted.card))
		}

		const drop = () => {
			const lifted = current
			const root = rootRef.current
			if (!lifted || !root) return endGesture()
			const place = findCard(root, lifted.id)
			// Dropped off the board, back in place, or removed meanwhile.
			if (!place || lifted.over === null || (lifted.over === lifted.from && lifted.index === lifted.fromIndex)) {
				return cancel()
			}
			if (!lifted.accepted) {
				const reason = columns.get(lifted.over)?.rejectedLabel ?? ""
				const text = `${nameOf(lifted.over)}: ${reason}`
				// From the keyboard the card stays picked up: the next arrow tries elsewhere.
				if (lifted.mode === "keyboard") return announce(text)
				cancel()
				return announce(text)
			}
			endGesture()
			commit(lifted.id, lifted.card, lifted.from, lifted.fromIndex, lifted.over, lifted.index)
		}

		const pickUp = (id: string, card: string, mode: Lift["mode"]): Lift | null => {
			const place = rootRef.current && findCard(rootRef.current, id)
			if (!place) return null
			pending = null
			focusHold?.abort()
			const next: Lift = {
				id,
				card,
				from: place.column,
				fromIndex: place.index,
				mode,
				over: place.column,
				index: place.index,
				accepted: true,
			}
			setLift(next)
			return next
		}

		const aim = (over: string | null, index: number) => {
			const lifted = current
			if (!lifted || (lifted.over === over && lifted.index === index)) return
			setLift({ ...lifted, over, index, accepted: over === null || accepts(lifted.id, lifted.from, over) })
		}

		const pointerDown: BoardApi["pointerDown"] = (event, id, card) => {
			const root = rootRef.current
			const target = event.target as Element
			// React bubbles events out of a card's menu too, though the menu is
			// elsewhere in the page.
			if (!root || event.button !== 0 || !event.isPrimary || !event.currentTarget.contains(target)) return
			const control = target.closest(NO_DRAG)
			if (control && event.currentTarget.contains(control)) return
			if (current) cancel()
			endGesture()

			const slot = event.currentTarget.parentElement as HTMLElement
			const { pointerId, clientX: startX, clientY: startY } = event
			const hold = event.pointerType !== "mouse"
			let x = startX
			let y = startY
			let frame = 0
			let timer = 0
			const controller = new AbortController()
			gesture = controller
			const { signal } = controller
			signal.addEventListener("abort", () => {
				window.clearTimeout(timer)
				cancelAnimationFrame(frame)
			})

			const update = () => {
				ghost?.moveBy(x - startX, y - startY)
				const hit = hitTest(root, id, x, y)
				aim(hit?.column ?? null, hit?.index ?? 0)
			}
			const begin = () => {
				if (!pickUp(id, card, "pointer")) return endGesture()
				dragging = true
				ghost = createGhost(root, slot)
				update()
				let last = performance.now()
				const tick = (now: number) => {
					const viewport = viewportRef.current
					if (viewport && autoScroll(root, viewport, current?.over ?? null, x, y, now - last)) update()
					last = now
					frame = requestAnimationFrame(tick)
				}
				frame = requestAnimationFrame(tick)
			}
			if (hold) timer = window.setTimeout(begin, HOLD_MS)

			// On `window`, not by pointer capture: see PanelResizer.
			window.addEventListener(
				"pointermove",
				(ev) => {
					if (ev.pointerId !== pointerId) return
					x = ev.clientX
					y = ev.clientY
					if (dragging) return update()
					const travelled = Math.hypot(x - startX, y - startY)
					if (hold) {
						if (travelled > HOLD_SLOP_PX) endGesture()
					} else if (travelled >= DRAG_PX) begin()
				},
				{ signal },
			)
			window.addEventListener(
				"pointerup",
				(ev) => {
					if (ev.pointerId !== pointerId) return
					if (!dragging) return endGesture()
					x = ev.clientX
					y = ev.clientY
					update()
					// The click that follows a drag would open whatever was grabbed.
					const swallow = (click: Event) => {
						click.preventDefault()
						click.stopPropagation()
					}
					window.addEventListener("click", swallow, { capture: true, once: true })
					window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }))
					drop()
				},
				{ signal },
			)
			window.addEventListener("pointercancel", (ev) => ev.pointerId === pointerId && cancel(), { signal })
			window.addEventListener("blur", cancel, { signal })
			window.addEventListener(
				"keydown",
				(ev) => {
					if (!dragging || ev.key !== "Escape") return
					// Only the drag: not the dialog or sheet the board may be in.
					ev.preventDefault()
					ev.stopPropagation()
					cancel()
				},
				{ capture: true, signal },
			)
			// A long press is the drag here, not the browser's menu.
			window.addEventListener("contextmenu", (ev) => dragging && ev.preventDefault(), { capture: true, signal })
		}

		const focusNeighbour = (root: HTMLElement, id: string, dx: number, dy: number) => {
			const place = findCard(root, id)
			if (!place) return
			const all = columnElements(root)
			let column = all.findIndex((el) => el.dataset.boardColumn === place.column)
			let next: HTMLElement | undefined
			if (dy) next = cardElements(all[column])[place.index + dy]
			else {
				// Past any empty column, to the next one with a card in it.
				do {
					column += dx
					const cards = all[column] ? cardElements(all[column]) : []
					next = cards[Math.min(place.index, cards.length - 1)]
				} while (!next && all[column])
			}
			if (next) focusCard(next.dataset.boardCard ?? "")
		}

		const keyDown: BoardApi["keyDown"] = (event, id, card) => {
			const root = rootRef.current
			// A key pressed on something inside the card belongs to that control.
			if (!root || event.target !== event.currentTarget) return
			if (event.metaKey || event.ctrlKey || event.altKey) return
			const lifted = current?.id === id && current.mode === "keyboard" ? current : null
			const { key } = event

			if (key === " " || key === "Enter") {
				event.preventDefault()
				if (event.repeat || dragging) return
				if (lifted) return drop()
				const next = pickUp(id, card, "keyboard")
				const count = findCard(root, id)?.count ?? 1
				if (next) {
					announce(
						latest.current.liftedLabel({ card, column: nameOf(next.from), position: next.index + 1, count }),
					)
				}
				return
			}
			if (lifted && key === "Escape") {
				event.preventDefault()
				event.stopPropagation()
				return cancel()
			}

			const rtl = getComputedStyle(root).direction === "rtl"
			const dx = key === "ArrowRight" ? (rtl ? -1 : 1) : key === "ArrowLeft" ? (rtl ? 1 : -1) : 0
			const dy = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0
			const jump = key === "Home" ? "start" : key === "End" ? "end" : null
			if (!dx && !dy && !(lifted && jump)) return
			event.preventDefault()
			if (!lifted) return focusNeighbour(root, id, dx, dy)

			const all = columnElements(root)
			const at = all.findIndex((el) => el.dataset.boardColumn === lifted.over)
			const column = all[at + dx]
			if (!column) return
			const over = column.dataset.boardColumn ?? ""
			const count = otherCards(column, id).length
			const wanted = jump === "start" ? 0 : jump === "end" ? count : lifted.index + dy
			const index = Math.max(0, Math.min(count, wanted))
			if (over === lifted.over && index === lifted.index) return
			aim(over, index)
			if (accepts(id, lifted.from, over)) {
				announce(
					latest.current.overLabel({ card, column: nameOf(over), position: index + 1, count: count + 1 }),
				)
			} else announce(`${nameOf(over)}: ${columns.get(over)?.rejectedLabel ?? ""}`)
		}

		const api: BoardApi = {
			instructionsId,
			describe: (id, entry) => void columns.set(id, entry),
			forget: (id) => void columns.delete(id),
			pointerDown,
			keyDown,
			// Focus left a picked-up card (Tab, a click elsewhere): it is put back.
			blur(id) {
				if (current?.id === id && current.mode === "keyboard") cancel()
			},
			settle: () => void settle(),
			destinations(id) {
				const root = rootRef.current
				const place = root && findCard(root, id)
				if (!root || !place) return []
				return columnElements(root).map((el) => {
					const column = el.dataset.boardColumn ?? ""
					return {
						id: column,
						label: nameOf(column),
						accepted: accepts(id, place.column, column),
						rejectedLabel: columns.get(column)?.rejectedLabel ?? "",
						current: column === place.column,
					}
				})
			},
			locate: (id) => (rootRef.current ? findCard(rootRef.current, id) : null),
			moveTo(id, card, to, index) {
				const root = rootRef.current
				const place = root && findCard(root, id)
				const column = root && columnElement(root, to)
				if (!place || !column) return
				if (!accepts(id, place.column, to)) {
					return announce(`${nameOf(to)}: ${columns.get(to)?.rejectedLabel ?? ""}`)
				}
				const count = otherCards(column, id).length
				const at = Math.max(0, Math.min(count, index ?? count))
				if (to === place.column && at === place.index) return
				commit(id, card, place.column, place.index, to, at)
			},
		}
		return {
			api,
			settle,
			isDragging: () => dragging,
			destroy() {
				endGesture()
				focusHold?.abort()
				ghost?.remove()
				ghost = null
				current = null
			},
		}
	})

	// An app that answers late: the move is announced on the render that shows it.
	useIsomorphicLayoutEffect(() => {
		board.settle()
	})

	useEffect(() => {
		// Attached before any touch, because iOS ignores preventDefault from a
		// touchmove listener added once the touch has begun. It only cancels
		// scrolling while a card is held.
		const root = rootRef.current
		const onTouchMove = (event: TouchEvent) => {
			if (board.isDragging() && event.cancelable) event.preventDefault()
		}
		root?.addEventListener("touchmove", onTouchMove, { passive: false })
		return () => {
			root?.removeEventListener("touchmove", onTouchMove)
			board.destroy()
		}
	}, [board])

	const dragging = lift?.mode === "pointer"
	return (
		<BoardApiContext.Provider value={board.api}>
			<LiftContext.Provider value={lift}>
				<VariantContext.Provider value={variant}>
					<div
						ref={setRoot}
						data-slot="board"
						data-dragging={dragging ? (lift.accepted ? "accepted" : "rejected") : undefined}
						className={cn(
							"relative flex min-w-0 flex-col",
							"data-[dragging=accepted]:**:cursor-grabbing data-[dragging=rejected]:**:cursor-not-allowed",
							className,
						)}
						{...props}
					>
						<Scroller
							ref={viewportRef}
							orientation="horizontal"
							label={label}
							className="min-h-0 flex-1"
							viewportClassName={cn(
								"flex gap-3 overscroll-y-auto",
								// Snapping pulls against auto-scroll, so it rests during a drag.
								dragging ? "snap-none" : "snap-x snap-mandatory sm:snap-none",
							)}
						>
							{children}
						</Scroller>
						<p id={instructionsId} hidden>
							{instructionsLabel}
						</p>
						<div role="status" aria-live="polite" className="sr-only">
							{message}
						</div>
					</div>
				</VariantContext.Provider>
			</LiftContext.Provider>
		</BoardApiContext.Provider>
	)
}
Board.displayName = "Board"

export interface BoardColumnProps extends Omit<ComponentPropsWithRef<"div">, "id" | "title"> {
	/** Identifies the column in `onMove`. */
	id: string
	/** The column's name, rendered as a heading. */
	title: ReactNode
	/** The name as plain text, for announcements and menus. Required when `title` is not a string. */
	label?: string
	/** How many cards it holds. Pass the full number when the list is filtered or paged. */
	count?: ReactNode
	/** What the cards add up to, at the end of the header: "$84,000". */
	total?: ReactNode
	/** A control at the end of the header, most often an icon Button that adds a card. */
	action?: ReactNode
	/**
	 * Whether a card from another column may be dropped here. Leave it out to
	 * accept every card. Reordering within the column is always allowed.
	 */
	accepts?: (card: { id: string; from: string }) => boolean
	/** Why not, shown over the column, in the menu and announced: "Needs a signed quote". @default "This card can't move here" */
	rejectedLabel?: string
	/** The words in a column with no cards. @default "No cards" */
	emptyLabel?: ReactNode
	/** BoardCard elements, in order. */
	children?: ReactNode
}

/** One column: a header, and a list that scrolls when the board has a height. */
export function BoardColumn({
	id,
	title,
	label,
	count,
	total,
	action,
	accepts,
	rejectedLabel = "This card can't move here",
	emptyLabel = "No cards",
	className,
	children,
	ref,
	...props
}: BoardColumnProps) {
	const { describe, forget } = useBoardApi("BoardColumn")
	const lift = useContext(LiftContext)
	const variant = useContext(VariantContext)
	const compact = useDensity() === "compact"
	const headingId = useId()
	const columnRef = useRef<HTMLDivElement>(null)
	const setColumn = useMemo(() => mergeRefs(ref, columnRef), [ref])
	const lineRef = useRef<HTMLDivElement>(null)

	const name = label ?? (typeof title === "string" ? title : id)
	// Forgotten on unmount only. An inline `accepts` is new on every render, and a
	// cleanup per change left the column nameless while its cards announced a move.
	useIsomorphicLayoutEffect(() => () => forget(id), [forget, id])
	useIsomorphicLayoutEffect(() => {
		describe(id, { label: name, rejectedLabel, accepts })
	})

	const over = lift?.over === id
	const accepted = lift ? lift.from === id || (accepts?.({ id: lift.id, from: lift.from }) ?? true) : true
	// Over its own position there is nothing to insert, so no line.
	const line = over && accepted && !(lift.from === id && lift.index === lift.fromIndex)

	// A card moved by keyboard has no pointer to pull the board along.
	const followed = over && lift?.mode === "keyboard"
	useIsomorphicLayoutEffect(() => {
		if (followed) columnRef.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
	}, [followed])

	// Between two cards, measured where they are.
	useIsomorphicLayoutEffect(() => {
		const el = lineRef.current
		const column = columnRef.current
		if (!line || !el || !column || !lift) return
		const cards = otherCards(column, lift.id)
		const before = cards[lift.index - 1]
		const after = cards[lift.index]
		const gap = 4
		const foot = before ? before.offsetTop + before.offsetHeight : 0
		const y = before && after ? (foot + after.offsetTop) / 2 : after ? after.offsetTop - gap : before ? foot + gap : gap
		el.style.transform = `translateY(${y}px)`
		if (lift.mode === "keyboard") el.scrollIntoView?.({ block: "nearest", inline: "nearest" })
	})

	return (
		<div
			ref={setColumn}
			role="group"
			aria-labelledby={headingId}
			data-slot="board-column"
			data-board-column={id}
			data-over={over ? (accepted ? "accepted" : "rejected") : undefined}
			className={cn(boardColumnVariants({ variant }), className)}
			{...props}
		>
			<div className="flex min-h-(--control-sm) shrink-0 items-center gap-2 px-1">
				<h3
					id={headingId}
					className={cn("min-w-0 truncate text-foreground", compact ? "text-ui-section" : "text-title-sm")}
				>
					{title}
				</h3>
				{count != null ? (
					<span className={cn("shrink-0 text-muted-foreground tabular-nums", compact ? "text-ui-body" : "text-body-sm")}>
						{count}
					</span>
				) : null}
				{total != null || action != null ? (
					<div className="ms-auto flex shrink-0 items-center gap-1">
						{total != null ? (
							<span className={cn("text-muted-foreground tabular-nums", compact ? "text-ui-body" : "text-body-sm")}>
								{total}
							</span>
						) : null}
						{action}
					</div>
				) : null}
			</div>
			<div
				className={cn(
					"relative flex min-h-0 flex-1 flex-col rounded-lg motion-interactive",
					"group-data-[over=accepted]/column:bg-primary/5",
				)}
			>
				{/* Not a stop of its own: the cards are, and focusing one scrolls to it. */}
				<Scroller
					tabIndex={-1}
					role={undefined}
					data-board-scroll=""
					className={cn("min-h-0 flex-1 motion-interactive", lift && !accepted && "opacity-50")}
					viewportClassName="relative overscroll-y-auto p-1"
				>
					<ul aria-labelledby={headingId} className="peer flex flex-col gap-2 empty:hidden">
						{children}
					</ul>
					<div
						className={cn(
							"hidden min-h-20 items-center justify-center rounded-md border border-dashed border-border p-3 text-center text-muted-foreground peer-empty:flex",
							"motion-interactive group-data-[over=accepted]/column:border-primary-mark",
							compact ? "text-ui-body" : "text-body-sm",
						)}
					>
						{emptyLabel}
					</div>
					{line ? (
						<div
							ref={lineRef}
							aria-hidden="true"
							data-slot="board-insertion"
							className="pointer-events-none absolute inset-x-1 top-0 -mt-px h-0.5 rounded-full bg-primary-mark"
						/>
					) : null}
				</Scroller>
				{over && !accepted ? (
					<p
						aria-hidden="true"
						data-slot="board-rejected"
						className={cn(
							"pointer-events-none absolute inset-x-1 top-1 z-1 flex items-center gap-2 rounded-md border border-border-floating bg-popover px-3 py-2 text-popover-foreground shadow-md",
							compact ? "text-ui-body" : "text-body-sm",
						)}
					>
						<Icon name="lock" className="shrink-0 text-sm text-muted-foreground" />
						{rejectedLabel}
					</p>
				) : null}
			</div>
		</div>
	)
}
BoardColumn.displayName = "BoardColumn"

export interface BoardCardProps extends Omit<ComponentPropsWithRef<"div">, "id" | "aria-label"> {
	/** Identifies the card in `onMove`. Unique across the board. */
	id: string
	/** The card's name in plain text, for its accessible name and announcements: "Hartwell College". */
	label: string
	/** "card" brings a bordered surface; "plain" brings none, for a card you draw yourself. @default "card" */
	variant?: "card" | "plain"
	/** Whatever the card shows. Put a link or a button in it to open the record. */
	children?: ReactNode
}

/** One card. Focusable and draggable; everything it shows is yours. */
export function BoardCard({
	id,
	label,
	variant = "card",
	className,
	onPointerDown,
	onKeyDown,
	onBlur,
	onDragStart,
	children,
	...props
}: BoardCardProps) {
	const api = useBoardApi("BoardCard")
	const lift = useContext(LiftContext)
	const compact = useDensity() === "compact"
	const context = useMemo(() => ({ id, label }), [id, label])
	const { settle } = api
	// A card arriving in a column is a move landing, even when only the column
	// that owns it rendered.
	useIsomorphicLayoutEffect(() => settle(), [settle])

	return (
		<CardContext.Provider value={context}>
			{/* The duration and easing are read by the landing and the shift, which
			    are measured per move and so run in script. */}
			<li
				data-board-card={id}
				className="transition-none duration-(--motion-duration-base) ease-(--motion-ease-standard)"
			>
				{/* A group, not a button: a card holds links and menus of its own. */}
				<div
					role="group"
					tabIndex={0}
					aria-label={label}
					aria-describedby={api.instructionsId}
					data-slot="board-card"
					data-lifted={lift?.id === id ? lift.mode : undefined}
					className={cn(boardCardVariants({ variant }), variant === "card" && (compact ? "p-2" : "p-3"), className)}
					onPointerDown={(event) => {
						onPointerDown?.(event)
						if (!event.defaultPrevented) api.pointerDown(event, id, label)
					}}
					onKeyDown={(event) => {
						onKeyDown?.(event)
						if (!event.defaultPrevented) api.keyDown(event, id, label)
					}}
					onBlur={(event) => {
						onBlur?.(event)
						if (event.target === event.currentTarget) api.blur(id)
					}}
					// The browser's own drag of a link or an image would take over.
					onDragStart={(event) => {
						onDragStart?.(event)
						event.preventDefault()
					}}
					{...props}
				>
					{children}
				</div>
			</li>
		</CardContext.Provider>
	)
}
BoardCard.displayName = "BoardCard"

/**
 * Move the card this is called in, without a drag: for a menu, a Select or a
 * "Next stage" button inside a BoardCard. The move goes through `onMove`, is
 * announced, and leaves focus on the card. Call the movers from an event
 * handler, not from an effect.
 */
export function useBoardCard() {
	const api = useBoardApi("useBoardCard")
	const card = useContext(CardContext)
	if (!card) throw new Error("useBoardCard must be called inside a <BoardCard>.")
	const { id, label } = card
	return useMemo(
		() => ({
			id,
			label,
			/** Every column in order, and whether it takes this card. Read it in a handler or an effect. */
			getDestinations: () => api.destinations(id),
			/** The card's column and position now. */
			getPosition: () => {
				const at = api.locate(id)
				return at && { column: at.column, index: at.index, count: at.count }
			},
			/** To a column, at `index` or at its end. */
			moveTo: (column: string, index?: number) => api.moveTo(id, label, column, index),
			/** Up (-1) or down (1) within its column. */
			moveBy: (step: number) => {
				const at = api.locate(id)
				if (at) api.moveTo(id, label, at.column, at.index + step)
			},
		}),
		[api, id, label],
	)
}

export interface BoardMoveItemsProps {
	/** Heads the list of columns. @default "Move to" */
	groupLabel?: string
	/** @default "Move up" */
	moveUpLabel?: string
	/** @default "Move down" */
	moveDownLabel?: string
}

/**
 * The rows of a card's "Move to" menu: every other column, then up and down.
 * Put it in a MenuContent (a menu of its own, or among the card's actions).
 * This is the way to move a card for anyone who cannot drag (WCAG 2.5.7).
 */
export function BoardMoveItems({
	groupLabel = "Move to",
	moveUpLabel = "Move up",
	moveDownLabel = "Move down",
}: BoardMoveItemsProps) {
	const { getDestinations, getPosition, moveTo, moveBy } = useBoardCard()
	const [state, setState] = useState<{
		columns: BoardDestination[]
		at: ReturnType<typeof getPosition>
	}>({ columns: [], at: null })
	// Read when the menu opens, before it paints.
	useIsomorphicLayoutEffect(() => {
		setState({ columns: getDestinations(), at: getPosition() })
	}, [getDestinations, getPosition])

	const { columns, at } = state
	return (
		<>
			<MenuGroup>
				<MenuGroupLabel>{groupLabel}</MenuGroupLabel>
				{columns
					.filter((column) => !column.current)
					.map((column) => (
						<MenuItem
							key={column.id}
							disabled={!column.accepted}
							description={column.accepted ? undefined : column.rejectedLabel}
							onClick={() => moveTo(column.id)}
						>
							{column.label}
						</MenuItem>
					))}
			</MenuGroup>
			{at && at.count > 1 ? (
				<>
					<MenuSeparator />
					<MenuItem disabled={at.index === 0} onClick={() => moveBy(-1)}>
						{moveUpLabel}
					</MenuItem>
					<MenuItem disabled={at.index === at.count - 1} onClick={() => moveBy(1)}>
						{moveDownLabel}
					</MenuItem>
				</>
			) : null}
		</>
	)
}
BoardMoveItems.displayName = "BoardMoveItems"
