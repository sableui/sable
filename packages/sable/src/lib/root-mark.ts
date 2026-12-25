"use client"

import { useCallback, useRef } from "react"

/**
 * Tell the page that something is open, as an attribute on <html>.
 *
 * The stylesheet used to ask instead: `html:has([data-sable-scrim])`. A rule
 * whose subject is the root makes the browser re-resolve the root, and with it
 * every token the page inherits, whenever any element anywhere is added or
 * removed. Measured on a docs page of 840 elements: about 14ms of style work per
 * change, against 0.3ms without. (`:root:has(…) .toast` is cheap: its subject is
 * the toast.) An attribute costs one restyle, when the thing opens.
 *
 * Several can hold one mark (a dialog over a sheet); the last to go removes it.
 * An owner that stays mounted while closed (`keepMounted`) is `hidden` then, and
 * holds nothing until it opens.
 */
const holders = new WeakMap<Document, Map<string, Set<Element>>>()

function hold(name: string, owner: Element) {
	const doc = owner.ownerDocument
	const marks = holders.get(doc) ?? new Map<string, Set<Element>>()
	holders.set(doc, marks)
	const owners = marks.get(name) ?? new Set<Element>()
	marks.set(name, owners)
	const set = (open: boolean) => {
		if (open) owners.add(owner)
		else owners.delete(owner)
		doc.documentElement.toggleAttribute(name, owners.size > 0)
	}
	const sync = () => set(!owner.hasAttribute("hidden"))
	sync()
	const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(sync)
	observer?.observe(owner, { attributes: true, attributeFilter: ["hidden"] })
	return () => {
		observer?.disconnect()
		set(false)
	}
}

/** A ref that keeps `name` on <html> for as long as its element is mounted and not `hidden`. `undefined` marks nothing. */
export function useRootMark(name: string | undefined) {
	const release = useRef<(() => void) | undefined>(undefined)
	return useCallback(
		(element: Element | null) => {
			release.current?.()
			release.current = element && name ? hold(name, element) : undefined
		},
		[name],
	)
}
