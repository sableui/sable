import { Field, NumberField, numberFieldMeta } from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function NumberFieldPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Number Field"
				lede={ledeFor(numberFieldMeta)}
			/>

			<Section title="Default">
				<Example code="<NumberField defaultValue={1} min={0} max={99} />">
					<div className="w-full max-w-48">
						<NumberField defaultValue={1} min={0} max={99} />
					</div>
				</Example>
			</Section>

			<Section
				title="With a label"
				description="Inside a field, with a label and helper text."
			>
				<Example
					code={`<Field label="Quantity" description="How many seats to add.">
	<NumberField min={1} max={100} defaultValue={1} />
</Field>`}
				>
					<div className="w-full max-w-60">
						<Field label="Quantity" description="How many seats to add.">
							<NumberField min={1} max={100} defaultValue={1} />
						</Field>
					</div>
				</Example>
			</Section>

			<Section
				title="Step"
				description="Steps by 10. Hold Shift to jump by 100."
			>
				<Example code="<NumberField defaultValue={50} min={0} max={1000} step={10} largeStep={100} />">
					<div className="w-full max-w-48">
						<NumberField defaultValue={50} min={0} max={1000} step={10} largeStep={100} />
					</div>
				</Example>
			</Section>

			<Section
				title="Formatted"
				description="Shows currency, percent or units."
			>
				<Example code='<NumberField defaultValue={9.99} min={0} step={0.5} format={{ style: "currency", currency: "USD" }} />'>
					<div className="w-full max-w-48">
						<NumberField
							defaultValue={9.99}
							min={0}
							step={0.5}
							format={{ style: "currency", currency: "USD" }}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="One large amount"
				description="For the figure a screen asks for, such as an amount to send. The symbol sits a step smaller, and the field grows with the digits. Name the currency in the label."
			>
				<Example
					code={`<Field label="Amount in US dollars" description="$12,480.20 available">
	<NumberField variant="display" leading="$" min={0} defaultValue={1250} format={{ maximumFractionDigits: 2 }} />
</Field>`}
				>
					<div className="w-full max-w-sm">
						<Field label="Amount in US dollars" description="$12,480.20 available">
							<NumberField variant="display" leading="$" min={0} defaultValue={1250} format={{ maximumFractionDigits: 2 }} />
						</Field>
					</div>
				</Example>
				<Example
					code={`<NumberField variant="display" align="center" affixAlign="raised" leading="$" min={0} aria-label="Amount in US dollars" />`}
				>
					<div className="w-full max-w-sm">
						<NumberField variant="display" align="center" affixAlign="raised" leading="$" min={0} aria-label="Amount in US dollars" />
					</div>
				</Example>
				<Example
					code={`<Field label="Transfer in euros" error="That is more than your balance.">
	<NumberField variant="display" size="sm" trailing="EUR" min={0} defaultValue={48200} />
</Field>`}
				>
					<div className="w-full max-w-sm">
						<Field label="Transfer in euros" error="That is more than your balance.">
							<NumberField variant="display" size="sm" trailing="EUR" min={0} defaultValue={48200} />
						</Field>
					</div>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="The field ladder Input, Select, Combobox and DatePicker share: md for a form, sm for a toolbar row beside sm buttons, xs for a tool panel. The steppers step down with the field."
			>
				<Example
					code={`<NumberField defaultValue={4} size="md" aria-label="Medium" />
<NumberField defaultValue={4} size="sm" aria-label="Small" />
<NumberField defaultValue={4} size="xs" aria-label="Extra small" />`}
				>
					<div className="flex w-full max-w-48 flex-col gap-3">
						<NumberField defaultValue={4} size="md" aria-label="Medium" />
						<NumberField defaultValue={4} size="sm" aria-label="Small" />
						<NumberField defaultValue={4} size="xs" aria-label="Extra small" />
					</div>
				</Example>
			</Section>

			<Section title="Disabled">
				<Example code="<NumberField defaultValue={3} disabled />">
					<div className="w-full max-w-48">
						<NumberField defaultValue={3} disabled />
					</div>
				</Example>
			</Section>

			<MetaFooter meta={numberFieldMeta} />
		</>
	)
}
