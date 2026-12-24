import { ComparisonTable, comparisonTableMeta } from "@sableui/react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"

const km = (n: number) => `${n} km`
const kg = (n: number) => `${n} kg`
const dollars = (n: number) => `$${n.toLocaleString("en-US")}`

export function ComparisonTablePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Comparison Table" lede={ledeFor(comparisonTableMeta)} />

			<Section
				title="Two subjects"
				description="Say which way is better and the winning side gets the difference, in the row's own unit. A measure with no better way, or a value that is not a number, names no winner."
			>
				<Example
					code={`<ComparisonTable
	caption="Fjell compared with Havn"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Range", values: [120, 95], better: "higher", format: (n) => \`\${n} km\` },
		{ label: "Weight", values: [18.4, 16.9], better: "lower", format: (n) => \`\${n} kg\` },
		{ label: "Price", values: [2890, 2350], better: "lower", format: (n) => \`$\${n.toLocaleString("en-US")}\` },
		{ label: "Frame", values: ["Steel", "Aluminium"] },
	]}
/>`}
				>
					<div className="w-full max-w-xl">
						<ComparisonTable
							caption="Fjell compared with Havn"
							subjects={["Fjell", "Havn"]}
							rows={[
								{ label: "Range", values: [120, 95], better: "higher", format: km },
								{ label: "Weight", values: [18.4, 16.9], better: "lower", format: kg },
								{ label: "Price", values: [2890, 2350], better: "lower", format: dollars },
								{ label: "Frame", values: ["Steel", "Aluminium"] },
							]}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Bars"
				description="Bars grow outward from the middle on one scale per row, so they compare across a row and never down a column. A rating takes max, so ten is always a full bar."
			>
				<Example
					code={`<ComparisonTable
	bars
	size="sm"
	showCaption
	caption="Road test, out of ten"
	subjects={["Fjell", "Havn"]}
	rows={[
		{ label: "Climbing", values: [8.5, 6], better: "higher", max: 10 },
		{ label: "Handling", values: [7, 9], better: "higher", max: 10 },
		{ label: "Comfort", values: [8, 8], better: "higher", max: 10 },
	]}
/>`}
				>
					<div className="w-full max-w-xl">
						<ComparisonTable
							bars
							size="sm"
							showCaption
							caption="Road test, out of ten"
							subjects={["Fjell", "Havn"]}
							rows={[
								{ label: "Climbing", values: [8.5, 6], better: "higher", max: 10 },
								{ label: "Handling", values: [7, 9], better: "higher", max: 10 },
								{ label: "Comfort", values: [8, 8], better: "higher", max: 10 },
							]}
						/>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={comparisonTableMeta} />
		</>
	)
}
