"use client"

import { type ComponentPropsWithRef, type ReactNode, type Ref, useId, useState } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { useBelowBreakpoint, type ViewportBreakpoint } from "../../lib/use-media-query"
import { Button } from "../button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../sheet"

export interface AppShellAsideProps extends Omit<ComponentPropsWithRef<"aside">, "title"> {
	/** Whether the panel shows. The button that toggles it says so with `aria-expanded`. */
	open: boolean
	onOpenChange: (open: boolean) => void
	/** The panel's heading, and its name as a landmark. */
	title: ReactNode
	/** The width it docks from. Below it the same content is a Sheet from the end edge. @default "xl" */
	dockFrom?: ViewportBreakpoint
	/** The close button's name. @default "Close" */
	closeLabel?: string
	children?: ReactNode
}

/**
 * AppShellAside: a panel beside the page that a person opens and leaves open
 * while they work: a queue, a conversation, an inspector. Goes in AppShell's
 * `aside` slot.
 *
 * From `dockFrom` it takes a column at the end of the shell and the page
 * narrows; focus stays where it was, because nothing was interrupted. Below,
 * there is no room for two columns, so it is a Sheet over the page. A window
 * narrowed past the breakpoint closes it (`onOpenChange(false)`): a docked panel
 * must not turn into a modal nobody opened. The two forms mount their own
 * children: keep anything worth keeping above it.
 * `--app-shell-aside-width` sets the docked width (20rem).
 *
 * `className`, `style`, `ref` and the other attributes go to whichever panel is
 * mounted: the <aside>, or the Sheet's popup. Only `role` stays with the
 * <aside>, since the Sheet has to remain a dialog. A width in `className` sizes
 * both; use the variable for the docked one alone.
 */
export function AppShellAside({
	open,
	onOpenChange,
	title,
	dockFrom = "xl",
	closeLabel = "Close",
	className,
	children,
	role,
	ref,
	...props
}: AppShellAsideProps) {
	const narrow = useBelowBreakpoint(dockFrom)
	const headingId = useId()
	// Trails `narrow` by one commit, so the sheet never mounts open on the way
	// down: one opened and closed in the same frame stays stuck mid-exit.
	const [docked, setDocked] = useState(!narrow)
	useIsomorphicLayoutEffect(() => {
		if (docked === !narrow) return
		if (narrow && open) onOpenChange(false)
		setDocked(!narrow)
	}, [docked, narrow, open, onOpenChange])
	if (narrow) {
		return (
			<Sheet open={open && !docked} onOpenChange={onOpenChange}>
				<SheetContent
					side="right"
					initialFocus="panel"
					closeLabel={closeLabel}
					data-slot="app-shell-aside"
					ref={ref as Ref<HTMLDivElement>}
					className={className}
					{...props}
				>
					<SheetHeader>
						<SheetTitle>{title}</SheetTitle>
					</SheetHeader>
					<div className="flex min-h-0 flex-1 flex-col">{children}</div>
				</SheetContent>
			</Sheet>
		)
	}
	if (!open) return null
	return (
		<aside
			ref={ref}
			role={role}
			aria-labelledby={headingId}
			data-slot="app-shell-aside"
			className={cn(
				"sticky top-(--top-bar-height,0px) flex w-(--app-shell-aside-width,20rem) shrink-0 flex-col gap-2 self-start border-s border-border bg-background p-4",
				"h-[calc(100dvh-var(--dock-height,0px)-var(--top-bar-height,0px))]",
				// An inset shell never scrolls: the panel is a second raised surface
				// beside main, as tall as the row.
				"in-data-[frame=inset]:lg:static in-data-[frame=inset]:lg:my-2 in-data-[frame=inset]:lg:me-2 in-data-[frame=inset]:lg:h-auto in-data-[frame=inset]:lg:self-stretch",
				"in-data-[frame=inset]:lg:rounded-lg in-data-[frame=inset]:lg:border in-data-[frame=inset]:lg:shadow-sm",
				className,
			)}
			{...props}
		>
			<div className="flex shrink-0 items-center justify-between gap-2">
				<h2 id={headingId} className="min-w-0 truncate text-title-lg">
					{title}
				</h2>
				<Button variant="ghost" size="icon-sm" bleed="end" aria-label={closeLabel} onClick={() => onOpenChange(false)}>
					<Icon name="xmark" />
				</Button>
			</div>
			<div className="flex min-h-0 flex-1 flex-col">{children}</div>
		</aside>
	)
}
AppShellAside.displayName = "AppShellAside"
