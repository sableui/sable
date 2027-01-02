"use client"

import { useRender } from "@base-ui/react/use-render"
import { type ComponentPropsWithRef, type ReactNode, useMemo, useRef } from "react"
import { cn } from "../../lib/cn"
import { HighlightGlide } from "../../lib/highlight-glide"
import { mergeRefs } from "../../lib/refs"
import { useEdgeFade } from "../../lib/use-edge-fade"
import { type MotionLevel, motionAttribute } from "../../motion/MotionProvider"

/** Which surface a TopBar is painted on. See `TopBarProps.surface`. */
export type TopBarSurface = "page" | "rail" | "ink" | "brand"

export interface TopBarProps extends Omit<ComponentPropsWithRef<"header">, "children" | "title"> {
	/** The product's mark and name, usually `<TopBarBrand>`; a team switcher can follow it in the same slot. */
	brand?: ReactNode
	/**
	 * Primary navigation: a `<TopBarNav>` of `<TopBarLink>`s. Shown from `lg`
	 * only; below it the same destinations belong in a BottomNav.
	 */
	nav?: ReactNode
	/**
	 * The global search trigger, usually `<CommandMenuTrigger size="sm">`. Sits in
	 * a fixed-width column before the actions, from `lg` only.
	 */
	search?: ReactNode
	/** Trailing slot: notifications, help, the account or team menu. */
	actions?: ReactNode
	/**
	 * What the bar is painted on. Everything in it (links, ghost buttons, the
	 * search trigger) inks against the choice, so nothing needs its own colour.
	 * - `page` (default): the page's own surface.
	 * - `rail`: the theme's `--sidebar-*` surface, the same one Sidebar uses.
	 * - `ink`: the theme's dark surface in both modes. Menus opened from it are
	 *   dark too, as from any dark island.
	 * - `brand`: the theme's `primary`, with its foreground as the ink.
	 * @default "page"
	 */
	surface?: TopBarSurface
	/**
	 * The hairline under the bar. Turn it off when the content below should run
	 * on from the bar, such as a full-bleed drawing.
	 * @default true
	 */
	divided?: boolean
	/**
	 * When the bar shows.
	 * - `desktop` (default): from `lg`. Pair it with an AppHeader, which is the
	 *   bar below `lg`.
	 * - `always`: at every width, so no AppHeader is needed. Below `lg` it keeps
	 *   the brand and the actions.
	 * Either way the nav and search are desktop parts; BottomNav carries the
	 * destinations on a phone.
	 * @default "desktop"
	 */
	visibility?: "desktop" | "always"
	/**
	 * How much motion this component uses: `full` (default) inherits the app's
	 * policy, `subtle` keeps feedback and drops the current-page glide, `off`
	 * stills it. It can only turn motion down.
	 * @default "full"
	 */
	motion?: MotionLevel
}

/*
 * A surface is painted in two steps. The header resolves the bar's fill and ink
 * from the page's tokens into `--top-bar*`; the row inside re-points the page
 * tokens at those. On one element, `--primary: var(--primary-foreground)` beside
 * `--primary-foreground: var(--primary)` would be a cycle, and a cycle resolves
 * to nothing.
 */
