# Board

**Status:** stable

Columns of cards a person moves between them, by drag, by keyboard or from a menu. The app owns the data and the card's content; the board owns the moving.

**Keywords:** board, kanban, pipeline, deal pipeline, sales pipeline, issue board, task board, columns, stages, drag and drop, draggable cards, reorder, sortable

## Usage

Use Board when records move through stages and moving them is the work: deals, issues, candidates, orders. It handles drag, press-and-hold on touch, keyboard moves, the insertion line, auto-scroll, announcements and focus. What a card shows is entirely yours.

### Best practices

- Do: Update your data in the same tick onMove is called, then save. index counts the destination without the moved card, so remove it first and insert it at index. If the save fails, put the card back and say so in a Toast.
- Do: Give every card a menu with BoardMoveItems, on its own or among the card's other actions. It is the only path for someone who cannot drag, and the quick one for a column that is off screen.
- Do: Give the board a height (h-full, or min-h-0 flex-1 in a Workspace) so each column scrolls on its own and the headers stay in view.
- Do: Decide what a card has to answer at a glance and show only that: a deal's company, amount and next step. When a column refuses a card, say why in rejectedLabel.
- Don't: Use it to compare or sort records by several fields. A board shows one field well, the stage; amounts and dates compare down a column of a table. → use **DataTable**
- Don't: Make the whole card a link or a button. It holds a menu and takes the keyboard itself; put a link on the title to open the record.
- Don't: Use it for steps one person completes in order, or for events that already happened. → use **Stepper**, **Timeline**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Board | yes | The row of columns. Scrolls sideways when they do not fit. |
| BoardColumn | yes | A stage: heading, count, total and action, then its cards. |
| BoardCard | yes | One record. Focusable and draggable, around your content. |
| BoardMoveItems | no | Menu rows that move the card without a drag. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| BoardColumn | { id: string; title: ReactNode; label?: string; count?: ReactNode; total?: ReactNode; action?: ReactNode; accepts?: (card: { id: string; from: string }) => boolean; rejectedLabel?: string; emptyLabel?: ReactNode; children?: ReactNode } + <div> props | A column. title is its heading (pass label too when it is not a string); count follows it; total and action end the header. accepts refuses cards from other columns, and rejectedLabel says why ("This card can't move here" by default). emptyLabel is the text in an empty column ("No cards"). |
| BoardCard | { id: string; label: string; variant?: "card" \| "plain"; children?: ReactNode } + <div> props | A card. label is its plain-text name. variant="plain" drops the border, fill and padding for a card you draw yourself. Text fields and menu triggers inside never start a drag; mark any other control with data-no-drag. |
| BoardMoveItems | { groupLabel?: string; moveUpLabel?: string; moveDownLabel?: string } | Rows for a Menu inside a BoardCard: every other column, then Move up and Move down. For a control of your own, useBoardCard() returns moveTo(column, index?), moveBy(step), getDestinations() and getPosition(). |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | — | Names the board for assistive tech: "Deal pipeline". Required. |
| onMove | (move: { id: string; from: string; to: string; index: number }) => void | — | A card was dropped somewhere new. index is its position in `to` with the card itself taken out. Update your data in the same tick; the board holds no copy. |
| variant | "plain" \| "filled" | "plain" | filled gives each column a well; plain leaves the cards on the page. |
| children | ReactNode | — | BoardColumn elements, in order. |
| instructionsLabel | string | "Press Space or Enter to pick up this card, the arrow keys to move it, Enter to drop it and Escape to cancel." | How to move a card from the keyboard, read after each card's name. |
| liftedLabel | (at: { card: string; column: string; position: number; count: number }) => string | "Picked up {card}. {column}, position {position} of {count}." | Announced when a card is picked up from the keyboard. |
| overLabel | (at: { card: string; column: string; position: number; count: number }) => string | "{column}, position {position} of {count}." | Announced as a picked-up card passes over a position. |
| movedLabel | (at: { card: string; column: string; position: number; count: number }) => string | "Moved {card} to {column}, position {position} of {count}." | Announced once a move shows on the board. |
| cancelledLabel | (card: string) => string | "Move cancelled. {card} is back where it was." | Announced when a move is cancelled. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. className sizes the board. |

