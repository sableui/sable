import { Icon } from "../icon"

/*
 * What every built-in copy control shows and says once the text is copied.
 * Shared by CodeBlock, FactList and LogViewer so the confirmation is the same
 * mark and the same announcement in each.
 */

/**
 * The copy affordance's glyph. Both marks stay mounted and cross-fade through
 * motion-icon-swap: the plain `copied ? "check" : "copy"` swap changed the
 * icon between two frames, so the confirmation was easy to miss. The wrapper is
 * aria-hidden: the button's own label names it, and the outcome is announced by
 * the owner's live region (see CopiedStatus).
 */
export function CopyGlyph({ copied }: { copied: boolean }) {
	return (
		<span aria-hidden="true" className="motion-icon-swap">
			<span data-active={!copied} className="inline-flex">
				<Icon name="copy" />
			</span>
			<span data-active={copied} className="inline-flex">
				<Icon name="check" />
			</span>
		</span>
	)
}

/**
 * "Copied", for assistive tech. A glyph change is silent to a screen reader, so
 * the copy otherwise happened without a word. A polite live region that is
 * always mounted (an announcement only lands in a region that already exists)
 * rather than a changing aria-label: a focused button's name changing is read
 * by some screen readers and not others, and the label is also the button's
 * description of what it does, which "Copied" is not.
 */
export function CopiedStatus({ copied, label }: { copied: boolean; label: string }) {
	return (
		<span role="status" className="sr-only">
			{copied ? label : ""}
		</span>
	)
}
