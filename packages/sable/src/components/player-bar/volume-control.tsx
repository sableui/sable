"use client"

import { type ComponentPropsWithRef, useRef, useState } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { Button } from "../button"
import { Slider } from "../slider"

export interface VolumeControlProps
	extends Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "aria-label" | "onChange"> {
	/** From 0 to 1, as an audio element has it. */
	value?: number
	/** @default 1 */
	defaultValue?: number
	onValueChange?: (value: number) => void
	/** Silent, with the volume kept for later. */
	muted?: boolean
	/** @default false */
	defaultMuted?: boolean
	onMutedChange?: (muted: boolean) => void
	disabled?: boolean
	/** The slider's name. @default "Volume" */
	label?: string
	/** @default "Mute" */
	muteLabel?: string
	/** @default "Unmute" */
	unmuteLabel?: string
	/** Announced as the slider's value while muted. @default "Muted" */
	mutedLabel?: string
}

/**
 * A mute button and a volume slider. Muting keeps the volume, and unmuting
 * goes back to it, or from zero to the last volume heard. While muted the
 * slider reads zero: a key that raises it unmutes and steps from the kept
 * volume, a drag or a press on the track unmutes at the value it picks, and a
 * key that lowers it does nothing, since asking for quieter must not make sound.
 * In a compact PlayerBar only the mute button stays, and on a phone's width
 * neither does, since a phone has buttons for it.
 */
export function VolumeControl({
	value: valueProp,
	defaultValue = 1,
	onValueChange,
	muted: mutedProp,
	defaultMuted = false,
	onMutedChange,
	disabled = false,
	label = "Volume",
	muteLabel = "Mute",
	unmuteLabel = "Unmute",
	mutedLabel = "Muted",
	className,
	...props
}: VolumeControlProps) {
	const [innerValue, setInnerValue] = useState(defaultValue)
	const [innerMuted, setInnerMuted] = useState(defaultMuted)
	const value = Math.min(1, Math.max(0, valueProp ?? innerValue))
	const muted = mutedProp ?? innerMuted
	const silent = muted || value === 0
	const heard = useRef(value || 0.5)

	const changeValue = (next: number) => {
		if (next > 0) heard.current = next
		if (valueProp === undefined) setInnerValue(next)
		onValueChange?.(next)
	}
	const changeMuted = (next: boolean) => {
		if (mutedProp === undefined) setInnerMuted(next)
		onMutedChange?.(next)
	}

	return (
		<div
			role="group"
			aria-label={label}
			data-slot="volume-control"
			data-muted={silent ? "" : undefined}
			className={cn("flex items-center gap-1 @max-md/player:hidden", className)}
			{...props}
		>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={silent ? unmuteLabel : muteLabel}
				disabled={disabled}
				onClick={() => {
					if (!silent) {
						heard.current = value
						return changeMuted(true)
					}
					if (value === 0) changeValue(heard.current)
					if (muted) changeMuted(false)
				}}
			>
				<Icon name={silent ? "volume-off" : value < 0.5 ? "volume-low" : "volume"} />
			</Button>
			<Slider
				aria-label={label}
				value={muted ? 0 : Math.round(value * 100)}
				min={0}
				max={100}
				step={1}
				disabled={disabled}
				getAriaValueText={(_, at) => (muted ? mutedLabel : `${at}%`)}
				onValueChange={(next, { reason }) => {
					// Muted, the slider sits at zero, so a key's step arrives counted from there.
					const kept = muted && reason === "keyboard" ? Math.round(value * 100) : 0
					changeValue(Math.min(100, kept + next) / 100)
					if (muted && next > 0) changeMuted(false)
				}}
				className="w-24 shrink-0 @max-3xl/player:hidden"
			/>
		</div>
	)
}
VolumeControl.displayName = "VolumeControl"
