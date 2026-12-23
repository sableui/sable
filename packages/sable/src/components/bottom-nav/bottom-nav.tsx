"use client"

import { useRender } from "@base-ui/react/use-render"
import type { ComponentPropsWithRef, ReactNode } from "react"
import { cn } from "../../lib/cn"
import { NotificationCountSizeContext } from "../notification-badge/notification-badge"

/**
 * BottomNav — the mobile bottom tab bar. Fixed to the bottom edge, hidden at
 * `lg` (the desktop Sidebar takes over). Pads the home-indicator safe area and
 * distributes its items evenly. Pair with `<AppShell bottomNav={…}>` so the main
 * content reserves matching bottom space.
 *
 *   <BottomNav>
 *     <BottomNavItem icon={<Icon name="home" />} label="Home" active render={<Link to="/" />} />
 *     <BottomNavItem icon={<Icon name="search" />} label="Explore" render={<Link to="/explore" />} />
 *   </BottomNav>
 */
export function BottomNav({
	className,
	children,
	...props
}: ComponentPropsWithRef<"nav">) {
	return (
		<nav
			// A bottom toast stack reads this and sits above the bar (ToastViewport).
			data-sable-bottom-nav=""
			className={cn(
				"fixed inset-x-0 bottom-0 z-(--z-nav) border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-sm lg:hidden",
				className,
			)}
			{...props}
		>
			<div className="flex h-[var(--nav-height,56px)] items-center justify-around px-2">
				{children}
			</div>
		</nav>
	)
}
BottomNav.displayName = "BottomNav"

export interface BottomNavItemProps
	extends Omit<ComponentPropsWithRef<"button">, "title"> {
	/** The icon node. The consumer swaps fill weight for the active state. */
	icon?: ReactNode
	/** Accessible name (always set as aria-label) and optional visible label. */
	label: string
	/** Marks the current route — applies the active ink + `aria-current="page"`. */
	active?: boolean
	/** Corner badge (dot or count) overlaid on the icon. */
	badge?: ReactNode
	/** Show `label` text beneath the icon. Default false (icon-only). */
	showLabel?: boolean
	/** Render as another element, e.g. `render={<Link to="/x" />}`. */
	render?: useRender.RenderProp
}

/**
 * A single bottom-nav tab. 44px minimum touch target. Router-agnostic via
 * `render`; the badge starts at the icon's top-end corner
 * and grows away from it, so the glyph stays readable.
 */
export function BottomNavItem({
	icon,
	label,
	active,
	badge,
	showLabel = false,
	render,
	className,
	...props
}: BottomNavItemProps) {
	return useRender({
		render: render ?? <button type="button" />,
		props: {
			...props,
			"aria-label": label,
			"data-active": active ? "" : undefined,
			"aria-current": active ? "page" : undefined,
			className: cn(
				// motion-press: on a phone there is no hover to say the tap landed, and
				// a route change can take a beat to paint — the settle is the receipt.
				// design-lint-disable-next-line raw-control-height -- the WCAG 2.5.5 touch-target floor, deliberately density-independent: a compact register still owes a 44px hit area.
				"relative flex min-h-[44px] min-w-[44px] flex-1 basis-0 flex-col items-center justify-center gap-0.5 rounded-lg text-muted-foreground motion-interactive motion-press hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[active]:text-foreground",
				className,
			),
			children: (
				<>
					<span className="relative grid size-[1em] place-items-center text-2xl">
						{icon}
						{badge ? (
							// Anchored by its start edge and its middle, so a dot and a wide
							// count both leave the glyph clear; the ring cuts the bar's colour
							// around it. Empty (a count of 0) it hides, or the ring would show.
							// flex, not block: a block wrapper takes the icon's text-2xl line box and drops an inline dot to its baseline, off the corner.
							<span
								data-slot="bottom-nav-badge"
								className="absolute start-full top-0.5 -ms-1.5 flex -translate-y-1/2 rounded-full ring-2 ring-background empty:hidden"
							>
								<NotificationCountSizeContext.Provider value="sm">{badge}</NotificationCountSizeContext.Provider>
							</span>
						) : null}
					</span>
					{showLabel ? <span className="max-w-full truncate text-label-sm">{label}</span> : null}
				</>
			),
		},
		defaultTagName: "button",
	})
}
BottomNavItem.displayName = "BottomNavItem"
