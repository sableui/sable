# Queue

**Status:** stable

What is playing and what comes next, in an order the person can change by drag, by keyboard or from each item's menu. Items can be removed and the rest cleared.

**Keywords:** queue, play queue, up next, next up, playing next, now playing, player, playlist, track, podcast, audio, music, reorder, sortable list

## Usage

Use Queue for the list a player works through: tracks, episodes, videos. It draws what is playing and what is next, and owns moving, removing, focus and announcements. The app owns the list. Put it in AppShell's `aside` with AppShellAside, so it docks beside the page when there is room and is a Sheet when there is not.

### Best practices

- Do: Update your list in the same tick `onMove` is called. index counts the list without the moved item: take it out, then insert it at index.
- Do: Give every queued item its own id. The same track can be queued twice, and a track id would move both.
- Do: Offer an undo in a Toast after Clear and after a removal. Both are easy to press by mistake and take one line to put back.
- Don't: Use it to show an album or a saved playlist, whose order is part of what it is. → use **TrackList**
- Don't: Use it for work that moves through stages, or for a list of jobs a machine runs. → use **Board**, **DataTable**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Queue | yes | Now playing, then Next up with its total and Clear. |
| QueueItem | yes | One item that comes later: draggable, with a menu that moves and removes it. |
| TrackRow | no | The current item, passed to `current`. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| QueueItem | { id: string; title: ReactNode; label?: string; subtitle?: ReactNode; artwork?: ReactNode; duration?: number; onPlay?: () => void; onRemove?: () => void; actions?: ReactNode; playLabel?, menuLabel?: (title: string) => string; playNextLabel?, moveUpLabel?, moveDownLabel?, removeLabel?: string } | One item that comes later. Its menu has Play next, Move up and Move down, then `actions` (MenuItem elements), then Remove from queue when onRemove is given. Pass label when title is not a string. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| current | ReactNode | — | What is playing now: a TrackRow with `current`. Left out, the section is not shown. |
| onMove | (move: { id: string; index: number }) => void | — | An item was put somewhere else. index is its place with the item itself taken out. Required. |
| onClear | () => void | — | Shows Clear, which empties what is next and leaves what is playing. |
| summary | ReactNode | — | What is next in total: "8 songs, 31 min". |
| children | ReactNode | — | QueueItem elements, in order. |
| label | string | "Queue" | Names the queue. |
| currentLabel | string | "Now playing" | The first section's heading. |
| nextLabel | string | "Next up" | The second section's heading, used in announcements. |
| clearLabel | string | "Clear" | The clear button's text. |
| emptyLabel | ReactNode | "Nothing is queued" | Shown when nothing is next. |
| instructionsLabel | string | "Press Space or Enter to pick up this item, the arrow keys to move it, Enter to drop it and Escape to cancel. Delete removes it." | How to move an item from the keyboard, read after each item's name. |
| removedLabel | (title: string) => string | "Removed {title} from the queue." | Announced once an item is gone. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. className sizes it. |

## Tokens used

`foreground`, `muted-foreground`, `border`, `primary`, `overlay`, `overlay-foreground`, `ring`

## Motion

- **arrival** · Root · _no motion_ — The panel that holds it stages the arrival.
- **response** · Item · `motion-interactive` — The row fills under the pointer and play appears on its cover, before either is pressed.
- **transition** · Moved item and its neighbours · _custom (outside the recipe layer)_ — Board's own: the item glides from the pointer, or its old place, to its new one and the rest slide apart, so a move of one row in a list of near-identical rows can be followed.
- **activity** · Current item · `motion-equalizer` — TrackRow's bars, on the one row that is playing.

## Accessibility

- Every item is focusable. Space or Enter picks one up, the arrows (and Home and End) choose a place, Enter drops it, Escape cancels, and each step is announced.
- Dragging is never the only way: every item's menu has Play next, Move up and Move down (WCAG 2.5.7).
- Delete or Backspace removes the focused item. The removal is announced and focus goes to the item that took its place.
- Now playing and Next up are h3 headings. Put the queue under an h2; AppShellAside gives it one.
- On touch an item lifts after a short press and hold, a tap plays it, and a swipe still scrolls.

## Related

- Components: TrackList, PlayerBar, Board, AppShell, Sheet, Toast

## Examples

### A play queue

```tsx
import { MediaImage, Queue, QueueItem, TrackRow } from "@sableui/react"

<Queue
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
</Queue>
```

### Docked beside the page

```tsx
import { AppShell, AppShellAside, PlayerBar, Queue, QueueItem } from "@sableui/react"

<AppShell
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
</AppShell>
```
