"use client"

import type { ComponentPropsWithRef } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { Button } from "../button"

/** What happens at the end: stop, start the list again, or play this one again. */
export type PlayerRepeat = "off" | "all" | "one"

const NEXT_REPEAT: Record<PlayerRepeat, PlayerRepeat> = { off: "all", all: "one", one: "off" }

export interface PlayerTransportProps extends Omit<ComponentPropsWithRef<"div">, "children" | "aria-label"> {
	playing: boolean
	onPlayingChange?: (playing: boolean) => void
	/** Shows Previous. Most players restart the track first when it is a few seconds in. */
	onPrevious?: () => void
	/** Shows Next. */
	onNext?: () => void
	previousDisabled?: boolean
	nextDisabled?: boolean
	/** The play button waits: the media is loading or stalled. */
	loading?: boolean
	/** Nothing to play. */
	disabled?: boolean
	/** Shuffle on or off. Shown when `onShuffleChange` is given. */
	shuffle?: boolean
	onShuffleChange?: (shuffle: boolean) => void
	/** Shown when `onRepeatChange` is given. Each press goes off, all, one. */
	repeat?: PlayerRepeat
	onRepeatChange?: (repeat: PlayerRepeat) => void
	/** Names the group. @default "Playback" */
	label?: string
	/** @default "Play" */
	playLabel?: string
	/** @default "Pause" */
	pauseLabel?: string
	/** @default "Previous" */
	previousLabel?: string
	/** @default "Next" */
	nextLabel?: string
	/** @default "Shuffle" */
	shuffleLabel?: string
	/** @default "Repeat", or "Repeat one" */
	repeatLabel?: (repeat: PlayerRepeat) => string
}

/** The two weights stacked, so play turns into pause in place. */
export function PlayPauseGlyph({ playing }: { playing: boolean }) {
	return (
		<span className="motion-icon-swap">
			<span aria-hidden={playing} className="inline-flex">
				<Icon name="play" variant="solid" />
			</span>
			<span aria-hidden={!playing} className="inline-flex">
				<Icon name="pause" variant="solid" />
			</span>
		</span>
	)
}
PlayPauseGlyph.displayName = "PlayPauseGlyph"

/** Previous, play or pause, next, with shuffle and repeat when their handlers are given. */
export function PlayerTransport({
	playing,
	onPlayingChange,
	onPrevious,
	onNext,
	previousDisabled = false,
	nextDisabled = false,
	loading = false,
	disabled = false,
	shuffle = false,
	onShuffleChange,
	repeat = "off",
	onRepeatChange,
	label = "Playback",
	playLabel = "Play",
	pauseLabel = "Pause",
	previousLabel = "Previous",
	nextLabel = "Next",
	shuffleLabel = "Shuffle",
	repeatLabel = (mode) => (mode === "one" ? "Repeat one" : "Repeat"),
	className,
	...props
}: PlayerTransportProps) {
	return (
		<div
			role="group"
			aria-label={label}
			data-slot="player-transport"
			className={cn("flex items-center gap-1", className)}
			{...props}
		>
			{onShuffleChange ? (
				<Button
					variant={shuffle ? "secondary" : "ghost"}
					size="icon-sm"
					aria-label={shuffleLabel}
					aria-pressed={shuffle}
					disabled={disabled}
					onClick={() => onShuffleChange(!shuffle)}
					className="@max-3xl/player:hidden"
				>
					<Icon name="shuffle" />
				</Button>
			) : null}
			{onPrevious ? (
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={previousLabel}
					disabled={disabled || previousDisabled}
					onClick={onPrevious}
					className="@max-md/player:hidden"
				>
					<Icon name="previous" variant="solid" />
				</Button>
			) : null}
			<Button
				size="icon"
				aria-label={playing ? pauseLabel : playLabel}
				loading={loading}
				disabled={disabled}
				onClick={() => onPlayingChange?.(!playing)}
			>
				<PlayPauseGlyph playing={playing} />
			</Button>
			{onNext ? (
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={nextLabel}
					disabled={disabled || nextDisabled}
					onClick={onNext}
				>
					<Icon name="next" variant="solid" />
				</Button>
			) : null}
			{onRepeatChange ? (
				<Button
					variant={repeat === "off" ? "ghost" : "secondary"}
					size="icon-sm"
					aria-label={repeatLabel(repeat)}
					aria-pressed={repeat !== "off"}
					disabled={disabled}
					onClick={() => onRepeatChange(NEXT_REPEAT[repeat])}
					className="@max-3xl/player:hidden"
				>
					<Icon name={repeat === "one" ? "repeat-one" : "repeat"} />
				</Button>
			) : null}
		</div>
	)
}
PlayerTransport.displayName = "PlayerTransport"