const SURFACE: Record<TopBarSurface, { root: string; row: string }> = {
	page: { root: "bg-background text-foreground", row: "" },
	rail: {
		root: "bg-sidebar text-sidebar-foreground",
		row: [
			"[--background:var(--sidebar)] [--sable-surface-bg:var(--sidebar)]",
			"[--foreground:var(--sidebar-foreground)]",
			"[--muted:var(--sidebar-accent)]",
			"[--muted-foreground:var(--sidebar-muted-foreground,color-mix(in_oklab,var(--sidebar-foreground)_62%,var(--sidebar)))]",
			"[--accent:var(--sidebar-accent)] [--accent-foreground:var(--sidebar-accent-foreground)]",
			"[--border:var(--sidebar-border)] [--input:var(--sidebar-border)] [--ring:var(--sidebar-ring)]",
			"[--field:var(--sidebar)] [--field-border:var(--sidebar-border)]",
		].join(" "),
	},
	// A dark island: the theme's own dark tokens, so every part keeps its
	// designed contrast, and the bar stays dark on a dark page.
	ink: { root: "dark bg-background text-foreground", row: "[--sable-surface-bg:var(--background)]" },
	brand: {
		root: "bg-primary text-primary-foreground [--top-bar:var(--primary)] [--top-bar-ink:var(--primary-foreground)]",
		row: [
			"[--background:var(--top-bar)] [--sable-surface-bg:var(--top-bar)]",
			// A theme guarantees its label contrast on `primary` for the full ink
			// only, so nothing at rest here is muted and the current link takes the
			// inverted pair rather than a tint that would eat into it.
			"[--foreground:var(--top-bar-ink)] [--muted-foreground:var(--top-bar-ink)]",
			"[--top-bar-current:var(--top-bar-ink)] [--top-bar-current-foreground:var(--top-bar)]",
			"[--muted:color-mix(in_oklab,var(--top-bar-ink)_12%,var(--top-bar))]",
			"[--accent:color-mix(in_oklab,var(--top-bar-ink)_12%,var(--top-bar))] [--accent-foreground:var(--top-bar-ink)]",
			"[--primary:var(--top-bar-ink)] [--primary-mark:var(--top-bar-ink)] [--primary-text:var(--top-bar-ink)] [--primary-foreground:var(--top-bar)]",
			"[--primary-hover:color-mix(in_oklab,var(--top-bar-ink)_90%,var(--top-bar))]",
			"[--secondary:color-mix(in_oklab,var(--top-bar-ink)_12%,var(--top-bar))] [--secondary-foreground:var(--top-bar-ink)]",
			"[--border:color-mix(in_oklab,var(--top-bar-ink)_24%,var(--top-bar))]",
			"[--input:color-mix(in_oklab,var(--top-bar-ink)_40%,var(--top-bar))]",
			"[--field:var(--top-bar)] [--field-border:color-mix(in_oklab,var(--top-bar-ink)_40%,var(--top-bar))]",
			"[--ring:var(--top-bar-ink)]",
		].join(" "),
	},
}

const ITEM_RADIUS = "rounded-surface-[var(--nav-item-radius,var(--radius-sm))]"

/**
 * TopBar: the desktop top bar, for a product whose primary navigation runs
 * across the top instead of down a Sidebar. Brand, nav, search and actions on
 * one row, sticky, aligned to the page inset. Goes in AppShell's `header` slot.
 *
 *   <AppShell
 *     header={
 *       <>
 *         <TopBar
 *           brand={<TopBarBrand mark={<Logo />} label="Ledger" render={<Link to="/" />} />}
 *           nav={
 *             <TopBarNav aria-label="Primary">
 *               <TopBarLink active render={<Link to="/" />}>Home</TopBarLink>
 *               <TopBarLink render={<Link to="/payments" />}>Payments</TopBarLink>
 *             </TopBarNav>
 *           }
 *           actions={<AccountMenu />}
 *         />
 *         <AppHeader title="Ledger" />
 *       </>
 *     }
 *     bottomNav={<BottomNav>…</BottomNav>}
 *   />
 *
 * AppShell reads `data-top-bar` off its direct child and publishes the bar's
 * height as `--top-bar-height`, which is how a Sidebar beside it sticks below
 * the bar instead of sliding under it.
 */
export function TopBar({
	brand,
	nav,
	search,
	actions,
	surface = "page",
	divided = true,
	visibility = "desktop",
	motion,
	className,
	...props
}: TopBarProps) {
	return (
		<header
			data-top-bar={visibility}
			data-surface={surface}
			data-motion={motionAttribute(motion)}
			className={cn(
				"sticky top-0 z-(--z-nav) w-full shrink-0 pt-[env(safe-area-inset-top,0px)]",
				visibility === "desktop" && "hidden lg:block",
				SURFACE[surface].root,
				className,
			)}
			{...props}
		>
			<div
				className={cn(
					// The hairline is inside the height, so the bar is exactly
					// --nav-height and AppShell's offset is exact too.
					"flex h-(--nav-height) items-center gap-6 px-(--page-inset)",
					SURFACE[surface].row,
					divided && "border-b border-border",
				)}
			>
				{brand ? <div className="flex min-w-0 items-center gap-2 lg:shrink-0">{brand}</div> : null}
				{nav ? <div className="hidden min-w-0 items-center lg:flex">{nav}</div> : null}
				{search || actions ? (
					<div className="ms-auto flex shrink-0 items-center gap-3">
						{search ? <div className="hidden w-56 lg:block xl:w-72">{search}</div> : null}
						{actions ? <div className="flex items-center gap-(--control-gap)">{actions}</div> : null}
					</div>
				) : null}
			</div>
		</header>
	)
}
TopBar.displayName = "TopBar"

