"use client"

import { Drawer as Base } from "@base-ui/react/drawer"
import type { VariantProps } from "class-variance-authority"
import {
	type ComponentProps,
	type CSSProperties,
	createContext,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react"
import { Icon } from "../../icon/Icon"
import { cn } from "../../lib/cn"
import { hitTargetTouch } from "../../lib/hit-target"
import { FocusReturnProvider, useFocusReturn, useFocusReturnDefault } from "../../lib/focus-return"
import { withPortalThemeScope } from "../../lib/portal-theme-scope"
import { PresentationProvider, StackedActionsContext, usePresentation } from "../../lib/presentation"
import { mergeRefs } from "../../lib/refs"
import { useRootMark } from "../../lib/root-mark"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { Button } from "../button/button"
import { sheetVariants } from "./sheet.variants"

declare const process: { env: { NODE_ENV?: string } }

/**
 * Sheet — an edge-anchored drawer built on Base UI's Drawer (focus trap, scroll
 * lock, ARIA, Esc/click-outside dismissal all come from Base UI, the same as
 * Dialog). Unlike the centered Dialog, the popup slides in from a viewport edge
 * (`side`) and can be swiped back out toward that edge on touch. Compose:
 *
 *   <Sheet>
 *     <SheetTrigger render={<Button>Open</Button>} />
 *     <SheetContent side="right">
 *       <SheetHeader>
 *         <SheetTitle>Filters</SheetTitle>
 *         <SheetDescription>Narrow the feed.</SheetDescription>
 *       </SheetHeader>
 *       …
 *       <SheetFooter>
 *         <SheetClose render={<Button variant="secondary">Cancel</Button>} />
 *         <SheetClose render={<Button>Apply</Button>} />
 *       </SheetFooter>
 *     </SheetContent>
 *   </Sheet>
 *
 * `side` defaults to "right". Left/right are full-height side panels; top/bottom
 * span the width and auto-size up to 80vh.
 */

type SheetSide = NonNullable<VariantProps<typeof sheetVariants>["side"]>

/** The swipe that dismisses a sheet is always back toward the edge it came from. */
const SWIPE_DIRECTION = {
	right: "right",
	left: "left",
	top: "up",
	bottom: "down",
} as const satisfies Record<SheetSide, Base.Root.Props["swipeDirection"]>

/**
 * `side` lives on SheetContent, but Base UI reads the swipe direction from the
 * Root. SheetContent reports its side up through `reportSide` so the API stays
 * where it always was, and reads back whether the Root was given snap points.
 */
const SheetRootContext = createContext<{ reportSide: (side: SheetSide) => void; snaps: boolean } | null>(null)

/** A snap point: a fraction of the viewport (0–1), pixels (> 1), or a `px` / `rem` string. */
export type SheetSnapPoint = number | string

/**
 * Root props: everything Base UI Drawer.Root takes except the swipe direction,
 * which comes from SheetContent's `side`.
 *
 * Snap points are a bottom sheet's: stops the panel rests at between closed
 * and fully open, dragged between by its handle or any touch swipe. They take
 * effect only with `side="bottom"`; a side or top sheet ignores them and a
 * development build says so, rather than half-applying a bottom-sheet gesture
 * to a panel that slides sideways.
 */
export type SheetProps<Payload = unknown> = Omit<Base.Root.Props<Payload>, "swipeDirection">

export function Sheet<Payload = unknown>({
	snapPoints,
	snapPoint,
	defaultSnapPoint,
	onSnapPointChange,
	snapToSequentialPoints,
	open,
	onOpenChange,
	...props
}: SheetProps<Payload>) {
	// Focus returns to whatever held it when the sheet opened, trigger or not
	// (lib/focus-return); SheetContent takes it as its default finalFocus.
	const focus = useFocusReturn(open, onOpenChange)
	const [side, setSide] = useState<SheetSide>("right")
	const snaps = Boolean(snapPoints?.length)
	const context = useMemo(() => ({ reportSide: setSide, snaps }), [snaps])
	// Only the stops are gated to a bottom sheet (Base UI also applies them to an
	// upward swipe, which the top panel is not styled for). The snap point's
	// state is always forwarded: `side` arrives from SheetContent after the
	// first render, and Base UI decides controlled-or-not on that first render
	// for good, so withholding `snapPoint` then made a controlled sheet
	// uncontrolled for its whole life.
	return (
		<SheetRootContext.Provider value={context}>
			<FocusReturnProvider value={focus.focusReturn}>
				<Base.Root
					{...props}
					open={open}
					onOpenChange={focus.onOpenChange}
					snapPoints={snaps && side === "bottom" ? snapPoints : undefined}
					snapPoint={snapPoint}
					defaultSnapPoint={defaultSnapPoint}
					onSnapPointChange={onSnapPointChange}
					snapToSequentialPoints={snapToSequentialPoints}
					swipeDirection={SWIPE_DIRECTION[side]}
				/>
			</FocusReturnProvider>
		</SheetRootContext.Provider>
	)
}
Sheet.displayName = "Sheet"

/**
 * Inside try, not behind `typeof process`, for the reason Icon gives: bundlers
 * replace the literal text, and a build that defines nothing reads as production.
 */
function isDevelopment() {
	try {
		return process.env.NODE_ENV !== "production"
	} catch {
		return false
	}
}

/**
 * The height the on-screen keyboard takes from the bottom of the layout
 * viewport, from `visualViewport`. Neither Base UI's Drawer nor `dvh` accounts
 * for it: on iOS, and on Android's default `resizes-visual`, the keyboard
 * covers the page instead of resizing it, so a bottom sheet pinned to
 * `bottom: 0` keeps its focused field under the keys. 0 where the API is
 * missing or the keyboard is down.
 */
function useKeyboardInset(enabled: boolean) {
	const [inset, setInset] = useState(0)
	useIsomorphicLayoutEffect(() => {
		const viewport = typeof window === "undefined" ? undefined : window.visualViewport
		if (!enabled || !viewport) return
		// A pinch-zoomed viewport is also shorter than the window, but that is the
		// reader's zoom, not a keyboard: lifting the sheet then floated it half a
		// screen up. Zoomed, the keyboard is not measured at all.
		const measure = () =>
			setInset(
				Math.abs(viewport.scale - 1) > 0.01
					? 0
					: Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop)),
			)
		measure()
		const listeners = new AbortController()
		const { signal } = listeners
		viewport.addEventListener("resize", measure, { signal })
		viewport.addEventListener("scroll", measure, { signal })
		return () => {
			listeners.abort()
			setInset(0)
		}
	}, [enabled])
	return inset
}

