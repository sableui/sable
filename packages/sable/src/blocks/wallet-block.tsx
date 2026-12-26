"use client"

import { Button } from "../components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/card"
import { Entity } from "../components/entity"
import { IconTile } from "../components/icon-tile"
import { Icon } from "../icon"
import { cn } from "../lib/cn"

// ---block-code---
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