## Variants

- **variant**: plain, filled

## Tokens used

`card`, `card-foreground`, `foreground`, `muted`, `muted-foreground`, `border`, `border-strong`, `popover`, `popover-foreground`, `primary`, `primary-mark`, `ring`

## Motion

- **arrival** · Board · _no motion_ — A board is opened to be worked in. Staggering its cards in would delay the first grab.
- **response** · Card and column · `motion-interactive` — The edge firms under the pointer to say the card can be taken, and the column under a held card tints to say it will be received.
- **transition** · Moved card and its neighbours · _custom (outside the recipe layer)_ — The card glides from the pointer (or from its old place, for a keyboard or menu move) to where it landed, and the cards it displaced slide apart. Without it a move across the board is a card vanishing in one column and appearing in another. Distances are measured per move, so it runs in WAAPI on --motion-duration-base and --motion-ease-standard, and not at all under reduced motion or with motion off.
- **activity** · Board · _no motion_ — A move shows at once and is saved behind it. A failed save is a Toast and the card put back.

## Accessibility

- Every card is focusable. Arrow keys move between cards; Space or Enter picks one up, the arrows (and Home and End) choose a place, Enter drops it and Escape cancels.
- Each step is announced in a live region, ending in "Moved Hartwell College to Proposal, position 2 of 5". A move the app does not make is not announced as made.
- Focus stays on the moved card after a drop, a keyboard move or a menu move, even though the card is rendered again in its new column.
- Dragging is never the only way: BoardMoveItems satisfies WCAG 2.5.7. A board with no menu on its cards does not.
- Columns are groups named by an h3, holding a list, so a screen reader announces the stage and how many cards it holds. Put the board under an h2.
- On touch a card lifts after a short press and hold, so a swipe that starts on a card still scrolls.

## Related

- Components: DataTable, OverflowMenu, Menu, Timeline, Stepper, Workspace, Scroller
- Patterns: TrackerPage

## Examples

### Deal pipeline

```tsx
import { Board, BoardCard, BoardColumn, BoardMoveItems, OverflowMenu } from "@sableui/react"

function Pipeline({ stages, setStages }) {
	return (
		<Board
			label="Deal pipeline"
			className="h-full"
			onMove={({ id, from, to, index }) =>
				setStages((current) => {
					const deal = current.find((stage) => stage.id === from).deals.find((item) => item.id === id)
					return current.map((stage) => {
						const deals = stage.deals.filter((item) => item.id !== id)
						return { ...stage, deals: stage.id === to ? deals.toSpliced(index, 0, deal) : deals }
					})
				})
			}
		>
			{stages.map((stage) => (
				<BoardColumn key={stage.id} id={stage.id} title={stage.name} count={stage.deals.length} total={stage.total}>
					{stage.deals.map((deal) => (
						<BoardCard key={deal.id} id={deal.id} label={deal.company}>
							<div className="flex items-start justify-between gap-2">
								<a href={deal.href} className="text-title-sm">{deal.company}</a>
								<OverflowMenu size="icon-xs" label={"Actions for " + deal.company}>
									<BoardMoveItems />
								</OverflowMenu>
							</div>
							<p className="text-body-sm text-muted-foreground tabular-nums">{deal.amount}</p>
						</BoardCard>
					))}
				</BoardColumn>
			))}
		</Board>
	)
}
```

### A column that refuses some cards

```tsx
import { Board, BoardCard, BoardColumn } from "@sableui/react"

<Board label="Release" variant="filled" onMove={move}>
	<BoardColumn id="review" title="In review" count={1}>
		<BoardCard id="142" label="Rounding in totals">Rounding in totals</BoardCard>
	</BoardColumn>
	<BoardColumn
		id="shipped"
		title="Shipped"
		count={0}
		accepts={({ from }) => from === "approved"}
		rejectedLabel="Needs an approval first"
	/>
</Board>
```

### A move from a button

```tsx
import { Button, useBoardCard } from "@sableui/react"

function NextStage({ next }) {
	const { moveTo } = useBoardCard()
	return <Button size="sm" variant="secondary" onClick={() => moveTo(next)}>Advance</Button>
}
```
