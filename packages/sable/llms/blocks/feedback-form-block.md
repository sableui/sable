# FeedbackFormBlock

A feedback card: a one-to-five rating as a full-width ToggleGroup, an optional notes field, and Skip / Send feedback.

**Intent:** Reach for this for a post-session or post-purchase survey in a Sheet, Dialog or end-of-flow screen. For a feedback control anchored to a button in the app chrome, use the Feedback component (a popover).

**Block:** Social & messaging · card · designed for 18rem–20rem wide (fills its container up to the max)

## Notes

- The rating is preselected, so one tap on Send is a complete answer; the notes are optional and say so.
- Skip is a ghost Button before the primary, so dismissing is always available and never competes with sending.
- Skip and Send are two callbacks, `onSkip()` and `onSend({ score, notes })`, never one callback with a flag saying which happened.

## Accessibility

- The ToggleGroup carries aria-label="Rating"; each Toggle's number is its name.
- The notes field has a visible Field label; its placeholder is only an example of what to write.

## Source

```tsx
"use client"

import { useState } from "react"
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, cn, Field, Textarea, Toggle, ToggleGroup } from "@sableui/react"

const scale = ["1", "2", "3", "4", "5"]

export interface FeedbackFormBlockProps {
	className?: string
	/** false drops the card's surface and border — for a Sheet or Dialog that already frames it. */
	framed?: boolean
	/** Called when the person skips the question. */
	onSkip?: () => void
	/** Called with the answers when the person sends them. */
	onSend?: (feedback: { score: number; notes: string }) => void
}

export function FeedbackFormBlock({ className, framed = true, onSkip, onSend }: FeedbackFormBlockProps) {
	const [score, setScore] = useState("4")
	const [notes, setNotes] = useState("")
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-xs", className)}>
			<CardHeader>
				<CardTitle render={<h2 />}>How was the session?</CardTitle>
				<CardDescription>1 is poor, 5 is excellent.</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<ToggleGroup value={[score]} onValueChange={(v: unknown[]) => v[0] && setScore(String(v[0]))} aria-label="Rating" className="w-full">
					{scale.map((n) => (
						<Toggle key={n} value={n} className="flex-1">
							{n}
						</Toggle>
					))}
				</ToggleGroup>
				<Field label="Notes (optional)">
					<Textarea placeholder="What worked, what didn’t…" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
				</Field>
			</CardContent>
			<CardFooter actions className="justify-end">
				<Button variant="ghost" size="sm" onClick={onSkip}>
					Skip
				</Button>
				<Button size="sm" onClick={() => onSend?.({ score: Number(score), notes })}>
					Send feedback
				</Button>
			</CardFooter>
		</Card>
	)
}
```
