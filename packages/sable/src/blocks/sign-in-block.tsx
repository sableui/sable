"use client"

import { Button } from "../components/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/card"
import { Field } from "../components/form"
import { Input } from "../components/input"
import { Separator } from "../components/separator"
import { Icon } from "../icon"
import { cn } from "../lib/cn"

// ---block-code---
export interface SignInBlockProps {
	className?: string
	/** false drops the card's surface and border — for a Sheet, Dialog or muted section that already frames it. */
	framed?: boolean
	/** Called with the method the person chose. Wire your auth here. */
	onSignIn?: (method: "password" | "passkey") => void
}

export function SignInBlock({ className, framed = true, onSignIn }: SignInBlockProps) {
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-xs", className)}>
			<CardHeader>
				<CardTitle render={<h2 />}>Sign in</CardTitle>
			</CardHeader>
			<CardContent>
				<form
					className="flex flex-col gap-4"
					onSubmit={(event) => {
						event.preventDefault()
						onSignIn?.("password")
					}}
				>
					<Field label="Email" name="email">
						<Input type="email" autoComplete="email" />
					</Field>
					<Field label="Password" name="password">
						<Input type="password" autoComplete="current-password" />
					</Field>
					<Button type="submit" className="w-full">
						Sign in
					</Button>
					<Separator label="or" />
					<Button variant="outline" className="w-full" iconStart={<Icon name="key" />} onClick={() => onSignIn?.("passkey")}>
						Use a passkey
					</Button>
				</form>
			</CardContent>
		</Card>
	)
}
