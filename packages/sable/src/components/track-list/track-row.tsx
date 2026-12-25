"use client"

import { type ComponentPropsWithRef, type ReactNode, useRef } from "react"
import { cn } from "../../lib/cn"
import { PlayPauseGlyph } from "../../lib/glyphs"
import { formatMediaTime } from "../../lib/media-time"
import { Button } from "../button"
import { LikeButton } from "../like-button"
import { PlayingIndicator } from "../playing-indicator"
import { onControl, useTrackList } from "./track-list"

export interface TrackRowProps extends Omit<ComponentPropsWithRef<"div">, "id" | "title" | "children" | "role"> {
	/** Identifies the row in the list and its selection. */
	id: string
	title: ReactNode
	/** The title as plain text, for the names of the row's buttons. Required when `title` is not a string. */
	label?: string
	/** The artist, usually. */
	subtitle?: ReactNode
	/** Its place in the list. It gives way to the play button on hover and focus, and to the bars while current. */
	number?: number
	/** The cover, filling a square the row sizes: a MediaImage. With no `number`, play sits on it. */
	artwork?: ReactNode
	/** A second column, the album or the date added, shown when the list is wide enough. */
	detail?: ReactNode
	/** Length in seconds. */
	duration?: number
	/** The loaded track, playing or paused. */
	current?: boolean
	/** Whether the player is playing. Only the current row reads it. */
	playing?: boolean
	/** Play this track, or on the current row, play or pause. Omit it for a track that cannot be played. */
	onPlay?: () => void
	saved?: boolean
	/** Shows the save control. */
	onSavedChange?: (saved: boolean) => void
	/** The row's menu: an OverflowMenu at `icon-sm`. */
	menu?: ReactNode
	/** @default "Play {title}" */
	playLabel?: (title: string) => string
	/** @default "Pause {title}" */
	pauseLabel?: (title: string) => string
	/** The save control's name; pressed says whether it is. @default "Save {title}" */
	saveLabel?: (title: string) => string
}

/*
 * Out of sight until the row is pointed at or worked in, and out of the Tab
 * order with it: a hundred rows are otherwise three hundred stops. Where there
 * is no hover nothing is hidden.
 */
const QUIET =
	"[@media(hover:hover)]:invisible group-hover/track:visible group-focus-within/track:visible group-data-[touched]/track:visible has-[[aria-expanded=true]]:visible"

