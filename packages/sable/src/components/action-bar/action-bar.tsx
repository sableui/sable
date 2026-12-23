"use client"

import { type ComponentPropsWithRef, type ReactNode, useMemo, useRef, useState } from "react"
import { Region, type RegionMax } from "../../layout/Region"
import { BLEED_FIRST_START } from "../../lib/bleed"
import { cn } from "../../lib/cn"
import { mergeRefs } from "../../lib/refs"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import type { ViewportBreakpoint } from "../../lib/use-media-query"
import { actionBarVariants } from "./action-bar.variants"

export interface ActionBarProps extends Omit<ComponentPropsWithRef<"div">, "aria-label"> {
	/** The end actions: one or two Buttons, one of them primary and last. */
	actions: ReactNode
	/** The way back, at the start edge: a ghost Button. */
	start?: ReactNode
	/** One short line about what the action will do, or what stops it. */
	note?: ReactNode
	/**
	 * The width of the page the bar runs across, by the name its Region or Page
	 * uses, so the actions line up with the content's edges. For a bar that is a
	 * direct child of a full-width column. Leave it out inside a padded column.
	 */
	max?: RegionMax | (string & {})
	/**
	 * For a bar inside a padded Page or Region: runs its surface out through the
	 * page inset to both edges, while the actions stay on the column.
	 * @default false
	 */
	bleed?: boolean
	/** Share the bar's width between the actions while it is narrow, so on a phone one action fills it. @default false */
	stretch?: boolean
	/**
	 * The width from which the bar stops being pinned and sits where it is
	 * placed, with no surface and no padding. On a desktop a decision usually
	 * belongs beside its evidence, not over it.
	 */
	staticFrom?: ViewportBreakpoint
	/** Names the group of actions. @default "Actions" */
	label?: string
}

/** The element the bar sticks within: its nearest vertical scroller, else the page. */
function scrollerOf(bar: HTMLElement): HTMLElement {
	for (let node = bar.parentElement; node && node !== document.body; node = node.parentElement) {
		if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
	}
	return document.documentElement
}

/** The box laid out just before the bar, which is the first to pass beneath it. */
function boxBefore(bar: HTMLElement): Element | null {
	let node = bar.previousElementSibling
	while (node && node.getBoundingClientRect().height === 0) node = node.previousElementSibling
	return node
}

/**
 * ActionBar: the actions that finish a page or a step, pinned to the foot of
 * whatever scrolls so they are never below the fold.
 *
 *   <main className="flex min-h-dvh flex-col">
 *     <Region max="content" className="flex-1 py-10">…</Region>
 *     <ActionBar
 *       max="content"
 *       start={<Button variant="ghost" onClick={back}>Back</Button>}
 *       note="Nothing is imported until the last step."
 *       actions={<Button onClick={next}>Continue</Button>}
 *     />
 *   </main>
 *
 * It is sticky, so it holds its own place at the end of the content and covers
 * nothing there. An edge appears only while something is under it. A sticky box
 * travels within its parent: put the bar last in the column it should follow,
 * and make that column a flex column or a block, not a one-row grid cell.
 */
export function ActionBar({
	actions,
	start,
	note,
	max,
	bleed = false,
	stretch = false,
	staticFrom,
	label = "Actions",
	className,
	ref,
	...props
}: ActionBarProps) {
	const barRef = useRef<HTMLDivElement>(null)
	const setBar = useMemo(() => mergeRefs(ref, barRef), [ref])
	const measureRef = useRef<(() => void) | null>(null)
	const [overlapping, setOverlapping] = useState(false)

	useIsomorphicLayoutEffect(() => {
		const bar = barRef.current
		if (!bar) return
		const scroller = scrollerOf(bar)
		// The page's own scroll padding wins over ours.
		const pads = scroller.style.scrollPaddingBottom === ""
		const measure = () => {
			const { position, bottom } = getComputedStyle(bar)
			const pinned = position === "sticky"
			const box = bar.getBoundingClientRect()
			const before = pinned ? boxBefore(bar) : null
			// More than a pixel, or a fractional layout draws the edge at rest.
			setOverlapping(before !== null && before.getBoundingClientRect().bottom > box.top + 1)
			// Focus moved by Tab stops above the bar, not behind it.
			if (pads) {
				scroller.style.scrollPaddingBottom = pinned ? `${Math.ceil(box.height + (Number.parseFloat(bottom) || 0))}px` : ""
			}
		}
		measureRef.current = measure
		let frame = 0
		const schedule = () => {
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(measure)
		}
		// Capture: a scroll event does not bubble out of a nested scroller.
		window.addEventListener("scroll", schedule, { capture: true, passive: true })
		window.addEventListener("resize", schedule)
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule)
		observer?.observe(bar)
		if (bar.parentElement) observer?.observe(bar.parentElement)
		if (bar.previousElementSibling) observer?.observe(bar.previousElementSibling)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener("scroll", schedule, { capture: true })
			window.removeEventListener("resize", schedule)
			observer?.disconnect()
			if (pads) scroller.style.scrollPaddingBottom = ""
			measureRef.current = null
		}
	}, [])

	// A new step under the same bar changes what is before it.
	useIsomorphicLayoutEffect(() => measureRef.current?.())

	const row = "flex min-h-(--control-md) flex-wrap items-center gap-x-3 gap-y-2 py-(--action-bar-py)"
	const content = (
		<>
			{start != null ? <div className={cn("flex shrink-0 items-center gap-2", BLEED_FIRST_START)}>{start}</div> : null}
			{note != null ? (
				<div
					className={cn(
						"min-w-0 flex-1 text-body-sm text-pretty text-muted-foreground",
						// Beside a way back it belongs to the actions; alone it starts the bar.
						start != null && "text-end",
						// No room for one row: the note goes above, at full width.
						"@max-md/action-bar:order-first @max-md/action-bar:basis-full @max-md/action-bar:text-start",
					)}
				>
					{note}
				</div>
			) : null}
			<div
				className={cn(
					"ms-auto flex items-center gap-2",
					stretch && "@max-md/action-bar:flex-1 @max-md/action-bar:flex-wrap @max-md/action-bar:*:flex-auto",
				)}
			>
				{actions}
			</div>
		</>
	)

	return (
		<div
			ref={setBar}
			role="group"
			aria-label={label}
			data-slot="action-bar"
			data-overlapping={overlapping ? "" : undefined}
			className={cn(actionBarVariants({ bleed, staticFrom }), className)}
			{...props}
		>
			{max ? (
				<Region max={max} className={row}>
					{content}
				</Region>
			) : (
				<div className={row}>{content}</div>
			)}
		</div>
	)
}
ActionBar.displayName = "ActionBar"
