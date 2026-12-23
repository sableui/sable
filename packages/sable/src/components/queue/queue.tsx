"use client"

import { type ComponentPropsWithRef, createContext, type ReactNode, useContext, useId, useMemo, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { cn } from "../../lib/cn"
import { mergeRefs } from "../../lib/refs"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { Board, BoardCard, BoardColumn, useBoardCard } from "../board"
import { Button } from "../button"
import { MenuItem, MenuSeparator } from "../menu"
import { OverflowMenu } from "../overflow-menu"
import { TrackRow, type TrackRowProps } from "../track-list"

export interface QueueMove {
	/** The item that moved. */
	id: string
	/** Its new place, from 0, counted with the item itself taken out: remove it, then insert it here. */
	index: number
}

export interface QueueProps extends Omit<ComponentPropsWithRef<"div">, "aria-label"> {
	/** What is playing now: a TrackRow. Left out, the section is not shown. */
	current?: ReactNode
	/** An item was put somewhere else. Update your list in the same tick; the queue holds no copy. */
	onMove: (move: QueueMove) => void
	/** Shows Clear, which empties what is next and leaves what is playing. Offer an undo in a Toast. */
	onClear?: () => void
	/** What is next in total: "8 songs, 31 min". */
	summary?: ReactNode
	/** QueueItem elements, in order. */
	children?: ReactNode
	/** Names the queue. @default "Queue" */
	label?: string
	/** @default "Now playing" */
	currentLabel?: string
	/** @default "Next up" */
	nextLabel?: string
	/** @default "Clear" */
	clearLabel?: string
	/** Shown when nothing is next. @default "Nothing is queued" */
	emptyLabel?: ReactNode
	/** How to move an item from the keyboard, read after each item's name. */
	instructionsLabel?: string
	/** Announced once an item is gone. @default "Removed {title} from the queue." */
	removedLabel?: (title: string) => string
}

type QueueApi = { remove: (id: string, title: string, onRemove: () => void) => void }

const QueueContext = createContext<QueueApi | null>(null)

/** The one Board column the items sit in. */
const NEXT = "next"

/**
 * Queue: what is playing and what comes after it, in an order the person can
 * change by drag, by keyboard or from each item's menu.
 *
 *   <Queue current={<TrackRow id={now.id} title={now.title} artwork={cover} current playing={playing} onPlay={toggle} />}
 *     summary="8 songs, 31 min" onMove={move} onClear={clear}>
 *     {next.map((track) => (
 *       <QueueItem key={track.id} id={track.id} title={track.title} subtitle={track.artist} duration={track.duration}
 *         onPlay={() => play(track.id)} onRemove={() => remove(track.id)} />
 *     ))}
 *   </Queue>
 *
 * The moving is Board's, with one column. Give the queue a height (`h-full`,
 * `min-h-0 flex-1`) and what is next scrolls under what is playing.
 */
export function Queue({
	current,
	onMove,
	onClear,
	summary,
	children,
	label = "Queue",
	currentLabel = "Now playing",
	nextLabel = "Next up",
	clearLabel = "Clear",
	emptyLabel = "Nothing is queued",
	instructionsLabel = "Press Space or Enter to pick up this item, the arrow keys to move it, Enter to drop it and Escape to cancel. Delete removes it.",
	removedLabel = (title) => `Removed ${title} from the queue.`,
	className,
	ref,
	...props
}: QueueProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const setRoot = useMemo(() => mergeRefs(ref, rootRef), [ref])
	const headingId = useId()
	const [message, setMessage] = useState("")
	const removed = useRef(removedLabel)
	useIsomorphicLayoutEffect(() => {
		removed.current = removedLabel
	})

	const api = useMemo<QueueApi>(
		() => ({
			remove(id, title, onRemove) {
				const items = () => [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-queue-item]") ?? [])]
				const at = items().findIndex((item) => item.dataset.queueItem === id)
				flushSync(onRemove)
				const left = items()
				// Still there: the app asked first, or refused.
				if (left.some((item) => item.dataset.queueItem === id)) return
				setMessage((last) => (last === removed.current(title) ? `${last}\u00a0` : removed.current(title)))
				// The row took focus with it, and its menu has nothing to return it
				// to. The next item gets it, once the menu has finished closing.
				requestAnimationFrame(() => {
					const active = document.activeElement
					if (active && active !== document.body && !active.closest("[role=menu]")) return
					const next = left[Math.min(at, left.length - 1)]
					;(next ?? rootRef.current)?.focus()
				})
			},
		}),
		[],
	)

	return (
		<QueueContext.Provider value={api}>
			<div
				ref={setRoot}
				role="group"
				aria-label={label}
				tabIndex={-1}
				data-slot="queue"
				className={cn("flex min-h-0 min-w-0 flex-col gap-4 outline-none", className)}
				{...props}
			>
				{current != null ? (
					<section aria-labelledby={headingId} className="flex shrink-0 flex-col gap-1">
						<h3 id={headingId} className="flex min-h-(--control-sm) items-center px-1 text-title-sm">
							{currentLabel}
						</h3>
						<div className="px-1">{current}</div>
					</section>
				) : null}
				<Board
					label={nextLabel}
					instructionsLabel={instructionsLabel}
					onMove={({ id, index }) => onMove({ id, index })}
					className="min-h-0 flex-1"
				>
					<BoardColumn
						id={NEXT}
						title={nextLabel}
						count={summary}
						emptyLabel={emptyLabel}
						action={
							onClear ? (
								<Button variant="ghost" size="sm" disabled={!hasItems(children)} onClick={onClear}>
									{clearLabel}
								</Button>
							) : null
						}
						className="max-w-none basis-full"
					>
						{children}
					</BoardColumn>
				</Board>
				<div role="status" aria-live="polite" className="sr-only">
					{message}
				</div>
			</div>
		</QueueContext.Provider>
	)
}
Queue.displayName = "Queue"

function hasItems(children: ReactNode): boolean {
	return Array.isArray(children) ? children.some(hasItems) : children != null && typeof children !== "boolean"
}

export interface QueueItemProps
	extends Pick<TrackRowProps, "title" | "label" | "subtitle" | "artwork" | "duration" | "playLabel" | "className"> {
	/** Identifies the item in `onMove`. A track queued twice needs two ids. */
	id: string
	/** Skip to this item now. */
	onPlay?: () => void
	/** Take it out of the queue: from its menu, or with Delete. */
	onRemove?: () => void
	/** More rows for its menu, MenuItem elements: go to the album, save. */
	actions?: ReactNode
	/** The menu button's name. @default "Actions for {title}" */
	menuLabel?: (title: string) => string
	/** @default "Play next" */
	playNextLabel?: string
	/** @default "Move up" */
	moveUpLabel?: string
	/** @default "Move down" */
	moveDownLabel?: string
	/** @default "Remove from queue" */
	removeLabel?: string
}

/** One item that comes later. Drag it anywhere on the row, or use its menu. */
export function QueueItem({
	id,
	title,
	label,
	onRemove,
	actions,
	menuLabel = (name) => `Actions for ${name}`,
	playNextLabel,
	moveUpLabel,
	moveDownLabel,
	removeLabel = "Remove from queue",
	className,
	...row
}: QueueItemProps) {
	const queue = useContext(QueueContext)
	if (!queue) throw new Error("QueueItem must be inside a <Queue>.")
	const name = label ?? (typeof title === "string" ? title : id)
	const remove = onRemove && (() => queue.remove(id, name, onRemove))
	return (
		<BoardCard
			id={id}
			label={name}
			variant="plain"
			data-queue-item={id}
			className={cn("group/track", className)}
			onKeyDown={(event) => {
				if (!remove || event.target !== event.currentTarget) return
				if (event.key !== "Delete" && event.key !== "Backspace") return
				event.preventDefault()
				remove()
			}}
		>
			<TrackRow
				{...row}
				id={id}
				title={title}
				label={name}
				menu={
					<OverflowMenu size="icon-sm" label={menuLabel(name)}>
						<MoveItems playNextLabel={playNextLabel} moveUpLabel={moveUpLabel} moveDownLabel={moveDownLabel} />
						{actions != null ? (
							<>
								<MenuSeparator />
								{actions}
							</>
						) : null}
						{remove ? (
							<>
								<MenuSeparator />
								<MenuItem onClick={remove}>{removeLabel}</MenuItem>
							</>
						) : null}
					</OverflowMenu>
				}
			/>
		</BoardCard>
	)
}
QueueItem.displayName = "QueueItem"

/** The way to reorder for anyone who cannot drag. Mounted with the menu, so the place it reads is current. */
function MoveItems({
	playNextLabel = "Play next",
	moveUpLabel = "Move up",
	moveDownLabel = "Move down",
}: Pick<QueueItemProps, "playNextLabel" | "moveUpLabel" | "moveDownLabel">) {
	const { getPosition, moveTo, moveBy } = useBoardCard()
	const [at] = useState(getPosition)
	const first = !at || at.index === 0
	const last = !at || at.index === at.count - 1
	return (
		<>
			<MenuItem disabled={first} onClick={() => moveTo(NEXT, 0)}>
				{playNextLabel}
			</MenuItem>
			<MenuItem disabled={first} onClick={() => moveBy(-1)}>
				{moveUpLabel}
			</MenuItem>
			<MenuItem disabled={last} onClick={() => moveBy(1)}>
				{moveDownLabel}
			</MenuItem>
		</>
	)
}
MoveItems.displayName = "MoveItems"
