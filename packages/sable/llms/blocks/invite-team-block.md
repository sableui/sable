# InviteTeamBlock

An invite card: who is already on the team as an AvatarGroup, and an email field with Send.

**Intent:** Reach for this for team or project invites in onboarding, an empty workspace, or a settings section. For managing an existing member list with roles, use TeamMembersBlock; for sharing one document with people already in the workspace, ShareBlock.

**Block:** Settings & team · card · designed for 18rem–20rem wide (fills its container up to the max)

## Notes

- The field and Send are a <form>, so Enter sends; `onSend` receives the typed address.
- The AvatarGroup ring matches the card surface when framed and inherits the host surface when not.

## Accessibility

- The AvatarGroup carries an aria-label with the count, so the stack reads as one item, not four initials.
- The email Input has a visible Field label, so what the box is for does not vanish with the placeholder.

## Source

```tsx
"use client"

import { Avatar, AvatarGroup, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, cn, Field, Input } from "@sableui/react"

const collaborators = ["MO", "SR", "JL", "AK"]

export interface InviteTeamBlockProps {
	className?: string
	/** false drops the card's surface and border — for a Sheet, Dialog or muted section that already frames it. */
	framed?: boolean
	/** Called with the address typed, on Send or Enter. */
	onSend?: (email: string) => void
}

export function InviteTeamBlock({ className, framed = true, onSend }: InviteTeamBlockProps) {
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-xs", className)}>
			<CardHeader>
				<CardTitle render={<h2 />}>Invite your team</CardTitle>
				<CardDescription>Collaborators can edit every project.</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				{/* `fit`: a long team folds into a count instead of running out of the card. */}
				<AvatarGroup
					aria-label={collaborators.length === 1 ? "1 collaborator" : `${collaborators.length.toLocaleString("en-US")} collaborators`}
					size="sm"
					surface={framed ? "card" : undefined}
					fit
				>
					{collaborators.map((initials, index) => (
						// Two people can share initials, so the position is part of the key.
						<Avatar variant="art" key={`${index}-${initials}`} fallback={initials} alt={initials} />
					))}
				</AvatarGroup>
				<form
					className="flex items-end gap-2"
					onSubmit={(event) => {
						event.preventDefault()
						onSend?.(String(new FormData(event.currentTarget).get("email") ?? ""))
					}}
				>
					<Field label="Email address" name="email" className="min-w-0 flex-1">
						<Input type="email" autoComplete="off" placeholder="name@company.com" />
					</Field>
					<Button type="submit">Send</Button>
				</form>
			</CardContent>
		</Card>
	)
}
```
