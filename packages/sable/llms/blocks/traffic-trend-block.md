# TrafficTrendBlock

A trend card: a LineChart comparing two series by day, a time-range ToggleGroup in the header, and a one-line takeaway in the footer.

**Intent:** Reach for this as the headline chart of a dashboard or an analytics section on a landing page. For a single number with a small trend beside it, KpiSparklineBlock is lighter.

**Block:** Dashboard · card · designed for 20rem–48rem wide (fills its container up to the max)

## Notes

- Switching the range eases the chart from one shape to the next instead of redrawing it.
- The footer states the takeaway in words, worked out from the days showing, so it changes with the range and always agrees with the lines.
- Two lines from one zero, not a stack: the higher line is the larger series. Straight segments keep each day exact, with a dot per day from thirty days down.
- The tooltip heading spells out the weekday; the axis keeps short dates so they fit.

## Accessibility

- The chart's accessible name includes the range showing, and its data table updates with it.
- The range control is a labeled ToggleGroup; the chart is one tab stop with arrow-key navigation.

## Source

```tsx
"use client"

import { useState } from "react"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, cn, LineChart, Toggle, ToggleGroup } from "@sableui/react"

/** 90 days of visitors — replace with your own rows ({ date, desktop, mobile }). */
const days = Array.from({ length: 90 }, (_, i) => {
	const wave = Math.sin(i / 6) * 60 + Math.sin(i / 2.3) * 25
	return {
		date: new Date(2026, 6, 1 + i).toISOString().slice(0, 10),
		desktop: Math.round(240 + wave + (i % 7) * 9),
		mobile: Math.round(160 + wave * 0.7 + ((i * 3) % 11) * 6),
	}
})

const series = [
	{ key: "desktop", label: "Desktop" },
	{ key: "mobile", label: "Mobile" },
] as const

const ranges = [
	{ id: "90d", label: "3 months", days: 90 },
	{ id: "30d", label: "30 days", days: 30 },
	{ id: "7d", label: "7 days", days: 7 },
]

// One formatter, built once: toLocaleDateString builds a new one per call,
// and a chart formats every tick on every render.
const SHORT_DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
const shortDate = (iso: string) => SHORT_DATE.format(new Date(`${iso}T00:00:00`))
const LONG_DATE = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" })

export interface TrafficTrendBlockProps {
	className?: string
	/** false drops the card's surface and border — for a muted section that already frames it. */
	framed?: boolean
}

export function TrafficTrendBlock({ className, framed = true }: TrafficTrendBlockProps) {
	const [range, setRange] = useState("90d")
	const shown = days.slice(-(ranges.find((r) => r.id === range)?.days ?? 90))
	// Worked out from the days on the chart, so the caption cannot contradict it.
	const totals = series.map((s) => ({ label: s.label, visitors: shown.reduce((sum, d) => sum + d[s.key], 0) }))
	const all = totals.reduce((sum, t) => sum + t.visitors, 0)
	const top = totals.reduce((best, t) => (t.visitors > best.visitors ? t : best))
	return (
		<Card variant={framed ? "default" : "flat"} className={cn("@container/trend w-full max-w-3xl", className)}>
			<CardHeader className="@max-sm/trend:has-data-[slot=card-action]:grid-cols-1">
				<CardTitle render={<h2 />}>Visitors</CardTitle>
				<CardDescription>Desktop and mobile, by day.</CardDescription>
				{/* Beside the title on a wide card; under it on a narrow one, where three
				    ranges would squeeze the title and description into a sliver. */}
				<CardAction className="@max-sm/trend:col-start-1 @max-sm/trend:row-span-1 @max-sm/trend:row-start-auto @max-sm/trend:mt-2 @max-sm/trend:justify-self-start">
					<ToggleGroup value={[range]} onValueChange={(v: unknown[]) => v[0] && setRange(String(v[0]))} aria-label="Time range">
						{ranges.map((r) => (
							<Toggle key={r.id} value={r.id}>
								{r.label}
							</Toggle>
						))}
					</ToggleGroup>
				</CardAction>
			</CardHeader>
			<CardContent>
				<LineChart
					label={`Visitors per day, last ${ranges.find((r) => r.id === range)?.label}`}
					data={shown}
					index="date"
					series={[...series]}
					indexFormatter={shortDate}
					tooltip={{ labelFormatter: (d) => LONG_DATE.format(new Date(`${d}T00:00:00`)) }}
					// Straight segments, so a day reads where it is. Ninety days of dots
					// would touch; from thirty down each day gets its own.
					curve="linear"
					dots={shown.length <= 30}
					className="h-64"
				/>
			</CardContent>
			{all > 0 ? (
				<CardFooter className="text-body-sm text-muted-foreground">
					{top.label} brought {Math.round((top.visitors / all) * 100)}% of visitors.
				</CardFooter>
			) : null}
		</Card>
	)
}
```
