# LineChart

**Status:** beta

Lines over a sequence — for comparing how measures move. Straight, smooth or step lines, optional dots (colored by series or by category) and value labels. Lines draw on as the chart scrolls into view.

**Keywords:** chart, line, trend, time series, graph, compare, analytics, dashboard

## Usage

Use LineChart to compare how two or more measures change over the same sequence, or to show one trend precisely (with dots and labels). Unlike AreaChart, its value axis is fitted to the data rather than forced to zero, so small movements stay visible — say so if the axis is shown.

### Best practices

- Do: Turn on dots and labels for six or fewer points, when the exact values are the story.
- Do: Keep the straight default when the reader needs each value. Use curve="smooth" for an average or a general trend.
- Do: Use curve="step" for values that hold until they change — prices, plan tiers, headcount.
- Don't: Plot unordered categories (channels, products) as a line — the line implies a path between them; use BarChart.
- Don't: Use it for data-heavy views — streaming or real-time data, thousands of points, zoom and brushing, trading charts. Those belong on a charting library (Recharts, visx, ECharts); Sable's charts are for dashboards, landing pages and decks.

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| data | Record<string, unknown>[] | — | The rows, in order along the category axis. |
| index | string | — | The datum field naming each row's category (a month, a day, a channel). |
| series | { key: string; label: string; tone?: ChartTone; color?: string; icon?: string }[] | — | The measures to plot: the datum field, its name in the legend/tooltip/table, and its color (a tone by role, or any CSS color). Omitted, series take the chart palette in order: --chart-1 … --chart-8, validated for color-blind separation in light and dark; a theme may override the set. |
| label | string | — | What the chart shows. Its accessible name and the caption of the data table assistive tech reads. |
| className | string | "h-60" | Sizes the chart (plot + legend). Set a height: `h-72`, `aspect-video h-auto`. |
| valueFormatter | (value: number) => string | — | Format values everywhere (axis, labels, tooltip, table) — units like "$12,480". Default: compact on the axis, full elsewhere. |
| indexFormatter | (value: string) => string | — | Shorten category labels on the axis ("January" → "Jan"); the tooltip keeps the full value. |
| locale | string | runtime locale | BCP 47 locale for default number and date formatting. |
| tooltip | boolean \| { indicator?: "dot" \| "line" \| "dashed" \| "none"; hideLabel?: boolean; labelFormatter?: (label, datum) => ReactNode; showTotal?: boolean; cursor?: "line" \| "dashed" \| "none"; order?: "series" \| "reverse" } | true | Show a tooltip on hover and keyboard focus, or configure it: the row marker, hiding the heading, rewriting it, adding a Total row, the cursor, the row order. |
| legend | boolean | true when there is more than one series | Show the legend under the chart. |
| grid | boolean | true (false for horizontal bars) | Hairline gridlines along the value axis. |
| xAxis | boolean | true for columns; false for horizontal bars | The horizontal axis. |
| yAxis | boolean | false for columns; true for horizontal bars | The vertical axis. |
| yAxisSide | "left" \| "right" | "left" | Which edge the value axis sits on, on a vertical chart. |
| yAxisWidth | number | — | The vertical axis's label width, in px. Left unset it follows the longest label, so the plot slides sideways when new data changes the labels; set it where a chart swaps data in place, such as tabs. |
| categoryTicks | number | — | At most this many category labels. They already thin to fit, from the latest back; this asks for fewer. |
| domain | "auto" \| [number, number] | — | The value axis's range. A line chart already fits its data; a [min, max] pair fixes the range, and values past it stop at the plot's edge. |
| referenceLines | ChartReferenceLine[] | — | Mark positions on the plot, each { category } or { value }, with an optional label and tone: a Today line, a target. |
| axisFormatter | (value: number) => string | — | Format values on the axis alone, when it needs less than valueFormatter prints: $50K beside $41,746.08. |
| lineWidth | number | 2 | The line's weight, in px. |
| motion | "full" \| "subtle" \| "off" | "full" | How much motion this component uses: `full` (default) inherits the app's policy, `subtle` keeps feedback and drops the flourish, `off` stills it. It can only turn motion down — it never overrides a reader's reduce-motion setting. The arrival (lines drawing on) and the data-change morph are the flourish; the gliding cursor, dots and tooltip are the feedback `subtle` keeps. |
| animate | boolean | true | Play the arrival once the chart scrolls into view. Reduced motion shows the finished chart. `animate={false}` is `motion="subtle"`. |
| activeIndex | number \| null | — | The highlighted row (controlled); `null` for none. |
| defaultActiveIndex | number \| null | — | The row highlighted at first — a tooltip already open before anyone hovers. |
| onActiveIndexChange | (index: number \| null) => void | — | Called as the pointer or keyboard moves between rows. |
| curve | "smooth" \| "linear" \| "step" | "linear" | How the line runs between points. `linear` goes straight from value to value, so each one reads exactly. `smooth` suits an average or a general trend, where the shape matters more than each reading; it never overshoots a value the data does not contain. `step` holds each value until it changes. |
| dots | boolean | false | Mark every data point with a dot. |
| colorBy | "series" \| "index" | "series" | Color the dots by series, or each by its category. |
| labels | boolean | false | Print each point's value above it, or beside or below it where the line would run through the number. |

## Tokens used

`tone-1`, `tone-2`, `tone-3`, `tone-info`, `tone-warning`, `primary`, `muted-foreground`, `border`, `popover`, `popover-foreground`, `foreground`, `background`, `tone-warning-mark`, `tone-info-mark`, `tone-1-mark`, `tone-2-mark`, `tone-3-mark`

## Motion

- **arrival** · Line · _custom (outside the recipe layer)_ — Once on screen each line draws on from the first point (stroke-dashoffset), series staggered, then the dots and labels fade in. On the motion tokens; reduced motion shows the finished chart. The arrival is expressive: it plays at the full motion level only, so `motion="subtle"` (or a subtle app policy) shows the finished chart while hover feedback stays.
- **response** · Cursor + tooltip · _no motion_ — Hover and focus move the cursor and tooltip instantly — a lagging cursor reads as a slow chart.
- **transition** · Line + dots · _custom (outside the recipe layer)_ — Geometry eases from the old shape to the new one through a CSS `d` transition on the motion tokens (no recipe animates path geometry); browsers without `d` transitions update in place. Expressive, like the arrival: under `subtle` new data swaps in place.
- **activity** · LineChart · _no motion_ — A chart has no indeterminate state; show a Skeleton while the data loads.

## Accessibility

- The drawing is aria-hidden; the same numbers are in a visually hidden data table (captioned by `label`) that the chart is aria-describedby, so assistive tech reads values, not shapes.
- With a tooltip, the chart is one tab stop (role=group, aria-roledescription="chart"): arrow keys, Home and End step through the data, Escape clears, and each step is announced in a polite live region.
- Color is never the only key: series are named in the legend, tooltip and table.

## Related

- Components: AreaChart, BarChart, Sparkline, Card

## Examples

### Compare two series

```tsx
import { LineChart } from "@sableui/react"

<LineChart
	label="Desktop and mobile visitors"
	data={visitors}
	index="month"
	series={[
		{ key: "desktop", label: "Desktop", tone: "primary" },
		{ key: "mobile", label: "Mobile", tone: "info" },
	]}
	indexFormatter={(m) => m.slice(0, 3)}
/>
```

### Dots and labels

```tsx
import { LineChart } from "@sableui/react"

<LineChart
	label="Desktop visitors"
	data={visitors}
	index="month"
	series={[{ key: "desktop", label: "Desktop" }]}
	dots
	labels
	grid={false}
/>
```
