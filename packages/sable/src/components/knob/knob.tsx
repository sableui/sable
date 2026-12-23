"use client"

import { type ComponentPropsWithRef, type ReactNode, useMemo } from "react"
import { cn } from "../../lib/cn"
import { pointerAngle, type RangeControlProps, type RangeMap, shortestTurn, useRange } from "../../lib/use-range"
import { knobDialVariants, knobTextVariants } from "./knob.variants"

/** The dial turns from 7:30 to 4:30, the sweep people know from amplifiers. */
const FROM = -135
const SWEEP = 270
/** Pixels of straight drag from one end to the other, whatever the size drawn. */
const TRAVEL = 200
/** How far a drag goes before it has a direction. */
const DECIDE_PX = 3

/**
 * A knob's drag, relative to where it started so a press never jumps the value.
 * One that starts up or down is a straight drag, as audio tools have it. One
 * that starts sideways out on the rim follows the dial round; sideways from the
 * middle, where there is no angle to follow, is a straight drag too. Shift is
 * fine control.
 */
export function knobDrag(): RangeMap {
	let mode: "up" | "across" | "around" | null = null
	let start = { clientX: 0, clientY: 0 }
	let from = start
	const map: RangeMap = (event, element, { fraction, previous }) => {
		const at = { clientX: event.clientX, clientY: event.clientY }
		if (!previous) {
			mode = null
			start = from = at
			return fraction
		}
		if (!mode) {
			const dx = at.clientX - start.clientX
			const dy = at.clientY - start.clientY
			if (Math.hypot(dx, dy) < DECIDE_PX) return fraction
			const box = element.getBoundingClientRect()
			const out = Math.hypot(start.clientX - (box.left + box.width / 2), start.clientY - (box.top + box.height / 2))
			mode = Math.abs(dy) >= Math.abs(dx) ? "up" : out > box.width / 4 ? "around" : "across"
		}
		const moved =
			mode === "up"
				? (from.clientY - at.clientY) / TRAVEL
				: mode === "across"
					? (at.clientX - from.clientX) / TRAVEL
					: shortestTurn(pointerAngle(at, element) - pointerAngle(from, element)) / SWEEP
		from = at
		return fraction + moved * (event.shiftKey ? 0.1 : 1)
	}
	map.touchAction = "none"
	return map
}

/** What a `render` function draws from. */
export interface KnobRenderState {
	value: number
	/** Where the value sits in the range, from 0 to 1. */
	fraction: number
	/** Where fill starts, from 0 to 1: 0, or the centre when `bipolar`. */
	origin: number
	/** The indicator's turn in degrees clockwise from 12 o'clock, -135 to 135. */
	angle: number
	dragging: boolean
	/** Spread on the one element that is the control. */
	props: RangeControlProps & { onDoubleClick: () => void }
}

export interface KnobProps
	extends Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "aria-label" | "onChange"> {
	value?: number
	/** The initial value when uncontrolled, and what double-click and Delete go back to. */
	defaultValue?: number
	/** Every change, live. */
	onValueChange?: (value: number) => void
	/** Once per gesture, when it settles: on release, per key press, per wheel step. */
	onValueCommitted?: (value: number) => void
	/** @default 0 */
	min?: number
	/** @default 100 */
	max?: number
	/** What an arrow key or a wheel notch moves, and what a drag snaps to. @default 1 */
	step?: number
	/** What Page Up, Page Down, or Shift with an arrow moves. @default ten steps */
	largeStep?: number
	/** The accessible name, also shown under the dial. */
	label: string
	/** Show the name under the dial. Off only where something beside it already names it. @default true */
	showLabel?: boolean
	/** Show the value under the dial. @default true */
	showValue?: boolean
	/** The value as shown and spoken: `(v) => v + " dB"`. */
	formatValue?: (value: number) => string
	/** What is spoken, when that should differ from what is shown: "20 percent left" for "L20". */
	valueText?: (value: number) => string
	/** Fill from the centre instead of the start, for pan, balance or a boost and cut. */
	bipolar?: boolean
	/** Marks around the dial, evenly spaced from end to end. @default 0 */
	ticks?: number
	/** @default "md" */
	size?: "sm" | "md" | "lg"
	disabled?: boolean
	/** Focusable and announced, but it cannot be turned. */
	readOnly?: boolean
	/** Submits the value with a form under this name. */
	name?: string
	/** Draw the dial yourself. Spread `props` on the element that is the control. */
	render?: (state: KnobRenderState) => ReactNode
}

