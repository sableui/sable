import type { ComponentPropsWithRef } from "react"
import { cn } from "../../lib/cn"

export interface MiddleTruncateProps
	extends Omit<ComponentPropsWithRef<"span">, "title" | "children"> {
	/** The full string to render. Truncated in the middle if long enough. */
	text: string
	/** How many leading characters to keep. Not used with `fit`. @default 6 */
	startChars?: number
	/** How many trailing characters to keep. @default 6, or 16 with `fit` */
	endChars?: number
	/**
	 * Shorten only when the text does not fit the space it is given, and only as
	 * much as it must: the start gives way and the last `endChars` stay. For names
	 * whose end tells them apart (a symphony's movement, a dated file). The end is
	 * moved to a word boundary when there is one near. @default false
	 */
	fit?: boolean
}

/** Characters as people count them, so an accent or an emoji is never cut in half. */
function graphemes(text: string): string[] {
	if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return Array.from(text)
	return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (part) => part.segment)
}

/** The text in two: what may be shortened, and the end that stays. */
function splitEnd(text: string, endChars: number): [string, string] {
	const chars = graphemes(text)
	let from = Math.max(0, chars.length - endChars)
	// A whole word reads better than "…nor: IV. Allegro", if it does not cost half the end.
	const space = chars.findIndex((char, i) => i >= from && /\s/.test(char))
	if (from > 0 && space !== -1 && space + 1 - from <= endChars / 2) from = space + 1
	return [chars.slice(0, from).join(""), chars.slice(from).join("")]
}

/**
 * Middle-truncates a long string (hash, address, signature) so the start and
 * end stay legible while the middle collapses to an ellipsis:
 * `5J7s…8xQp`. When truncated, the full value is exposed to assistive tech via a
 * visually-hidden copy (the visible ellipsized text is hidden from AT) and kept
 * on `title` for a pointer tooltip, so screen readers announce the whole value
 * rather than the abbreviation. The visible text uses the mono type scale with
 * tabular figures so fixed-width glyphs line up. If the string is short enough
 * that truncation would not save space, it renders verbatim.
 *
 * With `fit` the browser does the shortening, by width: nothing is measured, and
 * a name with room is shown whole.
 */
export function MiddleTruncate({
	text,
	startChars = 6,
	fit = false,
	endChars = fit ? 16 : 6,
	className,
	...props
}: MiddleTruncateProps) {
	if (fit) {
		const [start, end] = splitEnd(text, endChars)
		return (
			<span title={text} className={cn("block min-w-0 text-mono-sm tabular-nums", className)} {...props}>
				{/* Laid out in the text's own direction, so an English title in a
				    right-to-left page keeps its end at its end. */}
				<span aria-hidden="true" dir="auto" className="flex w-fit max-w-full whitespace-pre">
					{/* Not `truncate`: its nowrap drops the space at the join. */}
					<span className="min-w-0 overflow-hidden text-ellipsis">{start}</span>
					<span className="max-w-full shrink-0 overflow-hidden">{end}</span>
				</span>
				<span className="sr-only">{text}</span>
			</span>
		)
	}
	const fits = text.length <= startChars + endChars + 1

	return (
		<span
			title={fits ? undefined : text}
			className={cn("text-mono-sm tabular-nums", className)}
			{...props}
		>
			{fits ? (
				text
			) : (
				<>
					<span aria-hidden="true">
						{`${text.slice(0, startChars)}…${text.slice(-endChars)}`}
					</span>
					<span className="sr-only">{text}</span>
				</>
			)}
		</span>
	)
}
MiddleTruncate.displayName = "MiddleTruncate"
