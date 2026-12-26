"use client";

import type { ComponentPropsWithRef } from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { useResizeObserver } from "../../lib/use-resize-observer"
import { Button } from "../button/button"

export interface ShowMoreProps extends ComponentPropsWithRef<"div"> {
	/**
	 * Collapsed height of the content region, in px. The inner wrapper clips to
	 * this height until expanded. Prefer `collapsedLines`, which keeps its line
	 * count when the type scale or density changes.
	 * @default 96
	 */
	collapsedHeight?: number
	/**
	 * Collapsed height as a number of the content's own lines. Wins over
	 * `collapsedHeight`, and is the one to prefer: it is measured from the
	 * content's line height, so the preview keeps the same number of lines when
	 * the type scale or density changes, where a px height would show fewer.
	 */
	collapsedLines?: number
	/** The toggle's text while collapsed. @default "Show more" */
	moreLabel?: string
	/** The toggle's text while expanded. @default "Show less" */
	lessLabel?: string
}

/** What Tab can land on. */
const FOCUSABLE =
	'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]'

/** The first text-bearing element's line height, in px. */
function lineHeightOf(el: HTMLElement): number {
	const target = (el.firstElementChild as HTMLElement | null) ?? el
	const style = getComputedStyle(target)
	const lh = Number.parseFloat(style.lineHeight)
	if (Number.isFinite(lh)) return lh
	// `line-height: normal` — the UA's ~1.2 of the font size.
	return (Number.parseFloat(style.fontSize) || 16) * 1.2
}

/**
 * ShowMore — a collapsible content region with a bottom fade and a toggle.
 * Clips its children to `collapsedLines` (or `collapsedHeight`) while
 * collapsed, overlays a gradient fade (from the surface it sits on — the
 * `--sable-surface-bg` a Card or popover publishes, else the page) so the cut text
 * dissolves, and reveals the full content on toggle. Self-contained state
 * (useState); no Base UI behavior.
 *
 *   <ShowMore collapsedLines={4}>
 *     <p className="text-body-md text-foreground">…long content…</p>
 *   </ShowMore>
 *
 * The toggle button swaps label ("Show more" / "Show less") and chevron
 * direction with the expanded state, and exposes aria-expanded for AT. While
 * collapsed, links and controls that are cut off are out of the Tab order.
 */
export function ShowMore({
	children,
	collapsedHeight = 96,
	collapsedLines,
	moreLabel = "Show more",
	lessLabel = "Show less",
	className,
	...props
}: ShowMoreProps) {
	const [expanded, setExpanded] = useState(false)
	// The unclipped content box. Observed (not the clipping wrapper, whose
	// height is pinned by max-height) so a reflow from a type or density change
	// is still seen while collapsed.
	const contentRef = useRef<HTMLDivElement>(null)
	// Seed to the collapsed height so it's never 0 — the toggle/fade only appear
	// once a measured height proves the content overflows.
	const [contentHeight, setContentHeight] = useState(collapsedHeight)
	const [linesHeight, setLinesHeight] = useState<number | null>(null)

	// Measure the full content (pre-paint) so max-height animates to a concrete
	// px target — transitioning to `none` snaps because it's not interpolatable.
	const measure = useCallback(() => {
		const el = contentRef.current
		if (!el) return
		setContentHeight(el.offsetHeight)
		setLinesHeight(
			collapsedLines !== undefined ? Math.round(collapsedLines * lineHeightOf(el)) : null,
		)
	}, [collapsedLines])
	useResizeObserver(measure, [contentRef])
	// The first measure lands before paint, but it still changes max-height from
	// the seed, and a transition would ease that: the region visibly shrank half
	// a second after mount. The transition joins only once the first paint is out.
	const [ready, setReady] = useState(false)
	useEffect(() => setReady(true), [])

	const collapsed = linesHeight ?? collapsedHeight
	// Only a region taller than the collapsed height needs a toggle + fade;
	// short content shows in full with no (no-op) control.
	const overflowing = contentHeight > collapsed
	const maxHeight = expanded ? contentHeight : collapsed

	// Tab must not reach what is cut off: focus went to a link nobody could see,
	// or scrolled the clipped box to show it. `tabindex` rather than `inert`, so
	// a screen reader still reads the link's words inside its sentence. After
	// every render, since the content may have changed under it.
	const cut = overflowing && !expanded
	useIsomorphicLayoutEffect(() => {
		const el = contentRef.current
		if (!cut || !el) return
		const box = el.getBoundingClientRect()
		// Rects carry any transform around the region; the clip height does not.
		const scale = box.height && el.offsetHeight ? box.height / el.offsetHeight : 1
		const held: [Element, string | null][] = []
		for (const node of el.querySelectorAll(FOCUSABLE)) {
			if ((node.getBoundingClientRect().bottom - box.top) / scale <= collapsed + 1) continue
			held.push([node, node.getAttribute("tabindex")])
			node.setAttribute("tabindex", "-1")
		}
		return () => {
			for (const [node, before] of held) {
				// Changed since by its own component: that value stands.
				if (node.getAttribute("tabindex") !== "-1") continue
				if (before === null) node.removeAttribute("tabindex")
				else node.setAttribute("tabindex", before)
			}
		}
	})

	return (
		<div className={cn("flex flex-col gap-2", className)} {...props}>
			<div className="relative">
				<div
					className={cn("overflow-hidden", ready && "transition-[max-height] duration-(--motion-duration-slow) ease-decelerate")}
					style={{ maxHeight }}
				>
					<div ref={contentRef}>{children}</div>
				</div>
				{/* Mounted only when clipping, so it can fade out as the region expands. */}
				{overflowing && (
					<div
						aria-hidden
						className={cn(
							"pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--sable-surface-bg,var(--background))] to-transparent motion-interactive",
							expanded && "opacity-0",
						)}
					/>
				)}
			</div>
			{overflowing && (
			<Button
				variant="link"
				size="sm"
				onClick={() => setExpanded((prev) => !prev)}
				aria-expanded={expanded}
				// Flush with the content above: a link-weight toggle, not a padded pill.
				className="self-start px-0"
				iconEnd={
					<Icon
						name="chevron-down"
						// motion-interactive, not transition-transform: Tailwind v4's
						// rotate-180 writes the standalone `rotate` property, which a
						// `transform` transition never sees, so the chevron jumped
						// while the region beside it eased open.
						className={cn("motion-interactive", expanded && "rotate-180")}
					/>
				}
			>
				{expanded ? lessLabel : moreLabel}
			</Button>
			)}
		</div>
	)
}
ShowMore.displayName = "ShowMore"
