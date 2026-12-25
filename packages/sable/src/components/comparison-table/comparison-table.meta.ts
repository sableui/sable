import type { ComponentMeta } from "../../lib/meta"

export const comparisonTableMeta: ComponentMeta = {
	name: "ComparisonTable",
	summary:
		"Two subjects compared measure by measure: the measures down the middle, a value on each side, the difference on the side that wins, and optional bars growing outward on a shared scale. A real table.",
	status: "stable",
	keywords: ["compare", "comparison", "versus", "vs", "side by side", "head to head", "spec comparison", "diverging bars", "butterfly chart", "tale of the tape", "difference"],
	usage: {
		description:
			"Use ComparisonTable when someone is choosing between two things, or reading how two things differ: two cars, two plans, two builds, this month and last. The eye goes down the middle and out to whichever side wins.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Give each row the numbers and say which way is better. The table ranks them and writes the difference in the row's own unit through `format`, so the margin is read and not worked out: +25 km on the longer range, −1.5 kg on the lighter bike.",
			},
			{
				guidance: "do",
				description:
					"Leave `better` out when neither is better: a height, a colour, a price where cheaper is not the point. A winner on every row turns a comparison into a sales pitch.",
			},
			{
				guidance: "do",
				description:
					"Order the rows by what decides the choice, and drop measures on which the two are the same unless their being equal matters.",
			},
			{
				guidance: "do",
				description:
					"Turn on `bars` when the sizes matter as well as the order. Each row has its own scale, so bars compare across a row and never down a column. Set `max` for a rating with a known top.",
			},
			{
				guidance: "dont",
				description: "Do not use it for three or more subjects. Columns of values with the measure at the start read better.",
				instead: ["Table", "DataTable"],
			},
			{
				guidance: "dont",
				description: "Do not use it for one subject's facts.",
				instead: ["FactList"],
			},
		],
		anatomy: [
			{ name: "ComparisonTable", required: true, description: "The table: a caption, the two subjects as column headings, and a row per measure." },
		],
	},
	related: { components: ["Table", "DataTable", "FactList", "BarChart"], patterns: [] },
	variants: { size: ["sm", "md"] },
	props: [
		{ name: "subjects", type: "readonly [ReactNode, ReactNode]", description: "Required. The two things compared: a name, or a picture and a name." },
		{
			name: "rows",
			type: "readonly ComparisonRow[]",
			description:
				"Required. { label, values: [a, b], better?: \"higher\" | \"lower\", format?: (value: number) => string, max?: number, key? }. Two numbers can be ranked and drawn; any other value is shown as it is. `better` names the winning direction; without it neither side wins. `format` writes the values and the difference, and a difference it writes as zero is a tie: no winner and no difference shown. `max` is what a full bar stands for, the larger value by default.",
		},
		{ name: "caption", type: "ReactNode", description: "Required. Names the table for a screen reader; `showCaption` shows it as a title too." },
		{ name: "showCaption", type: "boolean", default: "false", description: "Show the caption above the table." },
		{ name: "bars", type: "boolean", default: "false", description: "Bars growing outward from the middle, on one scale per row." },
		{ name: "size", type: '"sm" | "md"', default: '"md"', description: "Row height and type." },
		{ name: "measureLabel", type: "string", default: '"Measure"', description: "The middle column's heading, read by a screen reader." },
		{ name: "betterLabel", type: "string", default: '"better by"', description: "Read by a screen reader before the winner's difference. Translate it." },
		{ name: "...table props", type: 'ComponentPropsWithRef<"table">', description: "Remaining <table> attributes pass through." },
	],
	tokensUsed: ["foreground", "muted-foreground", "border", "primary-mark", "primary-text"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "The values are what someone came to read. Bars that grew in would hold back the comparison." },
		{ slot: "response", recipe: "none", part: "Root", why: "Nothing here is pressed." },
		{ slot: "transition", recipe: "none", part: "Bar", why: "When a subject is swapped the new numbers are simply true. A bar sliding from the old value would show amounts that never existed." },
		{ slot: "activity", recipe: "none", part: "Root", why: "Nothing works in the background. While the subjects load, show a Skeleton." },
	],
	a11y: [
		"A table with a caption, a column heading per subject and a row heading per measure. The measure sits between the two values, so each value names its headings with `headers`: a screen reader says the subject and the measure on both sides.",
		"The winner is marked by the written difference, not by colour: it is read as \"410 km, better by 45 km\".",
		"The bars are hidden from assistive technology; they repeat the numbers.",
	],
	examples: [
		{
			label: "Two bikes",
			code: `<ComparisonTable
	caption="Fjell compared with Havn"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Range", values: [120, 95], better: "higher", format: (n) => \`\${n} km\` },
		{ label: "Weight", values: [18.4, 16.9], better: "lower", format: (n) => \`\${n} kg\` },
		{ label: "Frame", values: ["Steel", "Aluminium"] },
	]}
/>`,
		},
		{
			label: "With bars, out of ten",
			code: `<ComparisonTable
	bars
	caption="Ratings for Fjell and Havn"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Climbing", values: [8.5, 6], better: "higher", max: 10 },
		{ label: "Handling", values: [7, 9], better: "higher", max: 10 },
	]}
/>`,
		},
	],
}
