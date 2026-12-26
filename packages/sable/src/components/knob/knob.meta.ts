import type { ComponentMeta } from "../../lib/meta"

export const knobMeta: ComponentMeta = {
	name: "Knob",
	summary:
		"A rotary control for a value set by feel: volume, gain, pan, a threshold. Drag up and down or round the rim, wheel while focused, full slider keys, double-click to reset, and a `render` that swaps in a dial the app draws.",
	status: "beta",
	keywords: [
		"knob",
		"dial",
		"rotary",
		"volume",
		"gain",
		"pan",
		"balance",
		"threshold",
		"audio",
		"mixer",
		"synth",
		"headless",
		"custom slider",
	],
	usage: {
		description:
			"Use Knob where several continuous values sit close together and are set by ear or eye, not by number: a mixer channel, an effect's settings, a threshold beside its preview. A Slider shows its range better and is easier to discover, so prefer one when there is room for it.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Pass `defaultValue` even when the value is controlled. It is what double-click and Delete go back to, which people expect of a knob.",
			},
			{
				guidance: "do",
				description:
					"Write the unit with `formatValue`, which is shown and spoken. When the shown form is an abbreviation (\"L20\"), give `valueText` the words (\"20 percent left\").",
			},
			{
				guidance: "do",
				description:
					"With `render`, spread `props` on one element that is at least 24px across, show at rest that it can be turned, and leave its focus outline visible. Keep a conventional control for the same value within reach when the drawing does not look like one.",
			},
			{
				guidance: "dont",
				description: "Use it for a value people know as a number, such as a price, a quantity or a pixel size.",
				instead: ["NumberField", "SliderField"],
			},
			{
				guidance: "dont",
				description: "Use it to show a reading nobody can change, such as CPU load or a score.",
				instead: ["Meter"],
			},
			{
				guidance: "dont",
				description: "Use it for a player's position. Seeking needs times, buffering and one seek per drag.",
				instead: ["MediaScrubber"],
			},
		],
		anatomy: [
			{ name: "Dial", required: true, description: "The control: an arc filled to the value, and an indicator that turns from 7:30 to 4:30." },
			{ name: "Ticks", required: false, description: "Evenly spaced marks around the dial." },
			{ name: "Label", required: false, description: "The name under the dial, which is also the accessible name." },
			{ name: "Value", required: false, description: "The formatted value under the name." },
		],
	},
	related: { components: ["Slider", "SliderField", "VolumeControl", "MediaScrubber", "Meter"] },
	props: [
		{ name: "label", type: "string", description: "The accessible name, also shown under the dial. Required." },
		{ name: "value", type: "number", description: "Controlled value." },
		{ name: "defaultValue", type: "number", description: "The initial value when uncontrolled, and what double-click and Delete go back to." },
		{ name: "onValueChange", type: "(value: number) => void", description: "Every change, live." },
		{
			name: "onValueCommitted",
			type: "(value: number) => void",
			description: "Once per gesture, when it settles: on release, per key press, per wheel step. Record undo here.",
		},
		{ name: "min", type: "number", default: "0", description: "The value at the start of the turn." },
		{ name: "max", type: "number", default: "100", description: "The value at the end of the turn." },
		{ name: "step", type: "number", default: "1", description: "What an arrow key or a wheel notch moves, and what a drag snaps to." },
		{ name: "largeStep", type: "number", default: "step * 10", description: "What Page Up, Page Down, or Shift with an arrow moves." },
		{ name: "formatValue", type: "(value: number) => string", description: "The value as shown and spoken." },
		{ name: "valueText", type: "(value: number) => string", default: "formatValue", description: "What is spoken, when that should differ from what is shown." },
		{ name: "bipolar", type: "boolean", default: "false", description: "Fill from zero, or from the center when zero is not inside the range, for pan, balance, or boost and cut." },
		{ name: "ticks", type: "number", default: "0", description: "How many marks to draw around the dial, end to end." },
		{ name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The dial's diameter: 32, 48 or 72px at default spacing." },
		{ name: "showLabel", type: "boolean", default: "true", description: "Show the name under the dial. Off only where something beside it already names it." },
		{ name: "showValue", type: "boolean", default: "true", description: "Show the value under the dial." },
		{ name: "disabled", type: "boolean", default: "false", description: "Dims it and takes it out of the tab order." },
		{ name: "readOnly", type: "boolean", default: "false", description: "Focusable and announced, but it cannot be turned." },
		{ name: "name", type: "string", description: "Submits the value with a form under this name." },
		{
			name: "render",
			type: "(state: KnobRenderState) => ReactNode",
			description:
				"Draw the dial yourself from `{ value, fraction, origin, angle, dragging, props }`. Spread `props` on the element that is the control.",
		},
		{ name: "...div props", type: 'ComponentPropsWithRef<"div">', description: "Remaining <div> attributes pass to the root." },
	],
	variants: { size: ["sm", "md", "lg"] },
	tokensUsed: ["primary-mark", "secondary", "background", "input", "foreground", "muted-foreground", "ring"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "It arrives with the panel it sits in." },
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Dial",
			why: "The focus ring eases in on the dial, and the cursor closes its grip while turning, so it is clear which of several knobs in a row is held.",
		},
		{
			slot: "transition",
			recipe: "none",
			part: "Indicator",
			why: "The indicator follows the hand one-to-one. Eased, it would trail the drag and show a value already passed.",
		},
		{ slot: "activity", recipe: "none", part: "Root", why: "A knob changes its value as it turns; there is nothing to wait for." },
	],
	a11y: [
		"The dial is one element with role=slider, its range and value, and the formatted value as aria-valuetext. The name and value drawn under it are hidden from assistive tech, which has both already.",
		"Arrows move a step, Shift with an arrow and Page Up and Page Down a large step, Home and End go to the ends, Delete or Backspace resets. Escape during a drag puts the value back. Right is always more, in a right-to-left page too, because the dial still turns clockwise.",
		"The wheel turns it only while it has focus, so scrolling past a panel of knobs changes none of them.",
		"A finger on the dial turns it and does not scroll the page. Leave room to scroll beside it on a phone.",
	],
	examples: [
		{
			label: "Volume, with marks",
			code: '<Knob label="Volume" defaultValue={70} ticks={11} formatValue={(v) => `${v}%`} />',
		},
		{
			label: "Pan, filled from the center",
			code: `const side = (v) => (v === 0 ? "Center" : \`\${Math.abs(v)} percent \${v < 0 ? "left" : "right"}\`)

<Knob
	label="Pan"
	bipolar
	min={-100}
	max={100}
	value={pan}
	defaultValue={0}
	onValueChange={setPan}
	formatValue={(v) => (v === 0 ? "C" : \`\${v < 0 ? "L" : "R"}\${Math.abs(v)}\`)}
	valueText={side}
/>`,
		},
		{
			label: "A dial you draw",
			code: `<Knob
	label="Threshold"
	defaultValue={40}
	render={({ angle, props }) => (
		<div {...props} className="flex size-16 justify-center rounded-full border border-border bg-card">
			<span className="h-full" style={{ rotate: \`\${angle}deg\` }}>
				<span className="block h-1/2 w-0.5 bg-foreground" />
			</span>
		</div>
	)}
/>`,
		},
	],
}
