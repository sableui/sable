# Knob

**Status:** beta

A rotary control for a value set by feel: volume, gain, pan, a threshold. Drag up and down or round the rim, wheel while focused, full slider keys, double-click to reset, and a `render` that swaps in a dial the app draws.

**Keywords:** knob, dial, rotary, volume, gain, pan, balance, threshold, audio, mixer, synth, headless, custom slider

## Usage

Use Knob where several continuous values sit close together and are set by ear or eye, not by number: a mixer channel, an effect's settings, a threshold beside its preview. A Slider shows its range better and is easier to discover, so prefer one when there is room for it.

### Best practices

- Do: Pass `defaultValue` even when the value is controlled. It is what double-click and Delete go back to, which people expect of a knob.
- Do: Write the unit with `formatValue`, which is shown and spoken. When the shown form is an abbreviation ("L20"), give `valueText` the words ("20 percent left").
- Do: With `render`, spread `props` on one element that is at least 24px across, show at rest that it can be turned, and leave its focus outline visible. Keep a conventional control for the same value within reach when the drawing does not look like one.
- Don't: Use it for a value people know as a number, such as a price, a quantity or a pixel size. → use **NumberField**, **SliderField**
- Don't: Use it to show a reading nobody can change, such as CPU load or a score. → use **Meter**
- Don't: Use it for a player's position. Seeking needs times, buffering and one seek per drag. → use **MediaScrubber**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Dial | yes | The control: an arc filled to the value, and an indicator that turns from 7:30 to 4:30. |
| Ticks | no | Evenly spaced marks around the dial. |
| Label | no | The name under the dial, which is also the accessible name. |
| Value | no | The formatted value under the name. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | — | The accessible name, also shown under the dial. Required. |
| value | number | — | Controlled value. |
| defaultValue | number | — | The initial value when uncontrolled, and what double-click and Delete go back to. |
| onValueChange | (value: number) => void | — | Every change, live. |
| onValueCommitted | (value: number) => void | — | Once per gesture, when it settles: on release, per key press, per wheel step. Record undo here. |
| min | number | 0 | The value at the start of the turn. |
| max | number | 100 | The value at the end of the turn. |
| step | number | 1 | What an arrow key or a wheel notch moves, and what a drag snaps to. |
| largeStep | number | step * 10 | What Page Up, Page Down, or Shift with an arrow moves. |
| formatValue | (value: number) => string | — | The value as shown and spoken. |
| valueText | (value: number) => string | formatValue | What is spoken, when that should differ from what is shown. |
| bipolar | boolean | false | Fill from zero, or from the center when zero is not inside the range, for pan, balance, or boost and cut. |
| ticks | number | 0 | How many marks to draw around the dial, end to end. |
| size | "sm" \| "md" \| "lg" | "md" | The dial's diameter: 32, 48 or 72px at default spacing. |
| showLabel | boolean | true | Show the name under the dial. Off only where something beside it already names it. |
| showValue | boolean | true | Show the value under the dial. |
| disabled | boolean | false | Dims it and takes it out of the tab order. |
| readOnly | boolean | false | Focusable and announced, but it cannot be turned. |
| name | string | — | Submits the value with a form under this name. |
| render | (state: KnobRenderState) => ReactNode | — | Draw the dial yourself from `{ value, fraction, origin, angle, dragging, props }`. Spread `props` on the element that is the control. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. |

## Variants

- **size**: sm, md, lg

## Tokens used

`primary-mark`, `secondary`, `background`, `input`, `foreground`, `muted-foreground`, `ring`

## Motion

- **arrival** · Root · _no motion_ — It arrives with the panel it sits in.
- **response** · Dial · `motion-interactive` — The focus ring eases in on the dial, and the cursor closes its grip while turning, so it is clear which of several knobs in a row is held.
- **transition** · Indicator · _no motion_ — The indicator follows the hand one-to-one. Eased, it would trail the drag and show a value already passed.
- **activity** · Root · _no motion_ — A knob changes its value as it turns; there is nothing to wait for.

## Accessibility

- The dial is one element with role=slider, its range and value, and the formatted value as aria-valuetext. The name and value drawn under it are hidden from assistive tech, which has both already.
- Arrows move a step, Shift with an arrow and Page Up and Page Down a large step, Home and End go to the ends, Delete or Backspace resets. Escape during a drag puts the value back. Right is always more, in a right-to-left page too, because the dial still turns clockwise.
- The wheel turns it only while it has focus, so scrolling past a panel of knobs changes none of them.
- A finger on the dial turns it and does not scroll the page. Leave room to scroll beside it on a phone.

## Related

- Components: Slider, SliderField, VolumeControl, MediaScrubber, Meter

## Examples

### Volume, with marks

```tsx
import { Knob } from "@sableui/react"

<Knob label="Volume" defaultValue={70} ticks={11} formatValue={(v) => `${v}%`} />
```

### Pan, filled from the center

```tsx
import { Knob } from "@sableui/react"

const side = (v) => (v === 0 ? "Center" : `${Math.abs(v)} percent ${v < 0 ? "left" : "right"}`)

<Knob
	label="Pan"
	bipolar
	min={-100}
	max={100}
	value={pan}
	defaultValue={0}
	onValueChange={setPan}
	formatValue={(v) => (v === 0 ? "C" : `${v < 0 ? "L" : "R"}${Math.abs(v)}`)}
	valueText={side}
/>
```

### A dial you draw

```tsx
import { Knob } from "@sableui/react"

<Knob
	label="Threshold"
	defaultValue={40}
	render={({ angle, props }) => (
		<div {...props} className="flex size-16 justify-center rounded-full border border-border bg-card">
			<span className="h-full" style={{ rotate: `${angle}deg` }}>
				<span className="block h-1/2 w-0.5 bg-foreground" />
			</span>
		</div>
	)}
/>
```
