import { cva } from "class-variance-authority"

/**
 * One column. `filled` gives it a well; `plain` leaves the cards on the page.
 *
 * The well is `muted` at full strength. At half strength it landed on the card's
 * own tone in dark mode (1.00 to 1.06:1 in every bundled theme), so the cards
 * vanished into it. themes.test.ts holds muted clear of both page and card.
 */
export const boardColumnVariants = cva(
	"group/column flex min-h-0 min-w-0 max-w-sm flex-[1_0_min(85%,--spacing(68))] snap-start flex-col gap-1",
	{
		variants: {
			variant: {
				plain: "",
				filled: "rounded-lg bg-muted p-1",
			},
		},
		defaultVariants: { variant: "plain" },
	},
)

/** One card: the drag, focus and lifted states, on a surface or on none. */
export const boardCardVariants = cva(
	[
		"block w-full rounded-md text-start motion-interactive cursor-grab touch-manipulation select-none [-webkit-touch-callout:none]",
		"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
		// Where a dragged card came from: still there, holding its place.
		"data-[lifted=pointer]:opacity-40",
		// Picked up from the keyboard it stays put while the line moves.
		"data-[lifted=keyboard]:shadow-md data-[lifted=keyboard]:ring-2 data-[lifted=keyboard]:ring-primary-mark",
		// The copy under the pointer.
		"data-[lifted=ghost]:shadow-lg",
	],
	{
		variants: {
			variant: {
				card: "border border-border bg-card text-card-foreground shadow-xs hover:border-border-strong",
				plain: "",
			},
		},
		defaultVariants: { variant: "card" },
	},
)
