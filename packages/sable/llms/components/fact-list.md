# FactList

**Status:** stable

Read-only facts about one record, as a description list: a muted term and its value on one baseline, beside each other or stacked. A value can be text, an identifier in mono, a link or any node, and can carry a copy button right after it.

**Keywords:** facts, fact list, description list, definition list, details, key value, label value, metadata, properties list, record details, dl, copyable value, dns record, review summary, big numbers, key figures, headline stats, specs

## Usage

Use FactList for what is true about the record on screen: a deployment's branch, commit and duration, a contact's owner and phone number, the review step before a payment. It is for reading. A value people change where it stands is a control in a PropertyRow or a Field.

### Best practices

- Do: Set identifiers with `mono` and make the ones people paste elsewhere `copyable`: a commit hash, an address, a DNS value. A branch name or a duration rarely needs it, and a button on every row is noise.
- Do: Keep the list as narrow as a side rail (280 to 400px) or give it its own max width. Terms and values far apart are hard to read across.
- Do: Leave values at `align="start"` in a rail, so the eye runs down one edge. Use `align="end"` with `divided` when the values are amounts in a review or a receipt.
- Do: Keep a fact that could have a value and does not: an empty FactItem says "Not set". Put the action there instead when the reader can set it (a "Set owner" button). Leave out a fact that does not apply to this record.
- Do: Use `appearance="figures"` for two to five numbers that are the picture: a result, a spec, a landing page's three. Each value is set in `text-num-display` with its term beneath, never wraps, and keeps its unit ("318 km/h"). Set `termWidth` to the widest value when two rows of figures should share columns. A metric to monitor, with a change or a trend, is a Metric.
- Don't: Do not use it for controls. PropertyRow is the dense label and control line of an inspector, and Field is the form's. → use **PropertyRow**, **Field**
- Don't: Do not use it for the same facts about many records. Those are compared down a column, so they belong in a table. → use **DataTable**
- Don't: Do not box each fact in a card or give it an icon. The list is the quiet part of a record page; the term already says what the value is.

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| FactList | yes | The dl. Holds the term column every item shares. |
| FactItem | yes | One term and its value, with an optional copy button. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| FactItem | { term: ReactNode; children?: ReactNode; mono?: boolean; copyable?: boolean \| string; copyLabel?: string; copiedLabel?: string; truncate?: "middle"; emptyLabel?: string } + <div> props | One fact. children is the value. copyable copies a text value; pass the text itself when the value is a node or is shown shortened. The button is named after both ("Copy commit bcc73e6"), or by copyLabel. truncate="middle" keeps a long text value on one line, shortened to the room it has; without it a value wraps. An empty value (null, false or "") shows emptyLabel, "Not set" by default; 0 is a value. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| orientation | "horizontal" \| "vertical" | "horizontal" | horizontal puts the term beside its value, for a rail or a sheet. vertical puts it above, for long values or a narrow column; add grid-cols-2 in className to set stacked facts side by side. |
| align | "start" \| "end" | "start" | Which side of the value column values sit on. Horizontal only. |
| divided | boolean | false | A hairline between facts, for a review or a receipt. |
| appearance | "default" \| "figures" | "default" | figures sets each value large in the display face with its muted term beneath, in columns that wrap as a whole while a figure never does. orientation, align and divided do not apply. |
| termWidth | string | — | A fixed term column ("7rem"), so the values of separate lists line up. By default the column fits its longest term, up to 45% of the list, and a longer term wraps. With appearance="figures" it is the least width of a column, 8rem by default. |
| ...dl props | ComponentPropsWithRef<"dl"> | — | Remaining <dl> attributes pass through. Name the list with aria-label or aria-labelledby when no heading sits above it. |

## Variants

- **orientation**: horizontal, vertical
- **align**: start, end
- **appearance**: default, figures

## Tokens used

`foreground`, `muted-foreground`, `border`

## Motion

- **arrival** · Root · _no motion_ — Facts arrive with the record they describe. An entrance of their own would delay the values someone opened it to read.
- **response** · Copy button · `motion-interactive` — The only thing to press in a list of text. Its hover fill separates the control from the value beside it.
- **transition** · Copy glyph · `motion-icon-swap` — The copy mark becoming a check is the visible proof that the value was taken, on the row it was taken from.
- **activity** · Root · _no motion_ — Nothing here works in the background. While a record loads, show a Skeleton in place of the list.

## Accessibility

- Renders a dl with a dt and dd per fact, so a screen reader pairs each value with its term.
- The copy button's name includes the term and the text it copies, so a list of several never reads as "Copy, Copy, Copy". A successful copy is announced as "Copied" through a polite status region.
- A value shortened in the middle keeps its full text for assistive technology and in a title.
- An empty value is written out ("Not set"), not left blank or marked by a dash alone.

## Related

- Components: PropertyRow, MiddleTruncate, DataTable, Entity, LogViewer
- Patterns: ListDetailPage, FlowPage

## Examples

### Side rail

```tsx
import { FactItem, FactList } from "@sableui/react"

<FactList>
	<FactItem term="Address" mono copyable>trip-planner-bcc73e6.slipway.example</FactItem>
	<FactItem term="Branch" mono>main</FactItem>
	<FactItem term="Commit" mono copyable>bcc73e6</FactItem>
	<FactItem term="Took">48s</FactItem>
	<FactItem term="Owner" />
</FactList>
```

### Review before sending

```tsx
import { FactItem, FactList } from "@sableui/react"

<FactList align="end" divided>
	<FactItem term="From">Operating account</FactItem>
	<FactItem term="To">Halden Print Works</FactItem>
	<FactItem term="Fee"><span className="text-num-sm">$0.00</span></FactItem>
	<FactItem term="Amount"><span className="text-num-sm">$4,218.50</span></FactItem>
</FactList>
```

### Figures

```tsx
import { FactItem, FactList } from "@sableui/react"

<FactList appearance="figures" aria-label="Route">
	<FactItem term="Distance">12.4 km</FactItem>
	<FactItem term="Climb">1,180 m</FactItem>
	<FactItem term="Usual time">5 h 20</FactItem>
</FactList>
```

### Stacked, with a link and a shortened hash

```tsx
import { FactItem, FactList } from "@sableui/react"

<FactList orientation="vertical">
	<FactItem term="Website" copyable="https://halden.example"><a href="https://halden.example" className="underline underline-offset-2">halden.example</a></FactItem>
	<FactItem term="Image digest" mono copyable truncate="middle">sha256:9f2c4e7a1b3d5f60c8e2a4b6d8f0e1c3a5b7d9f2</FactItem>
</FactList>
```
