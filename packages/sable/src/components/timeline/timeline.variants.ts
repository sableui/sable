import { cva } from "class-variance-authority"

/**
 * The disc an `icon` sits in: the column's own size, muted, with the status
 * carried by the glyph's ink. A coloured fill per event turned a history into a
 * row of alerts; the one deploy that failed should be the only red on it.
 */
export const timelineMarkVariants = cva(
	"flex size-(--timeline-mark) shrink-0 items-center justify-center rounded-full bg-muted",
	{
		variants: {
			tone: {
				neutral: "text-muted-foreground",
				info: "text-tone-info",
				success: "text-success",
				warning: "text-tone-warning",
				destructive: "text-destructive",
			},
		},
		defaultVariants: {
			tone: "neutral",
		},
	},
)
