"use client"

import { type ComponentPropsWithRef, type CSSProperties, createContext, type ReactNode, useContext } from "react"
import { cn } from "../../lib/cn"
import { CopiedStatus, CopyGlyph } from "../../lib/copy-feedback"
import { useCopy } from "../../lib/use-copy"
import { Button } from "../button/button"
import { MiddleTruncate } from "../middle-truncate/middle-truncate"
import { factListVariants } from "./fact-list.variants"

interface FactListLayout {
	orientation: "horizontal" | "vertical"
	align: "start" | "end"
	divided: boolean
	figures: boolean
}

const FactListContext = createContext<FactListLayout>({ orientation: "horizontal", align: "start", divided: false, figures: false })

export interface FactListProps extends ComponentPropsWithRef<"dl"> {
	/**
	 * `horizontal` puts the term beside its value, for a side rail or a sheet.
	 * `vertical` puts the term above it, for long values or a narrow column.
	 * @default "horizontal"
	 */
	orientation?: "horizontal" | "vertical"
	/**
	 * Which side of the value column values sit on. `start` lines them up after
	 * the terms; `end` sends them to the far edge, for amounts to compare.
	 * Horizontal only.
	 * @default "start"
	 */
	align?: "start" | "end"
	/** Rule a hairline between facts, for a review or a receipt. @default false */
	divided?: boolean
	/**
	 * `figures` sets each value large, in the display face, with its term beneath:
	 * a few numbers that are the picture (a result, a spec, a landing page's
	 * three). Figures never wrap; the columns do. `orientation`, `align` and
	 * `divided` do not apply.
	 * @default "default"
	 */
	appearance?: "default" | "figures"
	/**
	 * A fixed term column ("7rem"), so the values of separate lists line up. By
	 * default the column fits its longest term, up to 45% of the list. With
	 * `appearance="figures"`, the least width of a column (8rem by default).
	 */
	termWidth?: string
}

/**
 * FactList: read-only facts about one record, as a description list. A muted
 * term and its value in primary ink, on one text baseline.
 *
 *   <FactList>
 *     <FactItem term="Branch">main</FactItem>
 *     <FactItem term="Commit" mono copyable>bcc73e6</FactItem>
 *     <FactItem term="Owner" />
 *   </FactList>
 */
export function FactList({
	orientation = "horizontal",
	align = "start",
	divided = false,
	appearance = "default",
	termWidth,
	className,
	style,
	...props
}: FactListProps) {
	const figures = appearance === "figures"
	return (
		<FactListContext.Provider value={{ orientation, align, divided, figures }}>
			<dl
				className={cn(factListVariants({ orientation, divided, appearance }), className)}
				style={termWidth ? ({ "--fact-term": termWidth, ...style } as CSSProperties) : style}
				{...props}
			/>
		</FactListContext.Provider>
	)
}
FactList.displayName = "FactList"

export interface FactItemProps extends Omit<ComponentPropsWithRef<"div">, "title"> {
	/** What the fact is: "Commit", "Owner". */
	term: ReactNode
	/** The value: text, a link, an avatar and a name. Empty renders `emptyLabel`. 0 is a value. */
	children?: ReactNode
	/** Set the value in the mono face, for an identifier: a hash, an address, an ID. @default false */
	mono?: boolean
	/**
	 * Put a copy button right after the value. `true` copies a text value; pass
	 * the text itself when the value is a link or another node, or when what is
	 * shown is shorter than what should be copied.
	 */
	copyable?: boolean | string
	/** The copy button's accessible name. @default "Copy", the term and the copied text: "Copy commit bcc73e6" */
	copyLabel?: string
	/** What a screen reader hears once the value is copied. @default "Copied" */
	copiedLabel?: string
	/**
	 * `"middle"` keeps a long text value on one line, shortened in the middle to
	 * the room it has. By default it wraps. Text values only.
	 */
	truncate?: "middle"
	/** What an empty value reads as. @default "Not set" */
	emptyLabel?: string
}

/** A value made only of text and numbers, as one string; null when it holds an element. */
function textOf(node: ReactNode): string | null {
	if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return String(node)
	if (node == null || typeof node === "boolean") return ""
	if (!Array.isArray(node)) return null
	const parts = node.map(textOf)
	return parts.includes(null) ? null : parts.join("")
}

