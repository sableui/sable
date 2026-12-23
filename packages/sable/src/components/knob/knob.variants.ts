import { cva } from "class-variance-authority"

/** The dial's diameter and the type under it. */
export const knobDialVariants = cva(
	"relative shrink-0 cursor-grab rounded-full motion-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[dragging]:cursor-grabbing data-[disabled]:cursor-default data-[readonly]:cursor-default",
	{
		variants: {
			size: { sm: "size-8", md: "size-12", lg: "size-18" },
		},
		defaultVariants: { size: "md" },
	},
)

export const knobTextVariants = cva("max-w-full truncate", {
	variants: {
		size: { sm: "text-label-xs", md: "text-label-sm", lg: "text-label-md" },
	},
	defaultVariants: { size: "md" },
})