export interface TopBarBrandProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
	/** The logo mark, drawn at 24px. */
	mark?: ReactNode
	/** The product name. */
	label: ReactNode
	/** Render as a link home, e.g. `render={<Link to="/" />}`. */
	render?: useRender.RenderProp
}

/** The mark and name at the start of the bar. Give it `render` to link home. */
export function TopBarBrand({ mark, label, render, className, ...props }: TopBarBrandProps) {
	return useRender({
		render: render ?? <div />,
		props: {
			...props,
			className: cn(
				"flex min-w-0 items-center gap-2 text-title-sm text-foreground",
				ITEM_RADIUS,
				render && "motion-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className,
			),
			children: (
				<>
					{mark ? <span className="flex size-[1em] shrink-0 items-center justify-center text-2xl">{mark}</span> : null}
					<span className="min-w-0 truncate">{label}</span>
				</>
			),
		},
		defaultTagName: "div",
	})
}
TopBarBrand.displayName = "TopBarBrand"

export interface TopBarNavProps extends ComponentPropsWithRef<"nav"> {
	/**
	 * Names the landmark. Change it when another nav on the page is already
	 * called this.
	 * @default "Primary"
	 */
	"aria-label"?: string
}

/**
 * The bar's `<nav>`. The current-page fill is one element that glides between
 * links, as in Sidebar. When the links outgrow the room between the brand and
 * the actions, the row scrolls sideways under an edge fade instead of wrapping
 * or pushing the actions off the bar.
 */
export function TopBarNav({
	"aria-label": ariaLabel = "Primary",
	className,
	children,
	ref,
	style,
	onScroll,
	...props
}: TopBarNavProps) {
	const navRef = useRef<HTMLElement | null>(null)
	const { sync, style: fadeStyle } = useEdgeFade(navRef, "horizontal")
	const refs = useMemo(() => mergeRefs(navRef, ref), [ref])
	return (
		<nav
			ref={refs}
			aria-label={ariaLabel}
			style={fadeStyle ? { ...fadeStyle, ...style } : style}
			onScroll={(event) => {
				sync()
				onScroll?.(event)
			}}
			className={cn(
				// The padding, pulled back by the margin, is room for the focus ring:
				// a scroll container clips at its padding edge.
				"relative -m-1 flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain p-1 scrollbar-hidden",
				"[&[data-glide]_[data-active]]:bg-transparent",
				className,
			)}
			{...props}
		>
			<HighlightGlide
				follow="data-active"
				timing="selection"
				className={cn(ITEM_RADIUS, "bg-[var(--top-bar-current,var(--accent))] motion-glide")}
			/>
			{children}
		</nav>
	)
}
TopBarNav.displayName = "TopBarNav"

export interface TopBarLinkProps extends ComponentPropsWithRef<"a"> {
	/** Marks the current section: the accent fill and `aria-current="page"`. */
	active?: boolean
	/** Render as your router's link, e.g. `render={<Link to="/payments" />}`. */
	render?: useRender.RenderProp
}

/** One destination in a TopBarNav. An `<a>` unless `render` supplies your router's link. */
export function TopBarLink({ active, render, className, ...props }: TopBarLinkProps) {
	return useRender({
		render: render ?? <a />,
		props: {
			...props,
			"data-active": active ? "" : undefined,
			"aria-current": props["aria-current"] ?? (active ? "page" : undefined),
			className: cn(
				// `relative`: the link paints above the gliding fill.
				"relative inline-flex h-(--control-sm) shrink-0 items-center gap-(--control-gap) whitespace-nowrap px-3 text-label-lg text-muted-foreground sable-surface-interactive motion-interactive",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				"data-[active]:bg-[var(--top-bar-current,var(--accent))] data-[active]:text-[var(--top-bar-current-foreground,var(--accent-foreground))]",
				ITEM_RADIUS,
				className,
			),
		},
		defaultTagName: "a",
	})
}
TopBarLink.displayName = "TopBarLink"
