# WalletBlock

A balance card: the balance in `text-num-xl`, Send and Receive as an equal pair, and recent activity as Entity rows with an icon for the kind of movement and a signed amount.

**Intent:** Reach for this for an account balance, store credit or credits summary with its latest movements. For a full transaction history with filters, use a DataTable.

**Block:** Commerce · card · designed for 18rem–20rem wide (fills its container up to the max)

## Notes

- The balance is CardTitle at `text-num-xl` — tabular figures, never a heading tier — under its label as CardDescription.
- Send is primary and Receive secondary, side by side at equal width: two directions of one action, with sending the riskier and more frequent.
- Incoming amounts are `text-success`; outgoing stay muted rather than red, because a payout or refund is not an error.

## Accessibility

- Each activity row's icon is hidden from assistive tech; the title beside it says the same thing.
- Amounts keep their sign in text (+$49.00 / −$850.00), so the direction does not depend on color.

## Source

```tsx
"use client"

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, cn, Entity, Icon, IconTile } from "@sableui/react"

const balance = "$2,418.50"

// `icon` says what kind of movement a row is: it repeats, it is for an order, it goes to a bank.
const activity = [
	{ title: "Subscription", detail: "Team plan", when: "2h ago", amount: "+$49.00", icon: "repeat" },
	{ title: "Refund", detail: "Order 1042", when: "Yesterday", amount: "−$24.00", icon: "receipt" },
	{ title: "Payout", detail: "To checking", when: "Mon", amount: "−$850.00", icon: "bank" },
]

export interface WalletBlockProps {
	className?: string
	/** false drops the card's surface and border — for a Sheet or muted section that already frames it. */
	framed?: boolean
	onSend?: () => void
	onReceive?: () => void
}

export function WalletBlock({ className, framed = true, onSend, onReceive }: WalletBlockProps) {
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-xs", className)}>
			<CardHeader>
				<CardDescription>Balance</CardDescription>
				<CardTitle className="text-num-xl">{balance}</CardTitle>
			</CardHeader>
			<CardContent className="flex flex-col gap-3">
				<div className="grid grid-cols-2 gap-2">
					<Button iconStart={<Icon name="arrow-up" />} onClick={onSend}>
						Send
					</Button>
					<Button variant="secondary" iconStart={<Icon name="arrow-down" />} onClick={onReceive}>
						Receive
					</Button>
				</div>
				<div className="flex flex-col">
					{activity.map((item, index) => (
						<Entity
							// Two rows can share a title (two refunds), so the position is the key.
							key={index}
							className="px-0"
							leading={<IconTile icon={item.icon} size="sm" appearance="muted" />}
							title={item.title}
							subtitle={
								<span className="flex flex-wrap gap-x-3">
									<span>{item.detail}</span> <span>{item.when}</span>
								</span>
							}
							action={
								<span className={cn("text-num-sm", item.amount.startsWith("+") ? "text-success" : "text-muted-foreground")}>
									{item.amount}
								</span>
							}
						/>
					))}
				</div>
			</CardContent>
		</Card>
	)
}
```
