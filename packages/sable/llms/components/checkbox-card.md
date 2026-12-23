# CheckboxCard

**Status:** stable

A multi-select selection card — a card-sized Base UI Checkbox with a checkbox box, title, and optional description. The checkbox twin of RadioCard (same tone table). CheckboxGroup lays a column out and can own the selection: give each card a `value` and the group holds the checked values as an array, with an optional parent "select all" Checkbox.

**Keywords:** checkbox card, select card, multi select, option card

## Usage

Use CheckboxCard when an option needs more visual weight, supporting text, or iconography than a plain checkbox row.

### Best practices

- Do: Use it for a small number of options where details help users compare choices.
- Do: Keep the checked state visible across the full card, not only inside the indicator.
- Do: Let CheckboxGroup own the selection when the cards answer one question: give each card a `value` and read one array from `onValueChange` instead of wiring a toggle per card.
- Do: Use a plain Checkbox with `parent` for "select all", and list every child value in the group's `allValues`. The group works out its checked and mixed states.
- Don't: Do not use CheckboxCard for long lists; use Checkbox rows or a Combobox with `multiple` instead.
- Don't: Do not put a link or a button inside the card. The whole card is the checkbox's label, so a nested interactive element is either unreachable or steals the click that should toggle it.

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| CheckboxCard | yes | One card-shaped checkbox option. |
| CheckboxGroup | no | A grouped set of related checkbox cards. Optionally owns the selected values and a parent "select all" checkbox. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| CheckboxGroup | { className?: string; children: ReactNode; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void; allValues?: string[]; disabled?: boolean } | Column wrapper (role=group) over Base UI's CheckboxGroup. With no group props it is layout only and each card stays independent. Pass value/defaultValue/onValueChange (string[]) and give each child a `value` to let the group own the selection — works for CheckboxCard and plain Checkbox children alike. Add allValues plus a `<Checkbox parent />` for a select-all box that turns mixed when only some are checked. `disabled` disables every child. onValueChange gets (value, eventDetails). Override the grid via className for multi-column layouts. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onCheckedChange | (checked: boolean, eventDetails) => void | — | Fires with the next checked state (Base UI passes eventDetails second). Pair with `checked` for a controlled card; omit both to let it manage its own state. |
| title | ReactNode | — | The card's primary label (text-title-sm). |
| description | ReactNode | — | Optional supporting copy beneath the title (text-body-sm, muted). |
| icon | ReactNode | — | Optional glyph (a solid <Icon>) in the tone colour. Its presence switches to the two-dimensional card RadioCard uses — icon top-left, checkbox top-right, copy below — so the two cards match in one form. |
| tone | "neutral" \| "3" \| "2" \| "1" \| "info" \| "warning" | "neutral" | Semantic colour the checked state carries across the border, checkbox box, and icon. |
| value | string | — | Names the card inside a group-owned CheckboxGroup: the card is checked when the group's value array includes it. Also the value submitted with a form. Inside a CheckboxGroup, `name` stands in for `value` when `value` is omitted. |
| checked / onCheckedChange / defaultChecked / disabled | Base UI Checkbox.Root props | — | Standard checkbox state. Without a group-owned value, each card is independent — drive checked/onCheckedChange per item for multi-select. |
| motion | "full" \| "subtle" \| "off" | "full" | How much motion this component uses: `full` (default) inherits the app's policy, `subtle` keeps feedback and drops the flourish, `off` stills it. It can only turn motion down — it never overrides a reader's reduce-motion setting. Under `subtle` the tick fades in instead of drawing itself. |

## Variants

- **tone**: neutral, 3, 2, 1, info, warning

## Tokens used

`input`, `card`, `ring`, `primary`, `primary-mark`, `primary-foreground`, `accent`, `foreground`, `muted-foreground`, `tone-3`, `tone-3-foreground`, `tone-2`, `tone-2-foreground`, `tone-1`, `tone-1-foreground`, `tone-info`, `tone-info-foreground`, `tone-warning`, `tone-warning-foreground`

## Motion

- **arrival** · Root · _no motion_ — It arrives with the form it belongs to. Animating each box in turns a settings list into a title sequence.
- **response** · Box · `motion-interactive` — The box fills with the primary colour as it is checked; easing the fill keeps the mark and the box changing as one event rather than two frames apart.
- **transition** · Mark · `motion-tick` — The check draws itself in from its leading stroke, so checking reads as the box being ticked rather than a glyph appearing. The dash wipes the same way. Unchecking only fades, so clearing a list is quick; under `subtle` checking fades too.
- **activity** · Root · _no motion_ — A checkbox commits instantly. A slow write belongs to the surrounding form's pending state, not the control.

## Accessibility

- Base UI provides the checkbox role, aria-checked, hidden native input, keyboard toggle, and data-[checked]/data-disabled state.
- The whole card is the hit target; focus draws a 2px outline outside the card (not a ring, so the checked tone ring survives focus); Space toggles the focused card.
- Selection never relies on colour alone — the filled checkbox box + check mark and the card border all shift.
- A parent select-all Checkbox gets aria-checked=mixed and aria-controls pointing at its children from Base UI; give it a visible label.

## Related

- Components: Checkbox, RadioCard

## Examples

### Group-owned selection

```tsx
import { CheckboxCard, CheckboxGroup } from "@sableui/react"

<CheckboxGroup value={selected} onValueChange={setSelected}>{REASONS.map((r) => (<CheckboxCard key={r} value={r} title={r} />))}</CheckboxGroup>
```

### Select all

```tsx
import { Checkbox, CheckboxCard, CheckboxGroup, Field } from "@sableui/react"

<CheckboxGroup allValues={REASONS} value={selected} onValueChange={setSelected}><Field label="All reasons" orientation="horizontal"><Checkbox parent /></Field>{REASONS.map((r) => (<CheckboxCard key={r} value={r} title={r} />))}</CheckboxGroup>
```

### A single independent card

```tsx
import { CheckboxCard } from "@sableui/react"

<CheckboxCard title="Email me a receipt" description="Sent when the payment settles" checked={receipt} onCheckedChange={setReceipt} />
```

### Toned with description

```tsx
import { CheckboxCard } from "@sableui/react"

<CheckboxCard tone="1" title="Reports" description="Weekly usage reports by email" defaultChecked />
```