const point = (fraction: number, radius: number) => {
	const angle = ((FROM + fraction * SWEEP) * Math.PI) / 180
	return `${(50 + radius * Math.sin(angle)).toFixed(2)} ${(50 - radius * Math.cos(angle)).toFixed(2)}`
}
const arc = (from: number, to: number, radius: number) =>
	`M ${point(from, radius)} A ${radius} ${radius} 0 ${(to - from) * SWEEP > 180 ? 1 : 0} 1 ${point(to, radius)}`

/**
 * Knob: a rotary control for a value people set by feel, such as a level, a pan
 * or a threshold.
 *
 *   <Knob label="Gain" min={-24} max={24} bipolar defaultValue={0} formatValue={(v) => `${v} dB`} />
 *
 * Drag up and down anywhere on it, or sideways round its rim. Built on
 * `useRange`; `render` swaps the dial for one the app draws and keeps the rest.
 */
export function Knob({
	value: valueProp,
	defaultValue,
	onValueChange,
	onValueCommitted,
	min = 0,
	max = 100,
	step = 1,
	largeStep,
	label,
	showLabel = true,
	showValue = true,
	formatValue,
	valueText = formatValue,
	bipolar = false,
	ticks = 0,
	size = "md",
	disabled = false,
	readOnly = false,
	name,
	render,
	className,
	...props
}: KnobProps) {
	const map = useMemo(knobDrag, [])
	// Zero is the centre of a boost and cut even when its ends differ (-24 to +6).
	const centre = min < 0 && max > 0 ? 0 : (min + max) / 2
	const home = defaultValue ?? (bipolar ? centre : undefined)
	const { value, fraction, dragging, controlProps, setValue } = useRange({
		value: valueProp,
		defaultValue: home,
		onValueChange: onValueChange && ((next) => onValueChange(next)),
		onValueCommitted,
		min,
		max,
		step,
		largeStep,
		label,
		valueText,
		map,
		wheel: true,
		disabled,
		readOnly,
	})
	const reset = () => {
		if (home !== undefined) setValue(home)
	}
	const dial: KnobRenderState["props"] = {
		...controlProps,
		onDoubleClick: reset,
		onKeyDown: (event) => {
			if (event.key === "Delete" || event.key === "Backspace") {
				event.preventDefault()
				reset()
			} else controlProps.onKeyDown(event)
		},
	}
	const origin = bipolar && max > min ? (centre - min) / (max - min) : 0
	const angle = FROM + fraction * SWEEP

	return (
		<div
			data-slot="knob"
			data-size={size}
			data-disabled={disabled ? "" : undefined}
			className={cn("inline-flex min-w-0 flex-col items-center gap-1 data-[disabled]:opacity-50", className)}
			{...props}
		>
			{render ? (
				render({ value, fraction, origin, angle, dragging, props: dial })
			) : (
				<div data-slot="knob-dial" {...dial} className={cn(knobDialVariants({ size, ticks: ticks > 1 }))}>
					<svg viewBox="0 0 100 100" aria-hidden focusable="false" className="size-full overflow-visible" fill="none">
						{Array.from({ length: ticks > 1 ? ticks : 0 }, (_, i) => (
							<path
								key={i}
								data-slot="knob-tick"
								d={`M ${point(i / (ticks - 1), 53)} L ${point(i / (ticks - 1), 58)}`}
								strokeWidth={2}
								className="stroke-muted-foreground"
							/>
						))}
						<path d={arc(0, 1, 46)} strokeWidth={6} strokeLinecap="round" className="stroke-[var(--slider-track,var(--secondary))]" />
						{fraction !== origin ? (
							<path
								data-slot="knob-fill"
								d={arc(Math.min(origin, fraction), Math.max(origin, fraction), 46)}
								strokeWidth={6}
								strokeLinecap="round"
								className="stroke-[var(--slider-fill,var(--primary-mark))]"
							/>
						) : null}
						<circle cx={50} cy={50} r={35} strokeWidth={2} className="fill-background stroke-input" />
						<path
							data-slot="knob-indicator"
							d="M 50 20 V 33"
							strokeWidth={6}
							strokeLinecap="round"
							transform={`rotate(${angle} 50 50)`}
							className="stroke-foreground"
						/>
					</svg>
				</div>
			)}
			{/* The slider already says both. */}
			{showLabel ? (
				<span aria-hidden data-slot="knob-label" className={cn(knobTextVariants({ size }), "text-foreground")}>
					{label}
				</span>
			) : null}
			{showValue ? (
				<span aria-hidden data-slot="knob-value" className="text-caption text-muted-foreground tabular-nums">
					{formatValue ? formatValue(value) : value}
				</span>
			) : null}
			{name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
		</div>
	)
}
Knob.displayName = "Knob"
