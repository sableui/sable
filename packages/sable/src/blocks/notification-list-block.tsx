import { Avatar } from "../components/avatar"
import { Card, CardList } from "../components/card"
import { Entity } from "../components/entity"
import { StatusDot } from "../components/status-dot"
import { cn } from "../lib/cn"

// ---block-code---
const notifications = [
	{ id: "n1", initials: "MO", name: "Mara Okafor", what: "invited you to Q3 planning", when: "2m", unread: true },
	{ id: "n2", initials: "SR", name: "Sam Rivera", what: "left a comment on Dusk", when: "1h", unread: false },
]

export interface NotificationListBlockProps {
	className?: string
	/** false drops the card's surface and border — for a Popover or Sheet that already frames it. */
	framed?: boolean
}

export function NotificationListBlock({ className, framed = true }: NotificationListBlockProps) {
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-xs overflow-hidden", className)}>
			<CardList>
				{notifications.map((n) => (
					<Entity
						// By id, not name: one person sends more than one notification.
						key={n.id}
						leading={<Avatar variant="art" size="sm" fallback={n.initials} alt={n.name} />}
						// A plain string, so a name Entity truncates keeps its full
						// value on hover. The unread state is said beside its dot.
						title={n.name}
						subtitle={n.what}
						action={
							<span className="flex items-center gap-1.5 text-caption text-muted-foreground">
								{n.unread ? (
									<>
										<StatusDot tone="info" />
										<span className="sr-only">Unread</span>
									</>
								) : null}
								{n.when}
							</span>
						}
					/>
				))}
			</CardList>
		</Card>
	)
}