export const SheetTrigger = Base.Trigger
export const SheetClose = Base.Close
export const SheetPortal = withPortalThemeScope(Base.Portal)

type ContentProps = Omit<ComponentProps<typeof Base.Popup>, "className" | "initialFocus"> &
	VariantProps<typeof sheetVariants> & {
		className?: string
		/**
		 * What takes focus when the sheet opens. By default the first control on
		 * mouse and keyboard, and the panel on touch so the virtual keyboard does
		 * not jump up. Pass `"panel"` for a sheet that is read first (a
		 * transaction, an order), so no caret lands in a note box further down;
		 * Tab then reaches the first control. Also takes a ref to a field, or a
		 * function of how it was opened (`"touch"`, `"mouse"`, `"keyboard"`).
		 * @default first control; the panel on touch
		 */
		initialFocus?: ComponentProps<typeof Base.Popup>["initialFocus"] | "panel"
		/**
		 * Render a built-in close (X) button in the top-end corner. A side sheet
		 * is a desktop panel with no swipe a mouse can make, so without one it
		 * closes only by Esc, the scrim, or a footer button the caller remembered.
		 * A top or bottom sheet is dismissed by its swipe and usually ends in
		 * actions, so it shows none unless asked.
		 * @default true for side="left" | "right", false for "top" | "bottom"
		 */
		showCloseButton?: boolean
		/** The built-in close button's accessible name. @default "Close" */
		closeLabel?: string
	}

/**
 * Backdrop + edge-anchored popup surface. Renders through a portal. Pick the
 * entry edge with `side` ("right" | "left" | "top" | "bottom", default "right").
 *
 * The children sit in Base UI's Drawer.Content (as `display: contents`, so they
 * stay flex items of the popup column): a mouse drag that starts on content
 * selects text instead of dragging the sheet. Touch swipes work anywhere.
 */
let warnedSnapSide = false

