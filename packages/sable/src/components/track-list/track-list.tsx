"use client"

import {
	type ComponentPropsWithRef,
	createContext,
	type MouseEvent,
	type KeyboardEvent,
	type ReactNode,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react"
import { cn } from "../../lib/cn"
import { mergeRefs } from "../../lib/refs"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"

export interface TrackListProps extends Omit<ComponentPropsWithRef<"div">, "aria-label" | "role"> {
	/** Names the list: "Low tide, tracks". */
	label: string
	/** The selected rows, by TrackRow `id`. */
	selectedKeys?: ReadonlySet<string>
	/**
	 * Makes rows selectable: a click selects one, Ctrl or Command adds, Shift
	 * takes the range, Space toggles. Pair it with a bar of actions for them.
	 */
	onSelectedKeysChange?: (keys: Set<string>) => void
	/** TrackRow elements, in order. */
	children?: ReactNode
}

type TrackListApi = {
	/** The one row Tab reaches. */
	stop: string | null
	/** The row last worked in: its controls stay shown, so focus can come back to them from a menu. */
	touched: string | null
	selectable: boolean
	selected: ReadonlySet<string>
	select: (id: string, how: { toggle?: boolean; range?: boolean }) => void
	keyDown: (event: KeyboardEvent<HTMLElement>, id: string) => void
}

const TrackListContext = createContext<TrackListApi | null>(null)

/** Null for a TrackRow on its own (in a Queue, or alone in a panel). */
export function useTrackList(): TrackListApi | null {
	return useContext(TrackListContext)
}

const NONE: ReadonlySet<string> = new Set()

const rowsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-track-row]")]
const idOf = (row: HTMLElement) => row.dataset.trackRow ?? ""

/** Whether an event started on a control inside the row, rather than on the row. */
export function onControl(event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>): boolean {
	const target = event.target as Element
	// React bubbles events out of a row's menu too, though it is elsewhere on the page.
	if (!event.currentTarget.contains(target)) return true
	const control = target.closest("a, button, input, select, textarea, [role=menuitem]")
	return control !== null && event.currentTarget.contains(control)
}

/**
 * TrackList: the tracks of an album, a playlist or a search, one per row.
 *
 *   <TrackList label="Low tide, tracks">
 *     {tracks.map((track, index) => (
 *       <TrackRow key={track.id} id={track.id} number={index + 1} title={track.title} duration={track.duration}
 *         current={track.id === currentId} playing={playing} onPlay={() => play(track.id)} />
 *     ))}
 *   </TrackList>
 *
 * It is one Tab stop however long it is. Up and Down move between rows, Enter
 * plays, Right and Left (or Tab) reach the controls inside the row.
 */
export function TrackList({
	label,
	selectedKeys = NONE,
	onSelectedKeysChange,
	className,
	children,
	onFocus,
	ref,
	...props
}: TrackListProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const setRoot = useMemo(() => mergeRefs(ref, rootRef), [ref])
	const [stop, setStop] = useState<string | null>(null)
	const [touched, setTouched] = useState<string | null>(null)
	const anchor = useRef<string | null>(null)
	const selectable = Boolean(onSelectedKeysChange)

	// Which row Tab reaches is read from the rows on the page, so a filter or a
	// sort that removes it cannot leave the list unreachable.
	useIsomorphicLayoutEffect(() => {
		const rows = rootRef.current ? rowsOf(rootRef.current) : []
		if (rows.some((row) => idOf(row) === stop)) return
		const first = rows.find((row) => row.hasAttribute("aria-current")) ?? rows[0]
		const next = first ? idOf(first) : null
		if (next !== stop) setStop(next)
	})

	const select: TrackListApi["select"] = (id, { toggle, range }) => {
		if (!onSelectedKeysChange || !rootRef.current) return
		if (range && anchor.current !== null) {
			const ids = rowsOf(rootRef.current).map(idOf)
			const from = ids.indexOf(anchor.current)
			const to = ids.indexOf(id)
			if (from !== -1 && to !== -1) {
				return onSelectedKeysChange(new Set(ids.slice(Math.min(from, to), Math.max(from, to) + 1)))
			}
		}
		anchor.current = id
		if (!toggle) return onSelectedKeysChange(new Set([id]))
		const next = new Set(selectedKeys)
		if (!next.delete(id)) next.add(id)
		onSelectedKeysChange(next)
	}

	const keyDown: TrackListApi["keyDown"] = (event, id) => {
		const root = rootRef.current
		if (!root || event.metaKey || event.ctrlKey || event.altKey) return
		const row = event.currentTarget
		// From a menu's popup, which is not in the row.
		if (!row.contains(event.target as Node)) return
		const { key } = event
		if (key === "ArrowLeft" || key === "ArrowRight") {
			const back = (key === "ArrowLeft") !== (getComputedStyle(row).direction === "rtl")
			const stops = [row, ...row.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")]
			const at = stops.indexOf(event.target as HTMLElement)
			const next = stops[at + (back ? -1 : 1)]
			if (at === -1 || !next) return
			event.preventDefault()
			return next.focus()
		}
		// Up and Down on a menu button open its menu.
		if (event.target !== row) return
		const rows = rowsOf(root)
		const at = rows.indexOf(row)
		const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: rows.length - 1 }[key]
		const next = to === undefined ? undefined : rows[to]
		if (to === undefined) return
		event.preventDefault()
		if (!next) return
		next.focus()
		if (event.shiftKey && selectable) {
			anchor.current ??= id
			select(idOf(next), { range: true })
		}
	}

	return (
		<TrackListContext.Provider value={{ stop, touched, selectable, selected: selectedKeys, select, keyDown }}>
			<div
				ref={setRoot}
				role="grid"
				aria-label={label}
				aria-multiselectable={selectable || undefined}
				data-slot="track-list"
				className={cn("@container/tracks flex min-w-0 flex-col", className)}
				onFocus={(event) => {
					onFocus?.(event)
					const row = (event.target as Element).closest<HTMLElement>("[data-track-row]")
					if (!row || !rootRef.current?.contains(row)) return
					setStop(idOf(row))
					setTouched(idOf(row))
				}}
				{...props}
			>
				{children}
			</div>
		</TrackListContext.Provider>
	)
}
TrackList.displayName = "TrackList"
