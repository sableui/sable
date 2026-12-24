"use client"

import { Progress as Base } from "@base-ui/react/progress"
import { type ComponentProps, createContext, useContext } from "react"
import { cn } from "../../lib/cn"
import { SLIDE_FILL, slideFillStyle } from "../../lib/slide-fill"
import { progressTrackVariants } from "./progress.variants"

export type ProgressSize = "sm" | "md" | "lg"

const SizeContext = createContext<ProgressSize | undefined>(undefined)
/** The reading, so the indicator can slide its fill rather than resize it. */
const RangeContext = createContext<{ value: number | null; min?: number; max?: number } | null>(null)

/**
 * Progress — themed wrapper over Base UI's Progress (Root + Track + Indicator,
 * plus optional Label and Value). Base UI computes the indicator width from
 * `value` / `min` / `max`, exposes `aria-valuenow` / `aria-valuetext`, and
 * surfaces status via `data-progressing`, `data-complete`, and
 * `data-indeterminate` on every part. Compose:
 *
 *   <Progress value={64} aria-label="Upload" />
 *
 *   <Progress value={64}>
 *     <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
 *       <ProgressLabel>Uploading</ProgressLabel>
 *       <ProgressValue />
 *     </div>
 *     <ProgressTrack />
 *   </Progress>
 *
 * Pass `value={null}` (or omit it) for an indeterminate bar — the fill spans the
 * full track and pulses while work is in flight. Under reduced motion it is a
 * still segment in the middle of the track, not a full bar.
 */
type RootProps = Omit<
	ComponentProps<typeof Base.Root>,
	"className" | "value"
> & {
	className?: string
	/**
	 * Current value, 0–100 by default (see `min`/`max`). Omit or pass `null`
	 * for the indeterminate state.
	 * @default null
	 */
	value?: number | null
	/** Bar thickness — the same sm / md / lg rails as Meter. @default "md" */
	size?: ProgressSize
}

/**
 * Groups all parts and reports completion status to assistive tech. When no
 * children are supplied it renders a default Track + Indicator so the common
 * case is a single self-contained element.
 */
export function Progress({
	className,
	children,
	value = null,
	size,
	...props
}: RootProps) {
	return (
		<SizeContext.Provider value={size}>
			<RangeContext.Provider value={{ value, min: props.min, max: props.max }}>
				<Base.Root value={value} className={cn("w-full", className)} {...props}>
					{children ?? <ProgressTrack />}
				</Base.Root>
			</RangeContext.Provider>
		</SizeContext.Provider>
	)
}
Progress.displayName = "Progress"

type TrackProps = Omit<ComponentProps<typeof Base.Track>, "className"> & {
	className?: string
	/** Bar thickness. Inherits the Progress's `size` unless set here. @default "md" */
	size?: ProgressSize
}

/**
 * The rail that contains the indicator. Renders a ProgressIndicator child by
 * default; pass children to override. Indeterminate state pulses the fill.
 */
export function ProgressTrack({ className, children, size, ...props }: TrackProps) {
	const inherited = useContext(SizeContext)
	return (
		<Base.Track
			className={cn(progressTrackVariants({ size: size ?? inherited }), className)}
			{...props}
		>
			{children ?? <ProgressIndicator />}
		</Base.Track>
	)
}
ProgressTrack.displayName = "ProgressTrack"

type IndicatorProps = Omit<ComponentProps<typeof Base.Indicator>, "className"> & {
	className?: string
}

/**
 * The filled portion: a full-width fill slid in from the start edge to the
 * value, so a change animates `translate` rather than re-running layout per
 * frame on `width` (see lib/slide-fill). For the indeterminate state we span
 * the full track and pulse it.
 */
export function ProgressIndicator({ className, style, ...props }: IndicatorProps) {
	const range = useContext(RangeContext)
	const slide = range ? slideFillStyle(range.value, range.min, range.max) : undefined
	return (
		<Base.Indicator
			className={cn(
				"h-full rounded-full bg-primary-mark transition-[translate] duration-(--motion-duration-slower) ease-decelerate",
				slide && SLIDE_FILL,
				// Still (reduced motion, `motion="off"`), a full pulsing bar is a full
				// bar, which says "done". `--progress-rest` is 1 then and 0 while it
				// pulses: at rest the fill is a segment in the middle of the track,
				// touching neither end, so it reads as neither done nor a third of the way.
				"[--progress-rest:calc(1-min(1,var(--motion-scale,1)*1000))]",
				"data-[indeterminate]:w-[calc(100%-64%*var(--progress-rest))] data-[indeterminate]:ms-[calc(32%*var(--progress-rest))] data-[indeterminate]:motion-pulse",
				className,
			)}
			style={slide && typeof style !== "function" ? { ...slide, ...style } : style}
			{...props}
		/>
	)
}
ProgressIndicator.displayName = "ProgressIndicator"

type LabelProps = Omit<ComponentProps<typeof Base.Label>, "className"> & {
	className?: string
}

/** Accessible label for the bar; wires `aria-labelledby` on the Root. */
export function ProgressLabel({ className, ...props }: LabelProps) {
	return (
		<Base.Label
			className={cn("text-label-md text-foreground", className)}
			{...props}
		/>
	)
}
ProgressLabel.displayName = "ProgressLabel"

type ValueProps = Omit<ComponentProps<typeof Base.Value>, "className"> & {
	className?: string
}

/**
 * The formatted value readout (e.g. "64%"). Renders "—" while indeterminate.
 * Pass a render-function child to format it yourself.
 */
export function ProgressValue({ className, ...props }: ValueProps) {
	return (
		<Base.Value
			className={cn("text-caption tabular-nums text-muted-foreground", className)}
			{...props}
		/>
	)
}
ProgressValue.displayName = "ProgressValue"