export function SheetContent({
	className,
	children,
	side,
	initialFocus,
	finalFocus,
	ref,
	style,
	showCloseButton,
	closeLabel = "Close",
	...props
}: ContentProps) {
	const focusReturn = useFocusReturnDefault()
	const root = useContext(SheetRootContext)
	const resolvedSide = side ?? "right"
	const showClose = showCloseButton ?? (resolvedSide === "left" || resolvedSide === "right")
	// A side sheet with no close button keeps a strip of the page on a phone:
	// tapping it is then the way out a reader can see.
	const keepsStrip = !showClose && (resolvedSide === "left" || resolvedSide === "right")
	const reportSide = root?.reportSide
	useIsomorphicLayoutEffect(() => {
		reportSide?.(resolvedSide)
	}, [reportSide, resolvedSide])
	const snaps = Boolean(root?.snaps) && resolvedSide === "bottom"
	if (root?.snaps && resolvedSide !== "bottom" && !warnedSnapSide && isDevelopment()) {
		warnedSnapSide = true
		console.warn(`Sable: <Sheet snapPoints> applies to side="bottom" only; this sheet opens from the ${resolvedSide}, so its snap points are ignored.`)
	}
	const popupRef = useRef<HTMLDivElement>(null)
	// The popup mounts when the sheet opens, after this component, so its width
	// is followed through state rather than read from the ref at mount.
	const [popup, setPopup] = useState<HTMLDivElement | null>(null)
	const scrimMark = useRootMark("data-sable-scrim-open")
	const edgeMark = useRootMark(
		resolvedSide === "right" ? "data-sable-sheet-open-right" : resolvedSide === "left" ? "data-sable-sheet-open-left" : undefined,
	)
	const mergedRef = useMemo(
		() => mergeRefs<HTMLDivElement>(popupRef, ref, setPopup, focusReturn?.popupRef, edgeMark),
		[ref, focusReturn, edgeMark],
	)

	// Measured only while this bottom sheet is open: a closed one has nothing
	// to lift, and every sheet on a page listening would re-render them all on
	// each viewport scroll.
	const keyboardInset = useKeyboardInset(resolvedSide === "bottom" && popup !== null)
	const keyboardVars = { "--sheet-keyboard-inset": `${keyboardInset}px` } as CSSProperties

	// A toast stack on this sheet's edge moves beside it (styles.css). It needs
	// the sheet's real width, which a className can change, so a side sheet
	// publishes it on <html> while it is mounted.
	useIsomorphicLayoutEffect(() => {
		if (!popup || (resolvedSide !== "left" && resolvedSide !== "right")) return
		const root = document.documentElement
		const name = `--sable-sheet-${resolvedSide}-w`
		const publish = () => root.style.setProperty(name, `${popup.offsetWidth}px`)
		publish()
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish)
		observer?.observe(popup)
		return () => {
			observer?.disconnect()
			root.style.removeProperty(name)
		}
	}, [popup, resolvedSide])

	return (
		<SheetPortal>
			<Base.Backdrop ref={scrimMark} data-sable-scrim="" className="fixed inset-0 z-(--z-overlay) bg-overlay/(--scrim-alpha) opacity-[calc(1_-_var(--drawer-swipe-progress))] motion-fade data-[swiping]:transition-none" />
			<Base.Viewport className="fixed inset-0 z-(--z-overlay)">
				<Base.Popup
					ref={mergedRef}
					// Match Dialog's default: first tabbable on mouse/keyboard, the panel
					// itself on touch so the virtual keyboard does not jump up. (Drawer's
					// own default is always the panel.) `"panel"` asks for the panel on
					// every input, for a sheet that is read before it is edited; a field
					// that took focus with autoFocus keeps it.
					initialFocus={
						initialFocus === undefined
							? (type) => (type === "touch" ? popupRef.current : true)
							: initialFocus === "panel"
								? () => (popupRef.current?.contains(document.activeElement) ? false : popupRef.current)
								: initialFocus
					}
					// Back to the element focused when the sheet opened; explicit wins.
					finalFocus={finalFocus === undefined ? focusReturn?.finalFocus : finalFocus}
					// Toasts read this to keep clear of the sheet's actions (styles.css).
					data-sable-sheet={resolvedSide}
					data-snap-points={snaps ? "" : undefined}
					className={cn(
						sheetVariants({ side }),
						// The close button is pinned over the top-end corner, so the
						// header leaves it room (Dialog does the same).
						showClose && "[&_[data-slot=sheet-header]]:pe-8",
						keepsStrip && "max-sm:[--sheet-w:--spacing(95)] max-sm:[--sheet-max-w:90vw]",
						className,
					)}
					{...props}
					// The keyboard inset is merged under the caller's style, which Base UI
					// also accepts as a function of the popup's state.
					style={
						typeof style === "function"
							? (state) => ({ ...keyboardVars, ...style(state) })
							: { ...keyboardVars, ...style }
					}
				>
					{snaps ? (
						// The grip says "drag me". Decorative: the stops are reached by
						// swipe, and the sheet's content stays reachable by scrolling
						// and by keyboard whichever stop it rests at.
						<div
							aria-hidden
							data-slot="sheet-handle"
							className="-mt-(--sheet-handle-pull) mb-0 h-1 w-10 shrink-0 self-center rounded-full bg-border-strong"
						/>
					) : null}
					<Base.Content className="contents">
						{/* A bottom sheet is the phone's sheet: it owns its content's actions
						    (lib/presentation). A side sheet is a page again, even one opened
						    from inside a bottom sheet. */}
						<PresentationProvider value={resolvedSide === "bottom" ? "sheet" : "page"}>{children}</PresentationProvider>
					</Base.Content>
					{showClose ? (
						// Dialog's own close: a ghost icon button in the corner. It stands
						// alone, so its touch target grows to 44px without moving it.
						<Base.Close
							render={
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={closeLabel}
									className={`${hitTargetTouch} absolute end-4 top-4 text-muted-foreground`}
								/>
							}
						>
							<Icon name="xmark" />
						</Base.Close>
					) : null}
				</Base.Popup>
			</Base.Viewport>
		</SheetPortal>
	)
}
SheetContent.displayName = "SheetContent"