/** One track. In a TrackList it is a row of the grid; on its own it is a plain row. */
export function TrackRow({
	id,
	title,
	label,
	subtitle,
	number,
	artwork,
	detail,
	duration,
	current = false,
	playing = false,
	onPlay,
	saved = false,
	onSavedChange,
	menu,
	playLabel = (name) => `Play ${name}`,
	pauseLabel = (name) => `Pause ${name}`,
	saveLabel = (name) => `Save ${name}`,
	className,
	onClick,
	onDoubleClick,
	onPointerDown,
	onKeyDown,
	...props
}: TrackRowProps) {
	const list = useTrackList()
	const pointer = useRef("mouse")
	const name = label ?? (typeof title === "string" ? title : id)
	const active = current && playing
	const cell = list ? ({ role: "gridcell" } as const) : null
	const selected = list?.selected.has(id) ?? false
	const onArtwork = number === undefined && artwork != null

	const play = onPlay ? (
		<Button
			variant={onArtwork ? "on-color-ghost" : "ghost"}
			size="icon-sm"
			aria-label={active ? pauseLabel(name) : playLabel(name)}
			onClick={onPlay}
			className={cn(
				// Unseen over the number or the cover, still there for a tap, Tab and
				// a screen reader. In a list the row itself plays on Enter, so with
				// hover the button is not there at all until it shows.
				"opacity-0",
				list && "[@media(hover:hover)]:invisible",
				"group-hover/track:visible group-hover/track:opacity-100 group-focus-within/track:visible group-focus-within/track:opacity-100",
			)}
		>
			<PlayPauseGlyph playing={active} />
		</Button>
	) : null
	/** What the play button covers. */
	const resting = onPlay && "group-hover/track:opacity-0 group-focus-within/track:opacity-0"

	return (
		<div
			role={list ? "row" : undefined}
			tabIndex={list ? (list.stop === id ? 0 : -1) : undefined}
			aria-current={current ? "true" : undefined}
			aria-selected={list?.selectable ? selected : undefined}
			data-slot="track-row"
			data-track-row={id}
			data-touched={list?.touched === id ? "" : undefined}
			data-selected={selected ? "" : undefined}
			className={cn(
				"group/track flex min-h-(--control-cta) w-full min-w-0 items-center gap-3 rounded-md px-2 py-1 text-start sable-surface-interactive motion-interactive",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
				list?.selectable && "select-none",
				className,
			)}
			onPointerDown={(event) => {
				onPointerDown?.(event)
				pointer.current = event.pointerType
			}}
			onClick={(event) => {
				onClick?.(event)
				if (event.defaultPrevented || onControl(event)) return
				// A finger has no double-click: a tap plays.
				if (pointer.current === "touch") return onPlay?.()
				list?.select(id, { toggle: event.metaKey || event.ctrlKey, range: event.shiftKey })
			}}
			onDoubleClick={(event) => {
				onDoubleClick?.(event)
				if (event.defaultPrevented || onControl(event) || pointer.current === "touch") return
				onPlay?.()
			}}
			onKeyDown={(event) => {
				onKeyDown?.(event)
				if (event.defaultPrevented || !list) return
				if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
					// Held down, it acts once, and Space still must not scroll the page.
					event.preventDefault()
					if (event.repeat) return
					if (event.key === " " && list.selectable) return list.select(id, { toggle: true })
					return onPlay?.()
				}
				list.keyDown(event, id)
			}}
			{...props}
		>
			{onArtwork ? null : (
				<div {...cell} className="grid w-(--control-sm) shrink-0 place-items-center *:[grid-area:1/1]">
					{current ? (
						<PlayingIndicator playing={playing} className={cn(resting)} />
					) : (
						<span className={cn("text-body-sm text-muted-foreground tabular-nums", resting)}>{number}</span>
					)}
					{play}
				</div>
			)}
			{artwork != null ? (
				<div {...cell} className="relative size-10 shrink-0 overflow-hidden rounded-xs">
					{artwork}
					{onArtwork ? (
						<>
							<span
								aria-hidden
								className={cn(
									"pointer-events-none absolute inset-0 bg-overlay/50 motion-interactive",
									!current && "opacity-0",
									onPlay && "group-hover/track:opacity-100 group-focus-within/track:opacity-100",
								)}
							/>
							<div className="absolute inset-0 grid place-items-center text-overlay-foreground *:[grid-area:1/1]">
								{current ? <PlayingIndicator playing={playing} className={cn("text-current", resting)} /> : null}
								{play}
							</div>
						</>
					) : null}
				</div>
			) : null}
			<div {...cell} className="flex min-w-0 flex-1 flex-col">
				<span
					title={typeof title === "string" ? title : undefined}
					className={cn("truncate text-title-sm", current ? "text-primary" : "text-foreground")}
				>
					{title}
				</span>
				{subtitle != null ? (
					<span
						title={typeof subtitle === "string" ? subtitle : undefined}
						className="truncate text-body-sm text-muted-foreground"
					>
						{subtitle}
					</span>
				) : null}
			</div>
			{detail != null ? (
				<div {...cell} className="hidden min-w-0 flex-1 truncate text-body-sm text-muted-foreground @2xl/tracks:block">
					{detail}
				</div>
			) : null}
			{onSavedChange ? (
				<div {...cell} className={cn("flex shrink-0", list && !saved && QUIET)}>
					<LikeButton label={saveLabel(name)} pressed={saved} onPressedChange={onSavedChange} />
				</div>
			) : null}
			{duration !== undefined ? (
				<div {...cell} className="min-w-[5ch] shrink-0 text-end text-body-sm text-muted-foreground tabular-nums">
					{formatMediaTime(duration)}
				</div>
			) : null}
			{menu != null ? (
				<div {...cell} className={cn("flex shrink-0", list && QUIET)}>
					{menu}
				</div>
			) : null}
		</div>
	)
}
TrackRow.displayName = "TrackRow"
