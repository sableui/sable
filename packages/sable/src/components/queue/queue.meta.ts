import type { ComponentMeta } from "../../lib/meta"

export const queueMeta: ComponentMeta = {
	name: "Queue",
	summary:
		"What is playing and what comes next, in an order the person can change by drag, by keyboard or from each item's menu. Items can be removed and the rest cleared.",
	status: "stable",
	keywords: [
		"queue",
		"play queue",
		"up next",
		"next up",
		"playing next",
		"now playing",
		"player",
		"playlist",
		"track",
		"podcast",
		"audio",
		"music",
		"reorder",
		"sortable list",
	],
	usage: {
		description:
			"Use Queue for the list a player works through: tracks, episodes, videos. It draws what is playing and what is next, and owns moving, removing, focus and announcements. The app owns the list. Put it in AppShell's `aside` with AppShellAside, so it docks beside the page when there is room and is a Sheet when there is not.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Update your list in the same tick `onMove` is called. index counts the list without the moved item: take it out, then insert it at index.",
			},
			{
				guidance: "do",
				description: "Give every queued item its own id. The same track can be queued twice, and a track id would move both.",
			},
			{
				guidance: "do",
				description: "Offer an undo in a Toast after Clear and after a removal. Both are easy to press by mistake and take one line to put back.",
			},
			{
				guidance: "dont",
				description: "Use it to show an album or a saved playlist, whose order is part of what it is.",
				instead: ["TrackList"],
			},
			{
				guidance: "dont",
				description: "Use it for work that moves through stages, or for a list of jobs a machine runs.",
				instead: ["Board", "DataTable"],
			},
		],
		anatomy: [
			{ name: "Queue", required: true, description: "Now playing, then Next up with its total and Clear." },
			{ name: "QueueItem", required: true, description: "One item that comes later: draggable, with a menu that moves and removes it." },
			{ name: "TrackRow", required: false, description: "The current item, passed to `current`." },
		],
	},
	related: { components: ["TrackList", "PlayerBar", "Board", "AppShell", "Sheet", "Toast"] },
	props: [
		{ name: "current", type: "ReactNode", description: "What is playing now: a TrackRow with `current`. Left out, the section is not shown." },
		{
			name: "onMove",
			type: "(move: { id: string; index: number }) => void",
			description: "An item was put somewhere else. index is its place with the item itself taken out. Required.",
		},
		{ name: "onClear", type: "() => void", description: "Shows Clear, which empties what is next and leaves what is playing." },
		{ name: "summary", type: "ReactNode", description: 'What is next in total: "8 songs, 31 min".' },
		{ name: "children", type: "ReactNode", description: "QueueItem elements, in order." },
		{ name: "label", type: "string", default: '"Queue"', description: "Names the queue." },
		{ name: "currentLabel", type: "string", default: '"Now playing"', description: "The first section's heading." },
		{ name: "nextLabel", type: "string", default: '"Next up"', description: "The second section's heading, used in announcements." },
		{ name: "clearLabel", type: "string", default: '"Clear"', description: "The clear button's text." },
		{ name: "emptyLabel", type: "ReactNode", default: '"Nothing is queued"', description: "Shown when nothing is next." },
		{
			name: "instructionsLabel",
			type: "string",
			default:
				'"Press Space or Enter to pick up this item, the arrow keys to move it, Enter to drop it and Escape to cancel. Delete removes it."',
			description: "How to move an item from the keyboard, read after each item's name.",
		},
		{ name: "removedLabel", type: "(title: string) => string", default: '"Removed {title} from the queue."', description: "Announced once an item is gone." },
		{ name: "...div props", type: 'ComponentPropsWithRef<"div">', description: "Remaining <div> attributes pass to the root. className sizes it." },
	],
	subcomponents: [
		{
			name: "QueueItem",
			type: "{ id: string; title: ReactNode; label?: string; subtitle?: ReactNode; artwork?: ReactNode; duration?: number; onPlay?: () => void; onRemove?: () => void; actions?: ReactNode; playLabel?, menuLabel?: (title: string) => string; playNextLabel?, moveUpLabel?, moveDownLabel?, removeLabel?: string }",
			description:
				"One item that comes later. Its menu has Play next, Move up and Move down, then `actions` (MenuItem elements), then Remove from queue when onRemove is given. Pass label when title is not a string.",
		},
	],
	tokensUsed: ["foreground", "muted-foreground", "border", "primary", "overlay", "overlay-foreground", "ring"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "The panel that holds it stages the arrival." },
		{ slot: "response", recipe: "motion-interactive", part: "Item", why: "The row fills under the pointer and play appears on its cover, before either is pressed." },
		{
			slot: "transition",
			recipe: "custom",
			part: "Moved item and its neighbours",
			why: "Board's own: the item glides from the pointer, or its old place, to its new one and the rest slide apart, so a move of one row in a list of near-identical rows can be followed.",
		},
		{ slot: "activity", recipe: "motion-equalizer", part: "Current item", why: "TrackRow's bars, on the one row that is playing." },
	],
	a11y: [
		"Every item is focusable. Space or Enter picks one up, the arrows (and Home and End) choose a place, Enter drops it, Escape cancels, and each step is announced.",
		"Dragging is never the only way: every item's menu has Play next, Move up and Move down (WCAG 2.5.7).",
		"Delete or Backspace removes the focused item. The removal is announced and focus goes to the item that took its place.",
		"Now playing and Next up are h3 headings. Put the queue under an h2; AppShellAside gives it one.",
		"On touch an item lifts after a short press and hold, a tap plays it, and a swipe still scrolls.",
	],
	examples: [
		{
			label: "A play queue",
			code: `<Queue
	current={
		<TrackRow
			id={now.id}
			artwork={<MediaImage src={now.cover} seed={now.album} />}
			title={now.title}
			subtitle={now.artist}
			duration={now.duration}
			current
			playing={playing}
			onPlay={toggle}
		/>
	}
	summary="8 songs, 31 min"
	onMove={({ id, index }) =>
		setNext((list) => {
			const item = list.find((entry) => entry.id === id)
			return list.filter((entry) => entry.id !== id).toSpliced(index, 0, item)
		})
	}
	onClear={() => setNext([])}
>
	{next.map((entry) => (
		<QueueItem
			key={entry.id}
			id={entry.id}
			artwork={<MediaImage src={entry.cover} seed={entry.album} />}
			title={entry.title}
			subtitle={entry.artist}
			duration={entry.duration}
			onPlay={() => skipTo(entry.id)}
			onRemove={() => setNext((list) => list.filter((item) => item.id !== entry.id))}
		/>
	))}
</Queue>`,
		},
		{
			label: "Docked beside the page",
			code: `<AppShell
	aside={
		<AppShellAside open={queueOpen} onOpenChange={setQueueOpen} title="Queue">
			<Queue className="min-h-0 flex-1" onMove={move} onClear={clear}>
				<QueueItem id="q1" title="Salt line" subtitle="Juno Avery" duration={201} onRemove={remove} />
			</Queue>
		</AppShellAside>
	}
	dock={<PlayerBar title="Low tide, high noon" subtitle="Juno Avery" />}
>
	{children}
</AppShell>`,
		},
	],
}
