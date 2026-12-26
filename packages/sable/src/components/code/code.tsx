import { type ComponentPropsWithRef, isValidElement, type ReactNode } from "react"
import { cn } from "../../lib/cn"

export interface CodeProps extends ComponentPropsWithRef<"code"> {}

/** Up to this many characters a code span fits a phone's column with room to spare. */
const SHORT_CODE = 24

/**
 * How many characters the children print. A component that draws its own text
 * counts as long, since its length can't be read from here.
 */
function textLength(node: ReactNode): number {
	if (node == null || typeof node === "boolean") return 0
	if (typeof node === "string" || typeof node === "number") return String(node).length
	if (Array.isArray(node)) return node.reduce<number>((sum, child) => sum + textLength(child), 0)
	if (isValidElement<{ children?: ReactNode }>(node) && node.props.children != null) return textLength(node.props.children)
	return Number.POSITIVE_INFINITY
}

/**
 * Inline code. A styled `<code>` for code spans inside running text.
 *
 * Sized from the text it sits in (`0.875em` — a mono face runs large, so a
 * touch under the surrounding size reads as the same size), not a fixed tier:
 * the fixed 11px read as fine print inside 15px body copy and went smaller
 * still in a heading. Padding is in em for the same reason.
 *
 * A name, a flag or a short command (24 characters or fewer) stays on one line:
 * broken at its hyphen, `--code` reads as two things. Longer code wraps, inside a
 * word if it must, so it never widens the page. In an `h1` even a short name may
 * wrap, because at that size it can be wider than a phone.
 */
export function Code({ className, children, ...props }: CodeProps) {
	return (
		<code
			className={cn(
				"rounded-xs bg-muted px-[0.35em] py-[0.15em] font-mono text-[0.875em] tabular-nums text-foreground",
				textLength(children) <= SHORT_CODE ? "whitespace-nowrap in-[h1]:whitespace-normal" : "wrap-break-word",
				className,
			)}
			{...props}
		>
			{children}
		</code>
	)
}
Code.displayName = "Code"
