# Entity

**Status:** stable

A list-row record: leading visual + title/subtitle column + trailing action, with truncating text. Presentational by default (no hover); `interactive` rows gain the hover highlight, focus ring, and keyboard activation, and `selected` marks the current one. Compact/comfortable density.

**Keywords:** entity, identity, object, avatar row

## Usage

Use Entity to show a compact identity block for a person, organization, file, project, or other object.

### Best practices

- Do: Use a clear title and one or two useful metadata lines.
- Do: Pair with Avatar or Badge (dot for a status) when identity needs state or type.
- Do: For a list, stack Entity rows directly in a column; each row owns its padding. For a list in a card, put the rows in CardList, which insets them to the card's own padding and divides them, so the rows line up with the card's header instead of being tuned by hand with px-* classes.
- Don't: Do not use Entity for long descriptions, editable fields, or full card content.
- Don't: Do not wrap an Entity in your own <a> or router Link to make it navigate. The trailing action would nest inside the link, which is invalid and unreachable by keyboard. Pass interactive with render={<Link to="…" />} instead: the row's target becomes the link and the action stays outside it.

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| leading | ReactNode | — | Leading visual — typically an Avatar or an Icon. |
| title | ReactNode | — | Primary line (text-title-sm, truncated). Required. |
| titleWrap | boolean | false | Let the title run to a second line before it truncates, when the whole name is what tells two rows apart (a commit message, an issue title). |
| titleTruncate | "end" \| "middle" | "end" | Where a title too long for the row is shortened. middle keeps its end, for names that differ there (a movement, an episode, a dated file). It needs a string title; titleWrap wins over it. |
| subtitle | ReactNode | — | Secondary line (text-body-sm muted, truncated). |
| subtitleWrap | boolean | false | Let the subtitle wrap instead of truncating, when it is a description rather than a label. |
| action | ReactNode | — | Trailing slot — typically a ghost icon Button or a StatusDot. |
| interactive | boolean | false | Make the whole row a target: the leading visual and text become a native <button> (or the element render gives, such as a router link) whose hit area stretches over the row (focus ring, Enter/Space). The action stays outside it. Pair with onSelect, or with render for a row that navigates. |
| onSelect | () => void | — | Activation handler for an interactive row (fired on click and Enter/Space). Optional when render makes the row a link. |
| render | useRender.RenderProp | — | Interactive rows only: render the row's target as another element, typically the router's link (render={<Link to="/people/42" />}) so a list–detail row navigates. Defaults to a <button>. The trailing action stays outside the link. |
| selected | boolean | false | Interactive rows only: the current row of a selectable list (the record open in a list–detail view). Sets aria-current on the row's target ("page" when render makes it a link, "true" for a button) and paints the selected fill, a step off the surface the row sits on, which holds on hover. |
| density | "compact" \| "comfortable" | "compact" | Row padding: compact (12px × 10px, the default) or comfortable (16px × 12px), on the spacing scale. The insets read --entity-px / --entity-py first, which CardList sets from the card's own padding so rows in a card line up with its header. |

## Variants

- **density**: compact, comfortable

## Tokens used

`accent`, `accent-foreground`, `foreground`, `muted-foreground`, `ring`

## Motion

- **arrival** · Root · _no motion_ — Rows arrive with the list they belong to. Entering one at a time is a stagger, and a stagger on a list someone opened to scan is a delay.
- **response** · Root · `motion-interactive` — Only the interactive row reacts: its hover fill, a step off the surface it sits on, eases in. A static row never fakes clickability, and an interactive one answers the pointer without flicker as it moves down a list.
- **transition** · Root · `motion-interactive` — `selected` eases the fill onto the current row of a list–detail view, so opening another record reads as the selection moving rather than two rows flashing.
- **activity** · Root · _no motion_ — A record row has nothing of its own to wait for. A row whose action is pending puts a loading Button in `action`.

## Accessibility

- Default rows are presentational layout; semantics come from the content you place in title/subtitle/action.
- interactive rows render a real <button> around the leading visual and text, with its ::after stretched over the whole row — native focus, a focus-visible ring, and Enter/Space. The action slot sits outside that button and above the overlay, so a Button there stays valid HTML and keeps its own clicks.
- Give any interactive action an accessible label (e.g. aria-label on a ghost icon Button).
- A selected row announces aria-current on its target ("true" on a button, "page" on a link, detected from an <a> or a render element with href or to), so the current record is spoken, not only shown by its fill.

## Related

- Components: Avatar, Badge, MiddleTruncate

## Examples

### Person row

```tsx
import { Avatar, Button, Entity, Icon } from "@sableui/react"

<Entity leading={<Avatar fallback="AM" />} title="Alex Morgan" subtitle="@alex" action={<Button variant="ghost" size="icon" aria-label="More"><Icon name="ellipsis" /></Button>} />
```

### Row that navigates

```tsx
import { Avatar, Button, Entity, Icon } from "@sableui/react"

<Entity interactive selected={active} render={<a href="/people/alex" />} leading={<Avatar fallback="AM" />} title="Alex Morgan" subtitle="@alex" action={<Button variant="ghost" size="icon" aria-label="More"><Icon name="ellipsis" /></Button>} />
```

### Titles that differ at the end

```tsx
import { Entity } from "@sableui/react"

<div className="w-72"><Entity titleTruncate="middle" title="Symphony No. 5 in C minor, Op. 67: IV. Allegro" subtitle="Halden Philharmonic" /></div>
```

### Interactive (selectable) row

```tsx
import { Avatar, Entity } from "@sableui/react"

<Entity interactive onSelect={() => selectUser(user)} leading={<Avatar fallback="AM" />} title="Alex Morgan" subtitle="@alex" />
```
