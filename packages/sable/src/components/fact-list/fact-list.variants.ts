import { cva } from "class-variance-authority"

/**
 * The list's columns. A horizontal list is one two-column grid that every row
 * shares through subgrid, so values start on one edge however long the terms
 * are. The term column is as wide as its longest term, up to 45%, unless
 * `termWidth` fixes it. A vertical list is a grid too, so `grid-cols-2` in
 * `className` sets stacked facts side by side.
 */
export const factListVariants = cva("text-body-sm text-foreground", {
	variants: {
		orientation: {
			horizontal: "grid grid-cols-[var(--fact-term,fit-content(45%))_minmax(0,1fr)] gap-x-4",
			vertical: "grid gap-x-6",
		},
		divided: {
			true: "",
			false: "",
		},
		// Columns are at least one width (`termWidth`, or 8rem) and as wide as the
		// figure needs. Flex, not an auto-fit grid: a grid holds every column to the
		// fixed width once the row is full, and a long figure then ran into the next.
		appearance: {
			default: "",
			figures: "flex flex-wrap gap-x-10 gap-y-6",
		},
	},
	compoundVariants: [
		{ orientation: "horizontal", divided: false, className: "gap-y-2" },
		{ orientation: "vertical", divided: false, className: "gap-y-4" },
	],
	defaultVariants: {
		orientation: "horizontal",
		divided: false,
		appearance: "default",
	},
})