/** "Commit" → "commit", but "DNS name" and "ID" stay as written. */
const inSentence = (term: string) => (/^\p{Lu}\p{Ll}/u.test(term) ? term.charAt(0).toLowerCase() + term.slice(1) : term)

/** One fact in a FactList: a term and its value. */
export function FactItem({
	term,
	children,
	mono = false,
	copyable = false,
	copyLabel,
	copiedLabel = "Copied",
	truncate,
	emptyLabel = "Not set",
	className,
	...props
}: FactItemProps) {
	const { orientation, align, divided, figures } = useContext(FactListContext)
	const horizontal = orientation === "horizontal" && !figures
	const end = horizontal && align === "end"
	const text = textOf(children)
	const empty = text != null && text.trim() === ""
	const source = empty ? "" : typeof copyable === "string" ? copyable : copyable ? (text ?? "") : ""
	const shortened = truncate === "middle" && !empty && text != null
	const type = mono ? "text-mono-caption" : undefined
	const copy = source ? (
		<CopyFact
			text={source}
			label={copyLabel ?? ["Copy", typeof term === "string" ? inSentence(term) : "", source].filter(Boolean).join(" ")}
			copiedLabel={copiedLabel}
			end={end}
			hanging={!shortened}
		/>
	) : null

	return (
		<div
			className={cn(
				figures
					? // Term first in the DOM, as a dl reads; the figure first to the eye.
						"flex min-w-[min(var(--fact-term,8rem),100%)] max-w-full flex-col-reverse justify-end gap-1"
					: horizontal
						? "col-span-2 grid grid-cols-subgrid items-baseline"
						: "flex min-w-0 flex-col gap-1",
				divided && !figures && "border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0",
				className,
			)}
			{...props}
		>
			<dt className="min-w-0 break-words text-muted-foreground">{term}</dt>
			<dd
				className={cn(
					figures ? "text-num-display" : "min-w-0 break-words",
					end && "text-end",
					shortened && "flex items-center",
					shortened && end && "justify-end",
					// The copy button's room, kept on every line: see CopyFact.
					copy && !shortened && (end ? "pe-[calc(var(--control-xs)/2+--spacing(2.5))]" : "pe-[calc(var(--control-xs)+--spacing(0.5))]"),
				)}
			>
				{empty ? (
					<span className="text-muted-foreground">{emptyLabel}</span>
				) : shortened ? (
					<MiddleTruncate fit text={text} className={type ?? "text-body-sm"} />
				) : (
					<span className={type}>{children}</span>
				)}
				{copy}
			</dd>
		</div>
	)
}
FactItem.displayName = "FactItem"

/*
 * The button in a box one line tall, pinned to the value's own line: it centres
 * on the text at every density, and a 28px button does not make a 20px row
 * taller. In flow after the last word, so it stays beside a short value in a
 * wide column and follows a long one onto its last line.
 *
 * `hanging` takes no width in that line: it stands in padding the value keeps
 * free at its end. So a value that fills its last line never drops the button
 * onto a line of its own, and end-aligned lines all stop at one edge. With `end`
 * the glyph, not the button's box, sits on the list's edge.
 */
function CopyFact({ text, label, copiedLabel, end, hanging }: { text: string; label: string; copiedLabel: string; end: boolean; hanging: boolean }) {
	const { copy, copied } = useCopy(text)
	return (
		<span
			className={cn(
				// The start margin is the focus ring's width, so it never covers the last character.
				"ms-0.5 inline-flex h-[1lh] shrink-0 items-center align-top",
				hanging && (end ? "-me-[calc(var(--control-xs)/2+--spacing(2.5))]" : "-me-[calc(var(--control-xs)+--spacing(0.5))]"),
			)}
		>
			<Button variant="ghost" size="icon-xs" bleed={end ? "end" : undefined} aria-label={label} onClick={copy} className="text-muted-foreground">
				<CopyGlyph copied={copied} />
			</Button>
			<CopiedStatus copied={copied} label={copiedLabel} />
		</span>
	)
}
