"use client"

import {
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react"

/** What a mapper is told about the drag it is part of. */
export interface RangeMapContext {
	/** Where the control stands now, from 0 to 1, before rounding to `step`. */
	fraction: number
	/** The pointer's last place in this drag. Null on the press itself. */
	previous: { clientX: number; clientY: number } | null
}

/**
 * Turns a pointer's place into a fraction of the range, 0 at `min` and 1 at
 * `max`. `element` is what the hook measures against: the element holding
 * `areaRef`, or the control. Results outside 0 to 1 are clamped, and null
 * leaves the value where it is.
 */
export interface RangeMap {
	(event: PointerEvent, element: Element, context: RangeMapContext): number | null
	/** Whether Left and Right swap in a right-to-left page, because the drawing does. */
	mirrors?: boolean
	/** Which scrolling a finger can still start on the control. Without it, none. */
	touchAction?: CSSProperties["touchAction"]
	/** Announced when the control runs up and down. */
	orientation?: "vertical"
	/**
	 * The value grows against its axis's usual direction: downwards when vertical,
	 * towards the start edge when not. The keys along that axis turn round with it.
	 */
	inverted?: boolean
}

export interface LinearRangeOptions {
	/** Start from the other end: the top of a vertical range, the end edge of a horizontal one. @default false */
	inverted?: boolean
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const isRtl = (element: Element) => getComputedStyle(element).direction === "rtl"

/**
 * Along the element's width (from the start edge) or its height (from the
 * bottom). `inverted` runs it from the other end: a cue sheet read downwards is
 * `linearRange("vertical", { inverted: true })`.
 */
export function linearRange(orientation: "horizontal" | "vertical" = "horizontal", { inverted = false }: LinearRangeOptions = {}): RangeMap {
	const vertical = orientation === "vertical"
	const map: RangeMap = (event, element) => {
		const box = element.getBoundingClientRect()
		if (vertical) {
			if (!box.height) return null
			return (inverted ? event.clientY - box.top : box.bottom - event.clientY) / box.height
		}
		if (!box.width) return null
		return (isRtl(element) !== inverted ? box.right - event.clientX : event.clientX - box.left) / box.width
	}
	map.mirrors = !vertical
	// Across the drag axis the page still scrolls under a finger.
	map.touchAction = vertical ? "pan-x" : "pan-y"
	if (vertical) map.orientation = "vertical"
	if (inverted) map.inverted = true
	return map
}

export interface AngularRangeOptions {
	/** The angle at `min`, in degrees clockwise from 12 o'clock, as CSS `rotate` counts. */
	from: number
	/** The angle at `max`. Less than `from` runs counter-clockwise. */
	to: number
	/** The centre of rotation as fractions of the measured element, from its top left. @default { x: 0.5, y: 0.5 } */
	pivot?: { x: number; y: number }
}

const mod360 = (degrees: number) => ((degrees % 360) + 360) % 360
/** The short way round, from -180 to 180. */
export const shortestTurn = (degrees: number) => mod360(degrees + 180) - 180

/** Degrees clockwise from 12 o'clock of a pointer around a point in the element. */
export function pointerAngle(
	at: { clientX: number; clientY: number },
	element: Element,
	pivot: { x: number; y: number } = { x: 0.5, y: 0.5 },
): number {
	const box = element.getBoundingClientRect()
	const x = at.clientX - (box.left + box.width * pivot.x)
	const y = at.clientY - (box.top + box.height * pivot.y)
	return (Math.atan2(x, -y) * 180) / Math.PI
}

/**
 * Around a pivot, between two angles: a dial, a gauge's needle, an arm. A press
 * outside the sweep goes to the nearer end. A drag past an end stays there
 * rather than jumping to the other one.
 */
export function angularRange({ from, to, pivot }: AngularRangeOptions): RangeMap {
	const sweep = to - from
	const map: RangeMap = (event, element, { fraction, previous }) => {
		if (!sweep) return null
		const angle = pointerAngle(event, element, pivot)
		if (previous) return fraction + shortestTurn(angle - (from + fraction * sweep)) / sweep
		const length = Math.abs(sweep)
		const along = mod360((angle - from) * Math.sign(sweep))
		if (along <= length) return along / length
		return along - length < (360 - length) / 2 ? 1 : 0
	}
	map.touchAction = "none"
	return map
}

/**
 * What changed the value. `cancel` is a drag given up with Escape, or taken back
 * by the browser (a finger that turned out to be scrolling): the value returns to
 * where it started, and nothing is committed.
 */
export type RangeChangeSource = "pointer" | "key" | "wheel" | "reset" | "cancel"

export interface UseRangeOptions {
	value?: number
	/** The initial value when uncontrolled. @default min */
	defaultValue?: number
	/** Every change, live: each move of a drag, each key press. */
	onValueChange?: (value: number, details: { source: RangeChangeSource }) => void
	/** Once per gesture, when it settles: on release, and with each key press. */
	onValueCommitted?: (value: number) => void
	/** @default 0 */
	min?: number
	/** @default 100 */
	max?: number
	/** What an arrow key moves. @default 1 */
	step?: number
	/** What Page Up, Page Down, or Shift with an arrow moves. @default ten steps */
	largeStep?: number
	/** What a drag snaps to, when that should be finer than an arrow. @default step */
	pointerStep?: number
	/** The slider's accessible name. */
	label: string
	/** What is announced for a value, when the number alone is wrong. */
	valueText?: (value: number) => string
	/** Pointer to fraction: `linearRange()`, `angularRange()` or your own. @default linearRange() */
	map?: RangeMap
	/** Let the wheel move the value by steps, only while the control has focus. @default false */
	wheel?: boolean
	disabled?: boolean
	/** Focusable and announced, but it cannot be changed. */
	readOnly?: boolean
}

/** Spread on the one element that is the control. */
export interface RangeControlProps {
	ref: (element: Element | null) => (() => void) | undefined
	role: "slider"
	tabIndex: number
	"aria-label": string
	"aria-valuemin": number
	"aria-valuemax": number
	"aria-valuenow": number
	"aria-valuetext": string | undefined
	"aria-orientation": "vertical" | undefined
	"aria-disabled": true | undefined
	"aria-readonly": true | undefined
	"data-dragging": "" | undefined
	"data-disabled": "" | undefined
	"data-readonly": "" | undefined
	style: CSSProperties
	onPointerDown: (event: ReactPointerEvent<Element>) => void
	onKeyDown: (event: ReactKeyboardEvent<Element>) => void
	onDragStart: (event: { preventDefault: () => void }) => void
}

export interface UseRangeResult {
	value: number
	/** Where the value sits in the range, from 0 to 1. Draw from this. */
	fraction: number
	dragging: boolean
	controlProps: RangeControlProps
	/**
	 * Optional: the element pointers are measured against, when it is not the
	 * control. Put it on the still element around a control that itself moves.
	 */
	areaRef: (element: Element | null) => void
	/** Set and commit a value from elsewhere, such as a reset. */
	setValue: (value: number) => void
}

const defaultMap = linearRange()
const tidy = (n: number) => Number(n.toPrecision(12))
/** Pixels of trackpad scroll that make one step. A mouse notch is always one. */
const WHEEL_STEP = 40

/**
 * useRange: a slider's behaviour without a slider's look, for a control you
 * draw yourself (a needle, an arm, a title that fills as it plays).
 *
 *   const range = useRange({ label: "Level", value, onValueChange, map: angularRange({ from: -60, to: 60 }) })
 *   <div {...range.controlProps} className="size-32 rounded-full">
 *     <Needle style={{ rotate: `${-60 + range.fraction * 120}deg` }} />
 *   </div>
 *
 * The drawing is the app's. The role, spoken value, keys, pointer mapping,
 * touch and focus are this hook's. Slider remains Base UI's and is still the
 * control to use when the drawing is a bar.
 */
export function useRange({
	value: valueProp,
	defaultValue,
	onValueChange,
	onValueCommitted,
	min = 0,
	max = 100,
	step = 1,
	largeStep = step * 10,
	pointerStep = step,
	label,
	valueText,
	map = defaultMap,
	wheel = false,
	disabled = false,
	readOnly = false,
}: UseRangeOptions): UseRangeResult {
	const clamp = (n: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min))
	const [inner, setInner] = useState(defaultValue ?? min)
	const [dragging, setDragging] = useState(false)
	const value = clamp(valueProp ?? inner)
	const span = max - min
	const fraction = span > 0 ? (value - min) / span : 0
	const inert = disabled || readOnly

	const area = useRef<Element | null>(null)
	const areaRef = useCallback((element: Element | null) => {
		area.current = element
	}, [])
	const gesture = useRef<{ cancel: () => void; drop: () => void } | null>(null)

	const change = (next: number, source: RangeChangeSource) => {
		if (valueProp === undefined) setInner(next)
		onValueChange?.(next, { source })
	}
	const jump = (next: number, source: RangeChangeSource) => {
		const to = clamp(tidy(next))
		if (to === value) return
		change(to, source)
		onValueCommitted?.(to)
	}

	// Window listeners and the native wheel listener outlive a render, so they
	// read the current closures from here.
	const latest = useRef({ change, jump, onValueCommitted, map, value, inert, wheel, step, min, max, span, pointerStep, clamp })
	latest.current = { change, jump, onValueCommitted, map, value, inert, wheel, step, min, max, span, pointerStep, clamp }

	useEffect(() => {
		if (inert) gesture.current?.cancel()
	}, [inert])
	useEffect(
		() => () => {
			gesture.current?.drop()
			gesture.current = null
		},
		[],
	)

	const onPointerDown = (event: ReactPointerEvent<Element>) => {
		if (inert || event.button !== 0 || event.defaultPrevented || gesture.current) return
		const control = event.currentTarget
		const { pointerId } = event

		// The press is not prevented and focus is not set by hand: the browser
		// then focuses the control itself, with no ring until a key is pressed.
		const from = value
		let last = value
		let at = fraction
		let changed = false
		let previous: RangeMapContext["previous"] = null
		const listeners = new AbortController()
		const { signal } = listeners

		const follow = (pointer: PointerEvent) => {
			const now = latest.current
			const mapped = now.map(pointer, area.current ?? control, { fraction: at, previous })
			previous = { clientX: pointer.clientX, clientY: pointer.clientY }
			if (mapped === null || !Number.isFinite(mapped)) return
			// A mapper that reports no movement must not round an off-step value.
			if (mapped === at) return
			at = clamp01(mapped)
			const next =
				at === 1 ? now.max : now.clamp(tidy(now.min + Math.round((at * now.span) / now.pointerStep) * now.pointerStep))
			if (next === last) return
			last = next
			changed = true
			now.change(next, "pointer")
		}
		const end = (keep: boolean) => {
			listeners.abort()
			gesture.current = null
			setDragging(false)
			if (!changed) return
			if (keep) latest.current.onValueCommitted?.(last)
			else latest.current.change(from, "cancel")
		}
		gesture.current = { cancel: () => end(false), drop: () => listeners.abort() }

		// On window, not the element: capture throws once a pointer has gone, and
		// a throw here would drop the drag. Capture is only for iframes.
		window.addEventListener("pointermove", (e) => e.pointerId === pointerId && follow(e), { signal })
		window.addEventListener("pointerup", (e) => e.pointerId === pointerId && end(true), { signal })
		window.addEventListener("pointercancel", (e) => e.pointerId === pointerId && end(false), { signal })
		// Captured and stopped, so it gives up the drag and not the sheet around it.
		window.addEventListener(
			"keydown",
			(e) => {
				if (e.key !== "Escape") return
				e.preventDefault()
				e.stopPropagation()
				end(false)
			},
			{ signal, capture: true },
		)
		try {
			control.setPointerCapture(pointerId)
		} catch {}

		setDragging(true)
		follow(event.nativeEvent)
	}

	const onKeyDown = (event: ReactKeyboardEvent<Element>) => {
		if (inert || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
		const vertical = map.orientation === "vertical"
		const forward = (!!map.mirrors && isRtl(event.currentTarget)) !== (!vertical && !!map.inverted) ? -1 : 1
		// Up and Page Up go up the drawing, which is less when it grows downwards.
		const up = vertical && map.inverted ? -1 : 1
		const by = event.shiftKey ? largeStep : step
		const next = {
			ArrowRight: value + forward * by,
			ArrowLeft: value - forward * by,
			ArrowUp: value + up * by,
			ArrowDown: value - up * by,
			PageUp: value + up * largeStep,
			PageDown: value - up * largeStep,
			Home: min,
			End: max,
		}[event.key]
		if (next === undefined) return
		event.preventDefault()
		jump(next, "key")
	}

	// React's onWheel is passive, so it could not stop the page scrolling too.
	const ref = useCallback((element: Element | null) => {
		if (!element) return
		let gathered = 0
		const onWheel = (event: Event) => {
			const now = latest.current
			const { deltaX, deltaY, deltaMode, ctrlKey } = event as WheelEvent
			if (!now.wheel || now.inert || ctrlKey || element.ownerDocument.activeElement !== element) return
			event.preventDefault()
			const delta = (deltaY || deltaX) * (deltaMode === 0 ? 1 : WHEEL_STEP)
			gathered = Math.sign(delta) === Math.sign(gathered) ? gathered + delta : delta
			if (Math.abs(gathered) < WHEEL_STEP) return
			gathered = 0
			const up = now.map.orientation === "vertical" && now.map.inverted ? -1 : 1
			now.jump(now.value - up * Math.sign(delta) * now.step, "wheel")
		}
		element.addEventListener("wheel", onWheel, { passive: false })
		return () => element.removeEventListener("wheel", onWheel)
	}, [])

	return {
		value,
		fraction,
		dragging,
		areaRef,
		setValue: (next) => {
			if (!inert) jump(next, "reset")
		},
		controlProps: {
			ref,
			role: "slider",
			tabIndex: disabled ? -1 : 0,
			"aria-label": label,
			"aria-valuemin": min,
			"aria-valuemax": max,
			"aria-valuenow": value,
			"aria-valuetext": valueText?.(value),
			"aria-orientation": map.orientation,
			"aria-disabled": disabled || undefined,
			"aria-readonly": readOnly || undefined,
			"data-dragging": dragging ? "" : undefined,
			"data-disabled": disabled ? "" : undefined,
			"data-readonly": readOnly ? "" : undefined,
			style: {
				touchAction: inert ? undefined : (map.touchAction ?? "none"),
				userSelect: "none",
				WebkitUserSelect: "none",
			},
			onPointerDown,
			onKeyDown,
			// A drawing made of images would otherwise be picked up and carried
			// off, which cancels the pointer.
			onDragStart: (event) => event.preventDefault(),
		},
	}
}
