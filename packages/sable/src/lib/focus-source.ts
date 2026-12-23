/**
 * Focus source — did focus arrive from the keyboard or from a pointer?
 *
 * `:focus-visible` answers that for buttons, and deliberately does not for text
 * fields: a browser matches it on a field however the field was focused. So a
 * click into a search box drew the same full ring as Tab did. This writes the
 * answer on the root as `data-focus-from`, and the `field-focus` utility in
 * styles.css reads it.
 *
 * The attribute is written when focus ARRIVES, never on the press itself. A
 * field reached by Tab keeps its ring while its owner types, or clicks the
 * clear button, until focus actually moves.
 *
 * No attribute means the full ring: before hydration, without JavaScript, and
 * when focus moves before anyone has pressed anything.
 */

type FocusSource = "keyboard" | "pointer"

const EDITABLE =
	"input:not([type=checkbox], [type=radio], [type=range], [type=button], [type=submit], [type=reset]), textarea, select, [contenteditable]:not([contenteditable=false])"

const tracked = new WeakSet<Document>()

/** Start tracking on a document. Safe to call again: each document is wired once. */
export function trackFocusSource(doc: Document = document): void {
	if (tracked.has(doc)) return
	tracked.add(doc)
	let source: FocusSource | null = null

	doc.addEventListener(
		"pointerdown",
		() => {
			source = "pointer"
		},
		{ capture: true, passive: true },
	)
	doc.addEventListener(
		"keydown",
		(event) => {
			// A shortcut (⌘K) can come from someone using the mouse.
			if (event.metaKey || event.ctrlKey || event.altKey) return
			// Typing is not navigating: inside a field only Tab moves focus.
			const typing = event.target instanceof Element && event.target.closest(EDITABLE)
			if (event.key === "Tab" || !typing) source = "keyboard"
		},
		{ capture: true, passive: true },
	)
	doc.addEventListener(
		"focusin",
		() => {
			if (source) doc.documentElement.dataset.focusFrom = source
		},
		{ capture: true, passive: true },
	)
}
