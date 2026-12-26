"use client"

import type { ComponentPropsWithRef, ReactNode } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useDensity } from "../../lib/density"
import type { StatusTone } from "../../lib/status-tone"
import { timelineMarkVariants } from "./timeline.variants"

export type TimelineProps = ComponentPropsWithRef<"ol">

/**
 * Timeline — what happened, in order: an activity feed, a deploy history, a
 * record's audit trail.
 *
 * An ordered list. Each item is a mark on a connecting rail (an avatar for who
 * did it, an icon for what it was, or a dot), one line that says who did what
 * and when, and an optional body for the note, the commit or the changed value.
 *
 *   <Timeline aria-label="Activity">
 *     <TimelineItem
 *       leading={<Avatar size="xs" fallback="MK" alt="" />}
 *       author="Mara Kim"
 *       event="logged a call"
 *       time={<RelativeTime format="short" date={call.at} />}
 *     >
 *       Wants the annual price before Friday.
 *     </TimelineItem>
 *     <TimelineItem icon="kanban" author="Mara Kim" event="moved the deal to Proposal" time={…} />
 *   </Timeline>
 *
 * Events that have happened. A flow the reader is moving through, with steps
 * still ahead, is a Stepper.
 */
export function Timeline({ className, ...props }: TimelineProps) {
	// The mark column: an `xs` avatar on a page, a `2xs` one in a tool panel.
	// A 32px mark beside one line of body text outweighed the sentence it
	// belongs to; 24px sits inside the line the way a feed's marks do.
	const compact = useDensity() === "compact"
	return (
		<ol
			data-slot="timeline"
			className={cn(
				"flex w-full flex-col",
				compact ? "[--timeline-mark:--spacing(5)]" : "[--timeline-mark:--spacing(6)]",
				className,
			)}
			{...props}
		/>
	)
}
Timeline.displayName = "Timeline"

export interface TimelineItemProps extends ComponentPropsWithRef<"li"> {
	/**
	 * The mark on the rail, usually the author's Avatar: `size="xs"` on a page,
	 * `"2xs"` in a compact panel. Wins over `icon`. With neither, a dot.
	 */
	leading?: ReactNode
	/** A semantic icon name for what kind of event it was, drawn in a quiet disc on the rail. */
	icon?: string
	/** The icon's ink, when the event has an outcome: a deploy that failed. @default "neutral" */
	tone?: StatusTone
	/** Who did it, in the foreground ink. */
	author?: ReactNode
	/** What they did, continuing the line: "moved the deal to Proposal". */
	event?: ReactNode
	/** When: a RelativeTime, most often `format="short"`. It ends the line. */
	time?: ReactNode
	/**
	 * What can be done to this event: an OverflowMenu or one or two icon Buttons,
	 * `size="icon-xs"`. At the end of the line in every item, shown on hover and
	 * focus, and always on touch. A menu inside `event` lands wherever its words end.
	 */
	actions?: ReactNode
	/** The note, the commit, the changed value. Omit it for an event the line says in full. */
	children?: ReactNode
}

/** One event. Must be a direct child of `Timeline`. */
export function TimelineItem({
	leading,
	icon,
	tone,
	author,
	event,
	time,
	actions,
	className,
	children,
	...props
}: TimelineItemProps) {
	const compact = useDensity() === "compact"
	const hasBody = children != null && children !== false
	return (
		<li
			data-slot="timeline-item"
			data-reveal-scope={actions != null ? "" : undefined}
			className={cn("group/event relative flex gap-3 last:pb-0", compact ? "gap-2 pb-4" : "pb-6", className)}
			{...props}
		>
			{/* Decoration unless the caller's `leading` names itself. A mark larger
			    than the column is held to it, so it stays centred on the rail. */}
			<span className="flex size-(--timeline-mark) shrink-0 items-center justify-center *:max-h-full *:max-w-full">
				{leading ??
					(icon ? (
						<span aria-hidden="true" className={timelineMarkVariants({ tone })}>
							<Icon name={icon} className={compact ? "text-xs" : "text-sm"} />
						</span>
					) : (
						<span aria-hidden="true" className="size-2 rounded-full bg-border-strong" />
					))}
			</span>
			{/* From this mark's foot to the next one's head, whatever the body's height. */}
			<span
				aria-hidden="true"
				className="absolute start-[calc(var(--timeline-mark)/2)] top-[calc(var(--timeline-mark)+--spacing(1))] bottom-1 w-px -translate-x-1/2 bg-border group-last/event:hidden rtl:translate-x-1/2"
			/>
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				{/* The first line centres on the mark; a wrapped one runs on below it. */}
				<p
					className={cn(
						"pt-[max(0px,calc((var(--timeline-mark)-1lh)/2))] text-muted-foreground wrap-anywhere",
						compact ? "text-ui-body" : "text-body-sm",
					)}
				>
					{/* The gap before the time trails the words, so a time that wraps starts flush. */}
					{author != null || event != null ? (
						<span className={time != null ? "me-2" : undefined}>
							{author != null ? (
								<span className={cn("text-foreground", compact ? "text-ui-md" : "text-title-sm")}>{author}</span>
							) : null}
							{author != null && event != null ? " " : null}
							{event}
						</span>
					) : null}
					{time != null ? " " : null}
					{time}
				</p>
				{hasBody ? (
					<div className={cn("max-w-(--measure-prose) text-foreground wrap-anywhere", compact ? "text-ui-body" : "text-body-md")}>
						{children}
					</div>
				) : null}
			</div>
			{actions != null ? (
				// As tall as the mark, so a control centres on the first line and adds no height to it.
				<div data-slot="timeline-actions" className="reveal-on-hover flex h-(--timeline-mark) shrink-0 items-center">
					{actions}
				</div>
			) : null}
		</li>
	)
}
TimelineItem.displayName = "TimelineItem"
