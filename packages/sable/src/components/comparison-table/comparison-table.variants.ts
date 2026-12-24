import { cva } from "class-variance-authority"

/**
 * The table's type and its row height. Three fixed columns: the outer two are
 * equal, so the measures stand on the table's centre line however long a value is.
 */
export const comparisonTableVariants = cva("w-full table-fixed border-collapse text-foreground", {
	variants: {
		size: {
			sm: "text-body-sm [--comparison-py:--spacing(2)]",
			md: "text-body-md [--comparison-py:--spacing(3)]",
		},
	},
	defaultVariants: { size: "md" },
})