type TitleProps = Omit<ComponentProps<typeof Base.Title>, "className"> & {
	className?: string
}
export function SheetTitle({ className, ...props }: TitleProps) {
	return (
		<Base.Title
			className={cn("text-title-lg text-popover-foreground", className)}
			{...props}
		/>
	)
}
SheetTitle.displayName = "SheetTitle"

type DescriptionProps = Omit<
	ComponentProps<typeof Base.Description>,
	"className"
> & { className?: string }
export function SheetDescription({ className, ...props }: DescriptionProps) {
	return (
		<Base.Description
			className={cn("text-body-sm text-muted-foreground", className)}
			{...props}
		/>
	)
}
SheetDescription.displayName = "SheetDescription"

/** Stacked title + description block, pinned to the top of the sheet. */
export function SheetHeader({ className, ...props }: ComponentProps<"div">) {
	return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5", className)} {...props} />
}
SheetHeader.displayName = "SheetHeader"

/**
 * Rows that run edge to edge in the sheet — Entity rows, most often: a queue,
 * notifications, a picker. The list bleeds through the sheet's padding and
 * hands it back to each row (`--entity-px` from `--sheet-p`), so a row's
 * avatar and text line up with SheetHeader while its hover fill reaches the
 * panel's edges. Without it, Entity's own inset stacks on the sheet's and the
 * rows sit 12px in from the header. The Sheet equivalent of CardList.
 *
 *   <SheetContent>
 *     <SheetHeader><SheetTitle>Up next</SheetTitle></SheetHeader>
 *     <SheetList>{queue.map((t) => <Entity key={t.id} title={t.title} … />)}</SheetList>
 *   </SheetContent>
 */
export function SheetList({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="sheet-list"
			className={cn(
				"-mx-(--sheet-p) flex flex-col [--entity-radius:0px] [--entity-px:var(--sheet-p)]",
				className,
			)}
			{...props}
		/>
	)
}
SheetList.displayName = "SheetList"

/**
 * Action row, pushed to the bottom edge of the sheet via mt-auto. In a bottom
 * sheet it stacks: full width, the primary (last, on a page) on top, capped at
 * a phone's width so a wide screen does not stretch two buttons across it.
 */
export function SheetFooter({ className, children, ...props }: ComponentProps<"div">) {
	const stacked = usePresentation() === "sheet"
	return (
		<div
			data-actions={stacked ? "stack" : "row"}
			className={cn(
				"mt-auto flex items-center justify-end gap-2",
				className,
				stacked && "w-full max-w-sm flex-col-reverse items-stretch justify-start self-center",
			)}
			{...props}
		>
			{stacked ? <StackedActionsContext.Provider value={true}>{children}</StackedActionsContext.Provider> : children}
		</div>
	)
}
SheetFooter.displayName = "SheetFooter"
