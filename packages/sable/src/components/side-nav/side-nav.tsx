"use client";

import { useRender } from "@base-ui/react/use-render"
import { createContext, useContext } from "react"
import type { ComponentPropsWithRef, ReactNode } from "react"
import { cn } from "../../lib/cn"
import { Collapsible, CollapsibleIndicator, CollapsiblePanel, CollapsibleTrigger } from "../collapsible/collapsible"
import { HighlightGlide } from "../../lib/highlight-glide"
import { type MotionLevel, motionAttribute } from "../../motion/MotionProvider"
import { sideNavItemIconVariants, sideNavItemVariants } from "./side-nav.variants"

/**
 * Density of a SideNav and its items.
 * - `md` (default) — the lightweight in-content sub-nav (label-md, 20px icon box).
 * - `lg` — chrome-weight: a larger label + icon box and roomier rows, for a rail
 *   that pairs visually with the app `Sidebar` (e.g. a settings sub-nav rendered
 *   flush against it rather than floating inside the content column).
 */
export type SideNavSize = "md" | "lg"
export type SideNavActiveVariant = "content" | "sidebar"

const SideNavContext = createContext<{
	size: SideNavSize
	activeVariant: SideNavActiveVariant
}>({
	size: "md",
	activeVariant: "content",
})

export interface SideNavProps extends ComponentPropsWithRef<"nav"> {
	/** Density shared by all items in the nav. Default `md`. */
	size?: SideNavSize
	/**
	 * Active-state token vocabulary. `content` uses regular surface tokens for
	 * local rails; `sidebar` matches the app Sidebar for sub-navs inside chrome.
	 */
	activeVariant?: SideNavActiveVariant
	/**
	 * How much motion this component uses: `full` (default) inherits the app's
	 * policy, `subtle` keeps feedback and drops the glide, `off` stills it. It
	 * can only turn motion down — it never overrides a reader's reduce-motion
	 * setting.
	 * @default "full"
	 */
	motion?: MotionLevel
}

/**
 * The current-page fill, once, travelling to whichever row is active instead
 * of one row's fill switching off and another's on — the same engine and
 * hand-off as ToggleGroup's segmented fill. It lands on the active row on
 * first paint and glides only when the current page changes in place (a
 * sub-nav inside a persistent layout). Each row keeps its own
 * `data-[active]` fill as the server-render and no-JS fallback; once the glide
 * has mounted it marks the nav `data-glide` and this clears the row's fill,
 * keeping its ink. A nav whose page remounts on navigation simply shows the
 * fill on the new row, with nothing to glide from.
 */
const GLIDE_HANDOFF = "[&[data-glide]_[data-active]]:bg-transparent"
const GLIDE_FILL: Record<SideNavActiveVariant, string> = {
	content: "rounded-sm bg-accent motion-glide",
	sidebar: "rounded-sm bg-sidebar-accent motion-glide",
}

/**
 * SideNav — a lightweight, in-content vertical navigation list: the settings /
 * docs sub-nav that sits inside the content region (often the left column of a
 * `SplitPane`), distinct from the full-height app-chrome `Sidebar`. Router-agnostic
 * items, an optional grouped layout, and a subtle active state on the regular
 * surface tokens (no sidebar chrome). Pass `size="lg"` for a chrome-weight rail
 * that visually matches a `Sidebar`; pass `activeVariant="sidebar"` when the
 * rail itself sits on the Sidebar surface and should use sidebar active tokens.
 *
 *   <SideNav>
 *     <SideNavItem label="Profile" active render={<Link to="/settings/profile" />} />
 *     <SideNavItem label="Account" render={<Link to="/settings/account" />} />
 *   </SideNav>
 */
export function SideNav({
	className,
	size = "md",
	activeVariant = "content",
	motion,
	children,
	...props
}: SideNavProps) {
	return (
		<SideNavContext.Provider value={{ size, activeVariant }}>
			<nav
				data-motion={motionAttribute(motion)}
				className={cn("flex flex-col gap-0.5", GLIDE_HANDOFF, className)}
				{...props}
			>
				<HighlightGlide follow="data-active" timing="selection" className={GLIDE_FILL[activeVariant]} />
				{children}
			</nav>
		</SideNavContext.Provider>
	)
}
SideNav.displayName = "SideNav"

export interface SideNavGroupProps extends ComponentPropsWithRef<"div"> {
	/** Optional section heading above the group's items (sentence-case caption). */
	label?: ReactNode
	/**
	 * Make the label a disclosure button that folds the group's items away, for
	 * a rail too long to scan. Needs a `label`. The items leave the DOM while
	 * closed, so keep the group holding the current page open.
	 * @default false
	 */
	collapsible?: boolean
	/** Collapsible only: whether the group starts open. @default true */
	defaultOpen?: boolean
	/** Collapsible only: the controlled open state. */
	open?: boolean
	/** Collapsible only: called when the label is pressed. */
	onOpenChange?: (open: boolean) => void
}

