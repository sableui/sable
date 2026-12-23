import { cva } from "class-variance-authority"

/**
 * A filter's trigger in the bar, over `SelectTrigger size="sm"`.
 *
 * Select fills its container because a form field should. In a row of filters
 * that gives each one a full line, so here the trigger is as wide as what it
 * says, up to a cap that keeps one long value from taking the row.
 *
 * The callers add `useTypeTier().control`, the tier of the view toggles: at the
 * body tier this row was larger than the table rows under it and read as louder
 * than the data.
 *
 * `set` is the difference a reader scans for. An unset filter is a quiet
 * outline holding only its name in muted ink. A set one takes the tint and edge
 * of a selected outline Pill, and says its value in full ink.
 */
export const filterBarTriggerVariants = cva("w-fit max-w-64 shrink-0", {
	variants: {
		set: {
			true: "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/15",
			false: "text-muted-foreground hover:text-foreground",
		},
	},
	defaultVariants: { set: false },
})
