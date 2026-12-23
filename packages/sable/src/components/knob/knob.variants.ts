import { cva } from "class-variance-authority"

/** The dial's diameter and the type under it. */
export const knobDialVariants = cva(
	"relative shrink-0 cursor-grab rounded-full motion-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[dragging]:cursor-grabbing data-[disabled]:cursor-default data-[readonly]:cursor-default",
	{
		variants: {
			size: { sm: "size-8", md: "size-12", lg: "size-18" },
			/** Marks stand outside the dial, where the focus ring is drawn. */
			ticks: { true: "", false: "" },
		},
		// The marks end 8% of the diameter out; the ring starts past them,
		// and the largest needs a little more room above the name.
		compoundVariants: [
			{ ticks: true, size: "sm", className: "focus-visible:ring-offset-3" },
			{ ticks: true, size: "md", className: "focus-visible:ring-offset-4" },
			{ ticks: true, size: "lg", className: "mb-1 focus-visible:ring-offset-6" },
		],
		defaultVariants: { size: "md", ticks: false },
	},
)

export const knobTextVariants = cva("max-w-full truncate", {
	variants: {
		size: { sm: "text-label-xs", md: "text-label-sm", lg: "text-label-md" },
	},
	defaultVariants: { size: "md" },
})
