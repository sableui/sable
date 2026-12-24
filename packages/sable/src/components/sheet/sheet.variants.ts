import { cva } from "class-variance-authority"

/** A side sheet's measure, shared by left and right. */
const SIDE_WIDTH =
	"w-(--sheet-w) max-w-(--sheet-max-w) [--sheet-w:--spacing(95)] [--sheet-max-w:90vw] max-sm:[--sheet-w:100%] max-sm:[--sheet-max-w:100%]"

/*
 * The device's safe areas, on the edges a sheet touches. A transparent border
 * rather than padding: the popup is what scrolls, and padding scrolls away with
 * the content, which then runs under the clock or the home indicator. A border
 * is outside the scrollport, the panel's own fill still shows through it, the
 * corner close button is placed inside it, and a caller's `p-0` keeps it. Zero
 * on a desktop. A keyboard already covers the home indicator, so it is taken off.
 */
const SAFE_TOP = [
	"border-t-[length:env(safe-area-inset-top,0px)] border-t-transparent",
	// A dark theme's shadow lights the panel's top edge from inside the border,
	// which here would rule a line below the clock. This paints over that line,
	// and is nothing where there is no inset.
	"inset-shadow-[0_min(1px,env(safe-area-inset-top,0px))_0_0_var(--popover)]",
].join(" ")
const SAFE_BOTTOM =
	"border-b-[length:max(0px,env(safe-area-inset-bottom,0px)-var(--sheet-keyboard-inset,0px))] border-b-transparent"

/**
 * Edge-anchored sheet surface. The shared base pins the popup to a viewport
 * edge and wires the enter/exit slide via Base UI's data-[starting-style] /
 * data-[ending-style] attributes; each `side` supplies its anchor, sizing,
 * inner border, and off-screen translate. Popover surface, square corners (the
 * panel meets the viewport on three sides, so a radius would only show on one
 * edge). Side widths are on the spacing scale (w-95, 380px at the default
 * ladder), so a roomier Character widens the panel with its content. Below `sm`
 * a side sheet is the full width: capped at 90vw it left 39px of page on a phone,
 * too little to read and a stray tap away from closing. Both measures are
 * variables, so a caller's own `w-*` or `max-w-*` still replaces them outright.
 *
 * Every side is height-bounded — left/right by `h-full`, top/bottom by
 * `max-h-[80vh]` — so a sheet whose content outgrows its bound has to scroll or
 * it clips, and Base UI has locked the page scroll behind it, leaving nothing to
 * reach the rest with. The overflow sits on the popup itself (the flex column),
 * so `SheetFooter`'s `mt-auto` still pins it to the bottom of a short sheet and
 * simply follows the content in a long one.
 *
 * Swipe-to-dismiss (Base UI Drawer): while a finger drags the sheet, Base UI
 * writes the travel into --drawer-swipe-movement-x/-y and sets data-swiping
 * (inline transition: none, so the panel tracks the finger 1:1). Each side
 * translates along its own axis only via `transform`, which composes with the
 * Tailwind `translate` used for enter/exit — so a released swipe continues
 * off-screen from where the finger left it. A swipe dismissal scales the exit
 * duration by --drawer-swipe-strength (a fast flick leaves faster), still in
 * units of the motion token, so reduced motion keeps it instant.
 *
 * Snap points (bottom only): Base UI writes the active stop as
 * --drawer-snap-point-offset, the distance the full panel sits below its
 * resting place, and the bottom side adds it to the swipe travel in the same
 * transform. A release glides to the next stop on the same transform
 * transition as the enter/exit, so reduced motion snaps there instantly.
 *
 * The on-screen keyboard: --sheet-keyboard-inset (SheetContent, from
 * visualViewport) lifts a bottom sheet off the keyboard and takes the keyboard
 * out of its height budget, where `dvh` alone does not.
 */
export const sheetVariants = cva(
	"fixed z-(--z-overlay) flex flex-col gap-4 overflow-y-auto overscroll-contain border-border-floating bg-popover sable-surface-popover [--sheet-p:--spacing(6)] p-(--sheet-p) text-popover-foreground shadow-lg outline-none transition-transform duration-(--motion-duration-base) ease-emphasized scrollbar-quiet data-[swiping]:select-none data-[swipe-dismiss]:duration-[calc(var(--motion-duration-base)*var(--drawer-swipe-strength))]",
	{
		variants: {
			side: {
				right:
					`inset-y-0 right-0 [transform:translateX(var(--drawer-swipe-movement-x))] h-full ${SIDE_WIDTH} border-l ${SAFE_TOP} ${SAFE_BOTTOM} data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full`,
				left: `inset-y-0 left-0 [transform:translateX(var(--drawer-swipe-movement-x))] h-full ${SIDE_WIDTH} border-r ${SAFE_TOP} ${SAFE_BOTTOM} data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full`,
				top: `inset-x-0 top-0 [transform:translateY(var(--drawer-swipe-movement-y))] h-auto max-h-[80vh] w-full border-b ${SAFE_TOP} data-[ending-style]:-translate-y-full data-[starting-style]:-translate-y-full`,
				bottom: [
					"inset-x-0 bottom-(--sheet-keyboard-inset,0) [transform:translateY(calc(var(--drawer-snap-point-offset,0px)_+_var(--drawer-swipe-movement-y,0px)))] h-auto max-h-[min(80vh,calc(100dvh_-_var(--sheet-keyboard-inset,0px)_-_var(--sheet-top-gap)))] w-full border-t [--sheet-top-gap:--spacing(10)] data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full",
					SAFE_BOTTOM,
					// Snap points: the panel is the full stop's height, and the active stop
					// is Base UI's offset, translated down. The hidden part becomes bottom
					// padding, so the scroll area, and SheetFooter's mt-auto, end at the
					// visible edge rather than under the screen's.
					"data-[snap-points]:h-[calc(100dvh_-_var(--sheet-keyboard-inset,0px)_-_var(--sheet-top-gap))] data-[snap-points]:max-h-none data-[snap-points]:pb-[calc(var(--sheet-p)_+_var(--drawer-snap-point-offset,0px))] data-[snap-points]:[--sheet-handle-pull:calc(var(--sheet-p)_-_--spacing(3))]",
				].join(" "),
			},
		},
		defaultVariants: {
			side: "right",
		},
	},
)