/**
 * A labelled section within a SideNav — for grouping settings into areas.
 *
 * `collapsible` turns the label into a disclosure button: a list of links with
 * sections that fold, which is what a long docs or catalog rail wants. That is
 * a different thing from `Tree`, whose rows are `treeitem`s walked with the
 * arrow keys: right for a file or layer hierarchy, wrong for site navigation,
 * where each row is a link a reader tabs to.
 *
 *   <SideNavGroup label="Forms" collapsible defaultOpen={false}>…</SideNavGroup>
 */
export function SideNavGroup({
	label,
	collapsible = false,
	defaultOpen = true,
	open,
	onOpenChange,
	className,
	children,
	...props
}: SideNavGroupProps) {
	// The label steps up with the rows: a 12px caption over 16px rows reads as
	// a different list, and its 30px button is under a phone's touch floor.
	const { size } = useContext(SideNavContext)
	const labelType = size === "lg" ? "text-body-sm" : "text-caption"
	if (collapsible && label) {
		return (
			<Collapsible
				open={open}
				defaultOpen={defaultOpen}
				onOpenChange={(next) => onOpenChange?.(next)}
				// No gap on the group: the space under the label belongs to the panel
				// (its first row's margin), so it closes with the panel instead of
				// vanishing in one step when the panel unmounts.
				render={<div className={cn("flex flex-col", className)} {...props} />}
			>
				<CollapsibleTrigger className={cn("flex w-full items-center justify-between gap-2 rounded-surface-[var(--nav-item-radius,var(--radius-sm))] mt-1.5 px-3 text-start text-muted-foreground motion-interactive hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", size === "lg" ? "py-2" : "py-1.5", labelType)}>
					<span title={typeof label === "string" ? label : undefined} className="min-w-0 truncate">{label}</span>
					<CollapsibleIndicator direction="end" className="shrink-0" />
				</CollapsibleTrigger>
				<CollapsiblePanel className="flex flex-col gap-0.5 [&>*:first-child]:mt-0.5">{children}</CollapsiblePanel>
			</Collapsible>
		)
	}
	return (
		<div className={cn("flex flex-col gap-0.5", className)} {...props}>
			{label ? (
				<div className={cn("px-3 pt-3 pb-1 text-muted-foreground", labelType)}>
					{label}
				</div>
			) : null}
			{children}
		</div>
	)
}
SideNavGroup.displayName = "SideNavGroup"

export interface SideNavItemProps
	extends Omit<ComponentPropsWithRef<"button">, "title"> {
	/** Row label. */
	label: ReactNode
	/** Optional leading icon. */
	icon?: ReactNode
	/** Marks the current sub-section — accent fill + `aria-current="page"`. */
	active?: boolean
	/** Trailing badge (e.g. a count), pushed to the row end. */
	badge?: ReactNode
	/** Density override — defaults to the enclosing `SideNav`'s `size`. */
	size?: SideNavSize
	/**
	 * Active-state vocabulary override. Defaults to the enclosing SideNav's
	 * activeVariant.
	 */
	activeVariant?: SideNavActiveVariant
	/** Render as another element, e.g. `render={<Link to="/x" />}`. */
	render?: useRender.RenderProp
}

/**
 * A single SideNav row. Router-agnostic via `render`; lighter than a `SidebarItem`
 * (in-content surface tokens, smaller type), with a muted resting state that lifts
 * to the accent surface when `active`. Inherits `size` from the enclosing `SideNav`
 * unless overridden per item.
 */
export function SideNavItem({
	label,
	icon,
	active,
	badge,
	size,
	activeVariant,
	render,
	className,
	...props
}: SideNavItemProps) {
	const context = useContext(SideNavContext)
	const resolvedSize = size ?? context.size
	const resolvedActiveVariant = activeVariant ?? context.activeVariant
	return useRender({
		render: render ?? <button type="button" />,
		props: {
			...props,
			"data-active": active ? "" : undefined,
			"aria-current": props["aria-current"] ?? (active ? "page" : undefined),
			className: cn(
				sideNavItemVariants({
					size: resolvedSize,
					activeVariant: resolvedActiveVariant,
				}),
				className,
			),
			children: (
				<>
					{icon ? (
						<span className={sideNavItemIconVariants({ size: resolvedSize })}>
							{icon}
						</span>
					) : null}
					<span title={typeof label === "string" ? label : undefined} className="min-w-0 flex-1 truncate">{label}</span>
					{badge ? <span className="ms-auto shrink-0">{badge}</span> : null}
				</>
			),
		},
		defaultTagName: "button",
	})
}
SideNavItem.displayName = "SideNavItem"
