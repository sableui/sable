/**
 * How far up from the foot of the window a bottom toast stack must start, so it
 * clears actions pinned there (ActionBar). A BottomNav is a fixed height and the
 * toast reads it in CSS; a pinned bar is measured, so it is published on <html>
 * as `--sable-toast-clear` while it is pinned. The tallest claim wins, so a bar
 * in a dialog and the one on the page behind it can both be mounted.
 */
const claims = new Map<Element, number>()

/** Claim `px` for `owner`. `null`, or nothing to clear, releases the claim. */
export function setToastClearance(owner: Element, px: number | null) {
	if (px !== null && px > 0) claims.set(owner, px)
	else if (!claims.delete(owner)) return
	const root = document.documentElement
	if (claims.size) root.style.setProperty("--sable-toast-clear", `${Math.max(...claims.values())}px`)
	else root.style.removeProperty("--sable-toast-clear")
}

/**
 * What a bar pinned `reach` px up from the foot of `scroller` needs from a
 * toast. Only a scroller that ends near the foot of the window counts: a bar in
 * a small dialog, or in a panel scrolled out of view, is not where toasts land.
 */
export function toastClearanceIn(scroller: Element, reach: number): number | null {
	const root = document.documentElement
	if (scroller === root) return reach
	const gap = root.clientHeight - scroller.getBoundingClientRect().bottom
	return gap >= -1 && gap <= root.clientHeight / 4 ? Math.ceil(gap + reach) : null
}
