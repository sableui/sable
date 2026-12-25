# ComparisonTable

**Status:** stable

Two subjects compared measure by measure: the measures down the middle, a value on each side, the difference on the side that wins, and optional bars growing outward on a shared scale. A real table.

**Keywords:** compare, comparison, versus, vs, side by side, head to head, spec comparison, diverging bars, butterfly chart, tale of the tape, difference

## Usage

Use ComparisonTable when someone is choosing between two things, or reading how two things differ: two cars, two plans, two builds, this month and last. The eye goes down the middle and out to whichever side wins.

### Best practices

- Do: Give each row the numbers and say which way is better. The table ranks them and writes the difference in the row's own unit through `format`, so the margin is read and not worked out: +25 km on the longer range, −1.5 kg on the lighter bike.
- Do: Leave `better` out when neither is better: a height, a colour, a price where cheaper is not the point. A winner on every row turns a comparison into a sales pitch.
- Do: Order the rows by what decides the choice, and drop measures on which the two are the same unless their being equal matters.
- Do: Turn on `bars` when the sizes matter as well as the order. Each row has its own scale, so bars compare across a row and never down a column. Set `max` for a rating with a known top.
- Don't: Do not use it for three or more subjects. Columns of values with the measure at the start read better. → use **Table**, **DataTable**
- Don't: Do not use it for one subject's facts. → use **FactList**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| ComparisonTable | yes | The table: a caption, the two subjects as column headings, and a row per measure. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| subjects | readonly [ReactNode, ReactNode] | — | Required. The two things compared: a name, or a picture and a name. |
| rows | readonly ComparisonRow[] | — | Required. { label, values: [a, b], better?: "higher" \| "lower", format?: (value: number) => string, max?: number, key? }. Two numbers can be ranked and drawn; any other value is shown as it is. `better` names the winning direction; without it neither side wins. `format` writes the values and the difference, and a difference it writes as zero is a tie: no winner and no difference shown. `max` is what a full bar stands for, the larger value by default. |
| caption | ReactNode | — | Required. Names the table for a screen reader; `showCaption` shows it as a title too. |
| showCaption | boolean | false | Show the caption above the table. |
| bars | boolean | false | Bars growing outward from the middle, on one scale per row. |
| size | "sm" \| "md" | "md" | Row height and type. |
| measureLabel | string | "Measure" | The middle column's heading, read by a screen reader. |
| betterLabel | string | "better by" | Read by a screen reader before the winner's difference. Translate it. |
| ...table props | ComponentPropsWithRef<"table"> | — | Remaining <table> attributes pass through. |

## Variants

- **size**: sm, md

## Tokens used

`foreground`, `muted-foreground`, `border`, `primary-mark`, `primary-text`

## Motion

- **arrival** · Root · _no motion_ — The values are what someone came to read. Bars that grew in would hold back the comparison.
- **response** · Root · _no motion_ — Nothing here is pressed.
- **transition** · Bar · _no motion_ — When a subject is swapped the new numbers are simply true. A bar sliding from the old value would show amounts that never existed.
- **activity** · Root · _no motion_ — Nothing works in the background. While the subjects load, show a Skeleton.

## Accessibility

- A table with a caption, a column heading per subject and a row heading per measure. The measure sits between the two values, so each value names its headings with `headers`: a screen reader says the subject and the measure on both sides.
- The winner is marked by the written difference, not by colour: it is read as "410 km, better by 45 km".
- The bars are hidden from assistive technology; they repeat the numbers.

## Related

- Components: Table, DataTable, FactList, BarChart

## Examples

### Two bikes

```tsx
import { ComparisonTable } from "@sableui/react"

<ComparisonTable
	caption="Fjell compared with Havn"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Range", values: [120, 95], better: "higher", format: (n) => `${n} km` },
		{ label: "Weight", values: [18.4, 16.9], better: "lower", format: (n) => `${n} kg` },
		{ label: "Frame", values: ["Steel", "Aluminium"] },
	]}
/>
```

### With bars, out of ten

```tsx
import { ComparisonTable } from "@sableui/react"

<ComparisonTable
	bars
	caption="Ratings for Fjell and Havn"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Climbing", values: [8.5, 6], better: "higher", max: 10 },
		{ label: "Handling", values: [7, 9], better: "higher", max: 10 },
	]}
/>
```
