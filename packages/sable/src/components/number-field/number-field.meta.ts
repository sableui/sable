import type { ComponentMeta } from "../../lib/meta"

export const numberFieldMeta: ComponentMeta = {
	name: "NumberField",
	summary:
		"Numeric input with decrement/increment steppers over Base UI NumberField — keyboard arrows, scroll, scrub-to-change, min/max clamping, locale formatting, and form integration. Styled like Input; drops straight into a Field.",
	status: "stable",
	keywords: [
		"number field",
		"numeric input",
		"stepper",
		"amount",
		"amount input",
		"money input",
		"currency input",
		"send money",
		"large input",
		"display input",
		"form",
	],
	usage: {
		description: "Use NumberField for numeric values that benefit from validation, min/max bounds, or step controls.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use it for quantities, thresholds, percentages, and other real numeric values.",
			},
			{
				guidance: "do",
				description: "Set sensible min, max, and step behavior when the domain has bounds.",
			},
			{
				guidance: "do",
				description: "Use variant=\"display\" when one amount is what the screen asks for (send money, set a budget, a top-up), one per view. Put the currency in leading or trailing rather than in format, so it can sit smaller, and name it in the label (\"Amount in US dollars\"): the symbol alone is not announced with the field.",
			},
			{
				guidance: "dont",
				description: "Do not hand-build a large amount field from a native input with text-[56px]. It loses the theme's display type, the keypad with a decimal key, the clamping and the Field wiring that variant=\"display\" has.",
			},
			{
				guidance: "dont",
				description: "Do not use NumberField for identifiers such as phone numbers, ZIP codes, or credit card numbers.",
			},
			{
				guidance: "dont",
				description: "Do not use it in a property grid with steppers left on. Its two 32px stepper buttons (36px each with their inset) put a ~110px floor on a control that needs ~44px there — pass steppers={false}, or use ScrubField.",
			},
		],
	},
	related: {
		components: [
			"Input",
			"Slider",
		],
	},
	props: [
		{
			name: "min",
			type: "number",
			description:
				"Lower bound. Clamps typing, arrows, scroll and scrub alike, so the value cannot leave the range by any route.",
		},
		{
			name: "max",
			type: "number",
			description: "Upper bound, clamped on every input route the same way as `min`.",
		},
		{
			name: "value / defaultValue",
			type: "number",
			description: "Controlled / uncontrolled numeric value.",
		},
		{
			name: "onValueChange",
			type: "(value: number | null, event) => void",
			description: "Fired when the value changes (null when cleared).",
		},
		{
			name: "step / smallStep / largeStep",
			type: "number",
			description:
				"Increment amount; smallStep applies with the meta key, largeStep with shift.",
		},
		{
			name: "format",
			type: "Intl.NumberFormatOptions",
			description: "Locale formatting (currency, percent, units, …).",
		},
		{
			name: "steppers",
			type: "boolean",
			default: "true",
			description:
				"Show the decrement / increment buttons. Turn off in a dense property grid — the two 32px stepper buttons (36px with their inset) put a ~110px floor on the control; without them the value left-aligns.",
		},
		{
			name: "variant",
			type: '"default" | "display"',
			default: '"default"',
			description:
				"display is the one figure a screen asks for: the value in display type over a hairline, no box and no steppers, its width following the digits. A press anywhere on the field starts typing, and with min={0} a phone shows the keypad with a decimal key.",
		},
		{
			name: "leading",
			type: "ReactNode",
			description: "With variant=\"display\": what sits before the value, a step smaller and muted. A currency symbol, or a small currency picker.",
		},
		{
			name: "trailing",
			type: "ReactNode",
			description: "With variant=\"display\": what sits after the value, a step smaller and muted. A unit or a currency code.",
		},
		{
			name: "affixAlign",
			type: '"baseline" | "raised"',
			default: '"baseline"',
			description:
				"With variant=\"display\": stand leading and trailing on the value's baseline, or raise them so their tops meet the top of the digits, as a price tag does.",
		},
		{
			name: "align",
			type: '"start" | "center"',
			default: '"start"',
			description: "With variant=\"display\": the value at the start of the field, or centered in it. The field fills its container; className=\"w-fit\" hugs the value.",
		},
		{
			name: "placeholder",
			type: "string",
			description: "Shown while the field is empty. \"0\" by default with variant=\"display\".",
		},
		{
			name: "inputMode",
			type: '"numeric" | "decimal" | "text" | …',
			description: "The phone keyboard. Chosen from min and format; set it only to override that.",
		},
		{
			name: "size",
			type: '"md" | "sm" | "xs"',
			default: '"md"',
			description:
				"The field ladder shared with Input, SelectTrigger, ComboboxInput, SearchInput and DatePicker: md is the form field, sm the toolbar field one rung down (--control-sm) beside sm buttons and an sm Select, xs the inset tool-panel field. The steppers step down with it. With variant=\"display\" it picks the type, smaller on a phone: md 60px (48), sm 48px (40), xs 40px.",
		},
		{
			name: "decrementLabel",
			type: "string",
			default: '"Decrease"',
			description: "Accessible name of the decrement stepper. Translate it with the rest of the form.",
		},
		{
			name: "incrementLabel",
			type: "string",
			default: '"Increase"',
			description: "Accessible name of the increment stepper.",
		},
		{
			name: "disabled / readOnly / required / name / id",
			type: "—",
			description:
				"Standard form-control props. Base UI applies id + required to the input, so it labels and validates correctly.",
		},
	],
	tokensUsed: [
		"field-border",
		"field",
		"foreground",
		"muted-foreground",
		"accent",
		"accent-foreground",
		"border-strong",
		"destructive",
		"primary-mark",
		"ring",
	],
	a11y: [
		"variant=\"display\" has no box to ring: focus doubles its hairline in --ring, beside the caret, and forced colors draw an outline.",
		"Decrement / Increment are labeled buttons (`decrementLabel` / `incrementLabel`, default Decrease / Increase); the input is a spinbutton with aria-valuenow/min/max from Base UI.",
		"Routes aria-describedby / aria-invalid onto the input, so a Field's helper + error are announced for it.",
	],
	variants: {
		variant: ["default", "display"],
		align: ["start", "center"],
		size: ["md", "sm", "xs"],
	},
	examples: [
		{ label: "Bounded", code: '<Field label="Quantity"><NumberField defaultValue={1} min={0} max={99} /></Field>' },
		{
			label: "In a field",
			code: '<Field label="Quantity"><NumberField min={1} defaultValue={1} /></Field>',
		},
		{
			label: "Currency",
			code: '<NumberField aria-label="Price" defaultValue={9.99} format={{ style: "currency", currency: "USD" }} />',
		},
		{
			label: "One large amount",
			code: '<Field label="Amount in US dollars" description="$12,480.20 available">\n\t<NumberField variant="display" leading="$" min={0} format={{ maximumFractionDigits: 2 }} />\n</Field>',
		},
		{
			label: "Large amount, centered with a raised symbol",
			code: '<NumberField variant="display" align="center" affixAlign="raised" leading="€" min={0} defaultValue={250} aria-label="Amount in euros" />',
		},
	],
}
