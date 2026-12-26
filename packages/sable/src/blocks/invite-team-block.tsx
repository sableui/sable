"use client"

import { Avatar, AvatarGroup } from "../components/avatar"
import { Button } from "../components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/card"
import { Field } from "../components/form"
import { Input } from "../components/input"
import { cn } from "../lib/cn"

// ---block-code---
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
