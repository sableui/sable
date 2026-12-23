import type { ComponentPropsWithRef, CSSProperties } from "react"
import { cn } from "../../lib/cn"

export interface PlayingIndicatorProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
	/** Moving bars while it plays, low still bars while it is paused. @default true */
	playing?: boolean
	/** Said by a screen reader. Leave it out where the row already says it is current. */
	label?: string
}

/** Height at rest, pace and offset per bar: three that never fall into step. */
const BARS = [
	{ rest: 0.6, pace: "900ms", offset: "-300ms" },
	{ rest: 1, pace: "1100ms", offset: "-800ms" },
	{ rest: 0.45, pace: "760ms", offset: "-150ms" },
]

/**
 * PlayingIndicator: three bars that mark the track, episode or room with sound
 * coming out of it. Sized by the text around it and drawn in its colour.
 *
 * It says "this one", not how loud: the bars do not follow the audio. With
 * motion off they stand still at uneven heights, which still differs from the
 * low, even bars of a pause.
 */
export function PlayingIndicator({ playing = true, label, className, ...props }: PlayingIndicatorProps) {
	return (
		<span
			data-slot="playing-indicator"
			data-playing={playing ? "" : undefined}
			role={label ? "img" : undefined}
			aria-label={label}
			aria-hidden={label ? undefined : true}
			className={cn("inline-flex size-[1em] shrink-0 items-end justify-center gap-[0.125em] text-primary-mark", className)}
			{...props}
		>
			{BARS.map((bar) => (
				<span
					key={bar.pace}
					style={
						playing
							? ({ "--equalizer-pace": bar.pace, animationDelay: bar.offset, scale: `1 ${bar.rest}` } as CSSProperties)
							: { scale: "1 0.45" }
					}
					className={cn("h-full w-[0.2em] origin-bottom rounded-full bg-current", playing && "motion-equalizer")}
				/>
			))}
		</span>
	)
}
PlayingIndicator.displayName = "PlayingIndicator"
