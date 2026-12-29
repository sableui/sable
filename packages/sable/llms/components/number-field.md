# NumberField

**Status:** stable

Numeric input with decrement/increment steppers over Base UI NumberField — keyboard arrows, scroll, scrub-to-change, min/max clamping, locale formatting, and form integration. Styled like Input; drops straight into a Field.

**Keywords:** number field, numeric input, stepper, amount, amount input, money input, currency input, send money, large input, display input, form

## Usage

Use NumberField for numeric values that benefit from validation, min/max bounds, or step controls.

### Best practices

- Do: Use it for quantities, thresholds, percentages, and other real numeric values.
- Do: Set sensible min, max, and step behavior when the domain has bounds.
- Do: Use variant="display" when one amount is what the screen asks for (send money, set a budget, a top-up), one per view. Put the currency in leading or trailing rather than in format, so it can sit smaller, and name it in the label ("Amount in US dollars"): the symbol alone is not announced with the field.
- Don't: Do not hand-build a large amount field from a native input with text-[56px]. It loses the theme's display type, the keypad with a decimal key, the clamping and the Field wiring that variant="display" has.
- Don't: Do not use NumberField for identifiers such as phone numbers, ZIP codes, or credit card numbers.
- Don't: Do not use it in a property grid with steppers left on. Its two 32px stepper buttons (36px each with their inset) put a ~110px floor on a control that needs ~44px there — pass steppers={false}, or use ScrubField.

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| min | number | — | Lower bound. Clamps typing, arrows, scroll and scrub alike, so the value cannot leave the range by any route. |
| max | number | — | Upper bound, clamped on every input route the same way as `min`. |
| value / defaultValue | number | — | Controlled / uncontrolled numeric value. |
| onValueChange | (value: number \| null, event) => void | — | Fired when the value changes (null when cleared). |
| step / smallStep / largeStep | number | — | Increment amount; smallStep applies with the meta key, largeStep with shift. |
| format | Intl.NumberFormatOptions | — | Locale formatting (currency, percent, units, …). |
| steppers | boolean | true | Show the decrement / increment buttons. Turn off in a dense property grid — the two 32px stepper buttons (36px with their inset) put a ~110px floor on the control; without them the value left-aligns. |
| variant | "default" \| "display" | "default" | display is the one figure a screen asks for: the value in display type over a hairline, no box and no steppers, its width following the digits. A press anywhere on the field starts typing, and with min={0} a phone shows the keypad with a decimal key. |
| leading | ReactNode | — | With variant="display": what sits before the value, a step smaller and muted. A currency symbol, or a small currency picker. |
| trailing | ReactNode | — | With variant="display": what sits after the value, a step smaller and muted. A unit or a currency code. |
| affixAlign | "baseline" \| "raised" | "baseline" | With variant="display": stand leading and trailing on the value's baseline, or raise them so their tops meet the top of the digits, as a price tag does. |
| align | "start" \| "center" | "start" | With variant="display": the value at the start of the field, or centered in it. The field fills its container; className="w-fit" hugs the value. |
| placeholder | string | — | Shown while the field is empty. "0" by default with variant="display". |
| inputMode | "numeric" \| "decimal" \| "text" \| … | — | The phone keyboard. Chosen from min and format; set it only to override that. |
| size | "md" \| "sm" \| "xs" | "md" | The field ladder shared with Input, SelectTrigger, ComboboxInput, SearchInput and DatePicker: md is the form field, sm the toolbar field one rung down (--control-sm) beside sm buttons and an sm Select, xs the inset tool-panel field. The steppers step down with it. With variant="display" it picks the type, smaller on a phone: md 60px (48), sm 48px (40), xs 40px. |
| decrementLabel | string | "Decrease" | Accessible name of the decrement stepper. Translate it with the rest of the form. |
| incrementLabel | string | "Increase" | Accessible name of the increment stepper. |
| disabled / readOnly / required / name / id | — | — | Standard form-control props. Base UI applies id + required to the input, so it labels and validates correctly. |

## Variants

- **variant**: default, display
- **align**: start, center
- **size**: md, sm, xs

## Tokens used

`field-border`, `field`, `foreground`, `muted-foreground`, `accent`, `accent-foreground`, `border-strong`, `destructive`, `primary-mark`, `ring`

## Accessibility

- variant="display" has no box to ring: focus doubles its hairline in --ring, beside the caret, and forced colors draw an outline.
- Decrement / Increment are labeled buttons (`decrementLabel` / `incrementLabel`, default Decrease / Increase); the input is a spinbutton with aria-valuenow/min/max from Base UI.
- Routes aria-describedby / aria-invalid onto the input, so a Field's helper + error are announced for it.

## Related

- Components: Input, Slider

## Examples

### Bounded

```tsx
import { Field, NumberField } from "@sableui/react"

<Field label="Quantity"><NumberField defaultValue={1} min={0} max={99} /></Field>
```

### In a field

```tsx
import { Field, NumberField } from "@sableui/react"

<Field label="Quantity"><NumberField min={1} defaultValue={1} /></Field>
```

### Currency

```tsx
import { NumberField } from "@sableui/react"

<NumberField aria-label="Price" defaultValue={9.99} format={{ style: "currency", currency: "USD" }} />
```

### One large amount

```tsx
import { Field, NumberField } from "@sableui/react"

<Field label="Amount in US dollars" description="$12,480.20 available">
	<NumberField variant="display" leading="$" min={0} format={{ maximumFractionDigits: 2 }} />
</Field>
```

### Large amount, centered with a raised symbol

```tsx
import { NumberField } from "@sableui/react"

<NumberField variant="display" align="center" affixAlign="raised" leading="€" min={0} defaultValue={250} aria-label="Amount in euros" />
```
