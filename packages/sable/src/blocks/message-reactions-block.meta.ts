import type { BlockMeta } from "../lib/meta"

export const messageReactionsBlockMeta: BlockMeta = {
	name: "MessageReactionsBlock",
	family: "Social & messaging",
	kind: "card",
	width: { min: "18rem", max: "24rem" },
	summary:
		"A short thread you can react to: right-click or long-press a bubble for a menu with a row of quick reactions above Reply and Copy, or press a pill to add yours to it. A new reaction blooms in and sprays copies of its emoji.",
	intent:
		"Reach for this when a conversation excerpt should be reactable — a team thread, a comment card, a support transcript. A read-only excerpt is ChatThreadBlock; a working chat with a composer and history is the ChatPanel page shell.",
	notes: [
		"The menu is the gesture messaging apps already use, so the card prints no instructions. If your readers may not know it, end each row with a BubbleReactionAdd: a smiley pill that opens the picker.",
		"The quick row in the menu is MenuReactions, whose choices are checkbox menu items, so it follows the menu's own arrow keys.",
		"Only the reader's own reaction celebrates. Counts from other people roll quietly, and the reactions a page loads with never play.",
	],
	a11y: [
		"Each bubble is focusable, and its menu opens on right click, long press, Shift+F10 or the Menu key, and its description says so; its reactions are checkbox items reporting whether the reader has used each one.",
		"Each reaction pill is a toggle named by its meaning and count (\"Party, 3\") with `aria-pressed`; the emoji and the burst are hidden from assistive tech.",
		"Under reduced motion the reaction appears and the count changes at once; nothing else is lost.",
	],
}
