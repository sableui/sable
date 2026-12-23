"use client"

import type { VariantProps } from "class-variance-authority"
import type { ComponentPropsWithRef, ReactNode } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { STATUS_TONE_ICON, type StatusTone } from "../../lib/status-tone"
import { noteVariants } from "./note.variants"

type NoteTone = StatusTone

/**
 * Ink for the action, per tone. It follows the icon's tone rather than the
 * body's, so the remedy reads as belonging to the severity — except `neutral`,
 * whose icon is `muted-foreground`: quiet is right for a glyph and wrong for
 * the only interactive thing in the box.
 */
const toneAction: Record<NoteTone, string> = {
	info: "text-tone-info",
	warning: "text-tone-warning",
	success: "text-success",
	destructive: "text-destructive",
	neutral: "text-foreground",
}

/**
 * A Note's quiet remedy, as data rather than as a slot: a label and a handler,
 * so the callout owns placement, weight, ink and motion.
 *
 * It suits a pointer ("Read the docs", "Retry upload"). When the remedy is the
 * page's own next step ("Raise limit to $675"), a small link undersells it, and
 * apps put a real Button under the box instead. That is what `actions` is for.
 */
export interface NoteAction {
	/** The remedy as a verb phrase — "Unload chat model", never "Click here". */
	label: string
	/** Handler for a button-shaped action. Ignored when `href` is set. */
	onClick?: () => void
	/** Render as a link to somewhere instead of an in-place action. */
	href?: string
}

export interface NoteProps
	extends ComponentPropsWithRef<"div">,
		VariantProps<typeof noteVariants> {
	/** Optional bold lead-in rendered above the body (text-title-sm). */
	title?: string
	/**
	 * Override the tone's leading glyph. A string swaps just the icon NAME
	 * (keeping the tone's color); a ReactNode fully replaces the rendered
	 * glyph; `null` removes it; omit to keep the tone's default — so a neutral
	 * Note can show a `lock` callout without inventing a new severity.
	 */
	icon?: string | ReactNode | null
	/**
	 * A quiet remedy the reader can act on: a small underlined link below the
	 * body, aligned to the text column.
	 */
	action?: NoteAction
	/**
	 * One or two `size="sm"` Buttons inside the box, under the body, when the
	 * remedy is the thing to do next: "Raise limit to $675". Use primary and
	 * `outline`; `secondary` is a solid pale fill and reads as a hole in the tint.
	 * With `action` as well, the link follows the buttons on their row.
	 */
	actions?: ReactNode
}

/** A callout / admonition box. The tone carries severity; the leading icon matches. */
export function Note({
	tone = "info",
	title,
	icon,
	action,
	actions,
	className,
	children,
	...props
}: NoteProps) {
	const resolved = tone ?? "info"
	const { name, className: iconClassName } = STATUS_TONE_ICON[resolved]
	const glyph =
		icon === undefined ? (
			<Icon name={name} className={cn("text-base", iconClassName)} />
		) : icon === null ? null : typeof icon === "string" ? (
			<Icon name={icon} className={cn("text-base", iconClassName)} />
		) : (
			icon
		)
	// The glyph sits in a box exactly one line tall in the type of the line it
	// leads (the title's when there is one, else the body's), so it centres on
	// that first line at any type scale or density — not on a fixed nudge.
	const leadingIcon = glyph ? (
		<span
			data-slot="note-icon"
			className={cn("flex h-[1lh] shrink-0 items-center", title ? "text-title-sm" : "text-body-sm")}
		>
			{glyph}
		</span>
	) : null
	return (
		<div
			role="note"
			className={cn(noteVariants({ tone: resolved }), className)}
			{...props}
		>
			{leadingIcon}
			<div className="min-w-0 flex-1">
				{title ? <p className="text-title-sm">{title}</p> : null}
				<div className={cn(title && "mt-1")}>{children}</div>
				{actions != null ? (
					<div data-slot="note-actions" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
						<div className="flex flex-wrap items-center gap-2">{actions}</div>
						{action ? <NoteActionControl action={action} tone={resolved} inline /> : null}
					</div>
				) : action ? (
					<NoteActionControl action={action} tone={resolved} />
				) : null}
			</div>
		</div>
	)
}
Note.displayName = "Note"

/**
 * The remedy control. Typographic rather than a button: it sits in the callout's
 * voice, aligned to the text column so it reads as the sentence's next move, and
 * `mt-2` keeps it tethered to the copy instead of floating in the box's padding.
 *
 * Two decisions worth stating, because both were wrong on the first pass:
 *
 * - **The chevron only appears for `href`.** A right chevron means *navigate* or
 *   *disclose*; an `onClick` remedy ("Unload chat model") does neither, so the
 *   glyph promised a destination that did not exist. It is true for a link and
 *   false for an action, and it used to render for both.
 * - **The underline is at rest, not on hover.** It says *interactive*, which is
 *   true of both shapes, without claiming *navigates*, which is true of one. It
 *   also has to be there: with the glyph gone, a `neutral` Note's action carries
 *   `text-foreground` — the same ink as the body — so tone alone distinguished
 *   nothing, and the control leaned entirely on color in a system whose own rule
 *   is that color is never the sole signal. Hover thickens it rather than
 *   introducing it, so the rest state is doing real work.
 */
function NoteActionControl({
	action,
	tone,
	inline = false,
}: {
	action: NoteAction
	tone: NoteTone
	/** On the buttons' row, which already spaces it. */
	inline?: boolean
}) {
	const className = cn(
		"inline-flex items-center gap-0.5 rounded-sm text-label-sm",
		!inline && "mt-2",
		toneAction[tone],
		"underline underline-offset-4 decoration-1 hover:decoration-2",
		"motion-interactive motion-press",
		"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
	)
	if (action.href) {
		return (
			<a href={action.href} className={className}>
				{action.label}
				<Icon name="chevron-right" className="text-sm" />
			</a>
		)
	}
	return (
		<button type="button" onClick={action.onClick} className={className}>
			{action.label}
		</button>
	)
}
