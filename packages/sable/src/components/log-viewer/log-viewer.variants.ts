import { cva } from "class-variance-authority"

/**
 * One line of the log. The band runs the full width of the viewer and the
 * line's own padding sits inside it, so a number or a time never touches the
 * edge of the colour. Only an error gets a band: a warning is inked and named,
 * and a screen of warnings still leaves the failure as the thing you see first.
 *
 * Columns come from the viewer, measured in `ch` over the whole log, so every
 * row agrees on them whichever rows are rendered. Under 28rem of its own width
 * the line stacks: number, time and level on one row, the message beneath.
 */
export const logLineVariants = cva("group/line relative grid items-baseline gap-x-3 px-3 py-0.5", {
	variants: {
		level: {
			info: "",
			warning: "",
			error: "bg-destructive/8",
		},
		stacked: {
			true: "grid-cols-(--log-columns-stacked) gap-y-0.5 py-1 @md:grid-cols-(--log-columns) @md:py-0.5",
			false: "grid-cols-(--log-columns-stacked) @md:grid-cols-(--log-columns)",
		},
		current: {
			true: "bg-foreground/5",
			false: "",
		},
	},
	compoundVariants: [{ level: "error", current: true, className: "bg-destructive/8 ring-1 ring-destructive/50 ring-inset" }],
	defaultVariants: {
		level: "info",
		stacked: false,
		current: false,
	},
})
