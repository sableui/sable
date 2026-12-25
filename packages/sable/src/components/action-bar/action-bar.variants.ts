import { cva } from "class-variance-authority"

/*
 * Where the bar sticks. The viewport's foot may already hold a BottomNav (fixed,
 * below `lg`) and an AppShell dock (a player), so the bar stands on both. The
 * shell publishes the dock's height; the nav's is a token.
 *
 * Neither counts when the bar scrolls inside something that ends above them: a
 * dialog or sheet, a Workspace (its nav is a row of its own), or the inset
 * shell's main panel.
 */
const STANDS_ON = [
	"bottom-[calc(var(--action-bar-nav,0px)+var(--action-bar-dock,0px))]",
	"[&:not([role=dialog]_*,[role=alertdialog]_*)]:[--action-bar-dock:var(--dock-height,0px)]",
	"lg:[&:is([data-frame=inset]_*)]:[--action-bar-dock:0px]",
	"max-lg:[:root:has([data-sable-bottom-nav])_&:not([role=dialog]_*,[role=alertdialog]_*,[data-workspace-body]_*)]:[--action-bar-nav:calc(var(--nav-height,56px)+env(safe-area-inset-bottom,0px))]",
].join(" ")

/*
 * The home indicator's inset, unless something below the bar already pads it.
 * Set as a variable so `staticFrom` can drop it with the rest of the padding.
 */
const SAFE_AREA = [
	"pb-(--action-bar-safe) [--action-bar-safe:env(safe-area-inset-bottom,0px)]",
	"max-lg:[:root:has([data-sable-bottom-nav])_&:not([role=dialog]_*,[role=alertdialog]_*)]:[--action-bar-safe:0px]",
	"[:root:has([data-app-shell-dock])_&:not([role=dialog]_*,[role=alertdialog]_*)]:[--action-bar-safe:0px]",
	// A sheet keeps its whole panel off the inset (sheet.variants).
	"[[data-sable-sheet]_&]:[--action-bar-safe:0px]",
].join(" ")

/**
 * The bar's surface. Opaque, so nothing shows through it, with an edge that is
 * reserved at rest and drawn only while content is under it
 * (`data-overlapping`, set by the component).
 */
export const actionBarVariants = cva(
	`@container/action-bar sticky z-(--z-sticky) w-full border-t border-transparent bg-background motion-interactive data-overlapping:border-border [--action-bar-py:--spacing(3)] ${STANDS_ON} ${SAFE_AREA}`,
	{
		variants: {
			bleed: {
				true: "-mx-(--page-inset) w-[calc(100%+var(--page-inset)*2)] px-(--page-inset)",
				false: "",
			},
			staticFrom: {
				sm: "sm:static sm:z-auto sm:mx-0 sm:w-full sm:border-t-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:[--action-bar-py:0px]",
				md: "md:static md:z-auto md:mx-0 md:w-full md:border-t-0 md:bg-transparent md:px-0 md:pb-0 md:[--action-bar-py:0px]",
				lg: "lg:static lg:z-auto lg:mx-0 lg:w-full lg:border-t-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:[--action-bar-py:0px]",
				xl: "xl:static xl:z-auto xl:mx-0 xl:w-full xl:border-t-0 xl:bg-transparent xl:px-0 xl:pb-0 xl:[--action-bar-py:0px]",
				"2xl": "2xl:static 2xl:z-auto 2xl:mx-0 2xl:w-full 2xl:border-t-0 2xl:bg-transparent 2xl:px-0 2xl:pb-0 2xl:[--action-bar-py:0px]",
			},
		},
		defaultVariants: { bleed: false },
	},
)
