# KpiSparklineBlock

A KPI row with trends: three stat cards, each the value in `text-num-xl`, a Sparkline of its last twelve weeks, and the change as a Badge.

**Intent:** Reach for this at the top of a dashboard or a landing page's proof section, where each number needs its recent shape. Without the trend, StatRowBlock is calmer; for one headline trend, TrafficTrendBlock.

**Block:** Dashboard · section

## Notes

- One tone per measure, shared by its sparkline and its change Badge. The tone says whether the change is good, not which way it went: churn falling is a success.
- The sparklines draw on as the row scrolls into view.
- One column on a phone, three from sm.

## Accessibility

- Each Sparkline is an image named by the measure and the period, with its range spoken.
- The change is stated in text (+8.2% vs last quarter) with an arrow icon; color only reinforces it.

## Source

```tsx
import { Badge, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, cn, Grid, Icon, Sparkline } from "@sableui/react"

const kpis = [
	{ label: "Revenue", value: "$18,240", delta: "+8.2%", up: true, trend: [12, 14, 13, 17, 16, 19, 18, 21, 20, 24, 23, 26], tone: "success" },
	{ label: "Active users", value: "3,912", delta: "+3.1%", up: true, trend: [30, 31, 29, 33, 34, 33, 36, 35, 37, 38, 37, 39], tone: "info" },
	{ label: "Churn", value: "4.1%", delta: "−0.6 pts", up: false, trend: [9, 8, 9, 7, 8, 6, 7, 5, 6, 4, 5, 4], tone: "success" },
] as const

export interface KpiSparklineBlockProps {
	className?: string
}

export function KpiSparklineBlock({ className }: KpiSparklineBlockProps) {
	return (
		<Grid cols={{ base: 1, sm: 3 }} gap={3} className={cn("w-full", className)}>
			{kpis.map((kpi, index) => (
				// Two tiles can share a label, so the position is part of the key.
				<Card key={`${index}-${kpi.label}`}>
					<CardHeader>
						<CardDescription>{kpi.label}</CardDescription>
						<CardTitle className="text-num-xl">{kpi.value}</CardTitle>
						<CardAction>
							<Sparkline label={`${kpi.label}, last 12 weeks`} data={[...kpi.trend]} variant="area" tone={kpi.tone} />
						</CardAction>
					</CardHeader>
					<CardContent>
						<Badge tone={kpi.tone} size="sm" icon={<Icon name={kpi.up ? "arrow-up" : "arrow-down"} />}>
							{kpi.delta} vs last quarter
						</Badge>
					</CardContent>
				</Card>
			))}
		</Grid>
	)
}
```
