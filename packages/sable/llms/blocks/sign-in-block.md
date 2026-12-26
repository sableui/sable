# SignInBlock

A sign-in card: labeled email and password fields, a primary Sign in, and a passkey alternative under an "or" separator.

**Intent:** Reach for this wherever someone signs in inside a surface you already have — a Sheet, a Dialog, a gated panel. For a whole sign-in route with brand art beside the form, start from the AuthPage page shell instead.

**Block:** Auth · card · designed for 18rem–20rem wide (fills its container up to the max)

## Notes

- One primary action. The passkey is an outline Button under a labeled Separator, so it reads as an alternative, not a second submit.
- The fields are a real <form>: Enter submits, and the browser's password manager recognizes the autocomplete hints.
- framed={false} keeps the padding and drops the surface, for a Sheet or Dialog that is already the frame.

## Accessibility

- Each input has one visible label, tied to it by Field. A placeholder is not a label: it goes as soon as someone types.
- `onSignIn` receives "password" or "passkey", so focus and error handling stay with the caller's auth flow.

## Source

```tsx
"use client"

import { Button, Card, CardContent, CardHeader, CardTitle, cn, Field, Icon, Input, Separator } from "@sableui/react"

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
```
