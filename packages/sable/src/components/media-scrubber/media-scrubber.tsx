"use client"

import { type ComponentPropsWithRef, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react"
import { cn } from "../../lib/cn"
import { formatMediaTime, speakMediaTime } from "../../lib/media-time"
import { SliderControl, SliderIndicator, SliderRoot, SliderThumb, SliderTrack } from "../slider"

/** A seek the media has not caught up with is dropped after this long. */
const SETTLE_MS = 1000

export interface MediaScrubberProps
	extends Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "aria-label" | "onChange"> {
	/** Where playback is, in seconds. */
	position: number
	/** How long it is, in seconds. Not known yet (NaN, 0, Infinity) disables the scrubber. */
	duration: number
	/** Seconds loaded so far, drawn under the played part. */
	buffered?: number
	/** Seek here. Called once per gesture, on release, and once per key press. */
	onSeek?: (seconds: number) => void
	/** Called with every position the thumb passes during a drag, for a live preview. */
	onScrub?: (seconds: number) => void
	/** What the trailing time counts: what is left, or the whole length. @default "remaining" */
	endTime?: "remaining" | "total"
	/**
	 * `md` has the times either side. `sm` is the rail alone, thinner, with its
	 * thumb shown on hover and focus: for a compact player that shows the time
	 * elsewhere or not at all.
	 * @default "md"
	 */
	size?: "sm" | "md"
	/** Seconds an arrow key moves. @default 5 */
	step?: number
	/** Seconds Page Up, Page Down or Shift with an arrow moves. @default 30 */
	largeStep?: number
	disabled?: boolean
	/** The slider's accessible name. @default "Seek" */
	label?: string
	/** What is announced for a position. @default "1 minute 24 seconds of 3 minutes 40 seconds" */
	valueLabel?: (position: number, duration: number) => string
}

/**
 * MediaScrubber: the seek bar of a player. It draws where playback is and asks
 * for another place; the app owns the media.
 *
 *   <MediaScrubber position={audio.currentTime} duration={audio.duration}
 *     buffered={loaded} onSeek={(seconds) => { audio.currentTime = seconds }} />
 *
 * A drag moves the thumb and the times but seeks once, on release, so dragging
 * across a streamed file does not request every second of it. `onScrub` reports
 * the drag as it happens. After a seek the thumb holds its new place until
 * `position` next changes, instead of jumping back while the media catches up.
 *
 * Built on Slider's parts, so the pointer, RTL and ARIA behaviour are Slider's.
 */
export function MediaScrubber({
	position,
	duration,
	buffered,
	onSeek,
	onScrub,
	endTime = "remaining",
	size = "md",
	step = 5,
	largeStep = 30,
	disabled = false,
	label = "Seek",
	valueLabel = (at, total) => `${speakMediaTime(at)} of ${speakMediaTime(total)}`,
	className,
	onPointerMove,
	onPointerLeave,
	...props
}: MediaScrubberProps) {
	const railRef = useRef<HTMLDivElement>(null)
	const [hovered, setHovered] = useState<number | null>(null)
	// Where the person put the thumb: while dragging, and after release until
	// `position` moves off the value it had then.
	const [held, setHeld] = useState<{ at: number; from: number; dragging: boolean } | null>(null)

	const known = Number.isFinite(duration) && duration > 0
	const inert = disabled || !known
	const total = known ? duration : 1
	const clamp = (seconds: number) => Math.min(total, Math.max(0, Number.isFinite(seconds) ? seconds : 0))
	const holding = held !== null && (held.dragging || Object.is(held.from, position))
	const shown = known ? clamp(holding ? held.at : position) : 0
	const dragging = holding && held.dragging

	// Media that refused the seek never moves `position`; show the truth again.
	useEffect(() => {
		if (!held || held.dragging) return
		const timer = window.setTimeout(() => setHeld(null), SETTLE_MS)
		return () => window.clearTimeout(timer)
	}, [held])

	const seek = (seconds: number) => {
		const at = clamp(seconds)
		setHeld({ at, from: position, dragging: false })
		onSeek?.(at)
	}

	// Slider steps by its own `step`, which is also what a drag snaps to: five
	// seconds is right for an arrow and far too coarse for a pointer. So arrows
	// are taken on the way down, before the slider's own input sees them.
	const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (inert) return
		const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
		const by = {
			ArrowRight: rtl ? -1 : 1,
			ArrowLeft: rtl ? 1 : -1,
			ArrowUp: 1,
			ArrowDown: -1,
		}[event.key]
		if (!by || event.metaKey || event.ctrlKey || event.altKey) return
		event.preventDefault()
		event.stopPropagation()
		seek(shown + by * (event.shiftKey ? largeStep : step))
	}

	const secondsAt = (event: PointerEvent) => {
		const rail = railRef.current
		const box = rail?.getBoundingClientRect()
		if (!rail || !box?.width) return null
		const along = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
		return (getComputedStyle(rail).direction === "rtl" ? 1 - along : along) * total
	}

	const preview = inert ? null : dragging ? shown : hovered
	const share = (seconds: number) => `${(clamp(seconds) / total) * 100}%`
	const full = size === "md"
	const time = (text: string, longest: string, end: boolean) => (
		// The slider already says both times in words.
		<span
			aria-hidden
			data-slot="media-scrubber-time"
			style={{ minWidth: `${longest.length}ch` }}
			className={cn("shrink-0 text-caption text-muted-foreground tabular-nums", end ? "text-start" : "text-end")}
		>
			{text}
		</span>
	)
	const clock = formatMediaTime(total, total)

	return (
		<div
			data-slot="media-scrubber"
			data-size={size}
			data-disabled={inert ? "" : undefined}
			className={cn("group/scrubber flex w-full min-w-0 items-center gap-2", className)}
			{...props}
		>
			{full ? time(known ? formatMediaTime(shown, duration) : "--:--", clock, false) : null}
			<div
				ref={railRef}
				className="relative min-w-0 flex-1"
				onKeyDownCapture={onKeyDown}
				onPointerMove={(event) => {
					onPointerMove?.(event)
					// A finger covers what it points at; its time shows while it drags.
					if (event.pointerType !== "touch") setHovered(secondsAt(event))
				}}
				onPointerLeave={(event) => {
					onPointerLeave?.(event)
					setHovered(null)
				}}
			>
				<SliderRoot
					value={shown}
					min={0}
					max={total}
					// Fine enough that a drag across a short clip is smooth.
					step={total < 120 ? 0.1 : 1}
					largeStep={largeStep}
					disabled={inert}
					onValueChange={(next) => {
						const at = next as number
						setHeld({ at, from: position, dragging: true })
						onScrub?.(at)
					}}
					onValueCommitted={(next) => seek(next as number)}
				>
					<SliderControl className={full ? undefined : "h-6"}>
						<SliderTrack className={full ? undefined : "h-1"}>
							{buffered !== undefined && known ? (
								<span
									aria-hidden
									data-slot="media-scrubber-buffered"
									style={{ width: share(buffered) }}
									className="absolute inset-y-0 start-0 rounded-full bg-foreground/15"
								/>
							) : null}
							<SliderIndicator />
							<SliderThumb
								data-slot="media-scrubber-thumb"
								aria-label={label}
								getAriaValueText={(_, at) => valueLabel(at, total)}
								className={cn(
									inert && "opacity-0",
									!full &&
										"opacity-0 group-hover/scrubber:opacity-100 has-[:focus-visible]:opacity-100 data-[dragging]:opacity-100",
								)}
							/>
						</SliderTrack>
					</SliderControl>
				</SliderRoot>
				{preview !== null ? (
					<span
						aria-hidden
						data-slot="media-scrubber-preview"
						style={{ insetInlineStart: `clamp(1.25rem, ${share(preview)}, calc(100% - 1.25rem))` }}
						className="pointer-events-none absolute bottom-full z-1 -translate-x-1/2 rounded-sm border border-border-floating bg-popover px-1.5 py-0.5 text-caption text-popover-foreground tabular-nums shadow-md rtl:translate-x-1/2"
					>
						{formatMediaTime(preview, duration)}
					</span>
				) : null}
			</div>
			{full
				? time(
						!known ? "--:--" : endTime === "total" ? formatMediaTime(duration) : `-${formatMediaTime(duration - shown, duration)}`,
						endTime === "total" ? clock : `-${clock}`,
						true,
					)
				: null}
		</div>
	)
}
MediaScrubber.displayName = "MediaScrubber"
