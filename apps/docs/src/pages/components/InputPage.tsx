import { Field, Input, inputMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function InputPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Input" lede={ledeFor(inputMeta)} />

			<ComponentPlayground meta={inputMeta} />

			<Section title="Basic">
				<Example code='<Input aria-label="Search posts" placeholder="Search posts" />'>
					<Input aria-label="Search posts" placeholder="Search posts" className="max-w-xs" />
				</Example>
			</Section>

			<Section
				title="With a label"
				description="Always show a label. Placeholder text isn't one."
			>
				<Example code='<Field label="Email"><Input type="email" placeholder="you@example.com" /></Field>'>
					<div className="w-full max-w-xs">
						<Field label="Email">
							<Input type="email" placeholder="you@example.com" />
						</Field>
					</div>
				</Example>
			</Section>

			<Section title="Types">
				<Example
					code={`<Field label="Search"><Input type="search" /></Field>
<Field label="Email"><Input type="email" /></Field>
<Field label="Password"><Input type="password" /></Field>
<Field label="Phone"><Input type="tel" /></Field>`}
				>
					<div className="flex w-full max-w-xs flex-col gap-4">
						<Field label="Search">
							<Input type="search" />
						</Field>
						<Field label="Email">
							<Input type="email" />
						</Field>
						<Field label="Password">
							<Input type="password" autoComplete="new-password" />
						</Field>
						<Field label="Phone">
							<Input type="tel" />
						</Field>
					</div>
				</Example>
			</Section>

			<Section title="Sizes" description="Medium for a form, small for a toolbar, extra small for a tool panel.">
				<Example
					code={`<Input placeholder="Medium" />
<Input size="sm" placeholder="Small" />
<Input size="xs" placeholder="Extra small" />`}
				>
					<div className="flex w-full max-w-xs flex-col gap-3">
						<Input aria-label="Medium" placeholder="Medium" />
						<Input aria-label="Small" size="sm" placeholder="Small" />
						<Input aria-label="Extra small" size="xs" placeholder="Extra small" />
					</div>
				</Example>
			</Section>

			<Section title="States">
				<Example>
					<div className="flex w-full max-w-xs flex-col gap-3">
						<Input aria-label="Invalid" aria-invalid defaultValue="ada@example" />
						<Input aria-label="Disabled" disabled placeholder="Disabled" />
						<Input aria-label="Read-only" readOnly defaultValue="Read-only" />
					</div>
				</Example>
			</Section>

			<MetaFooter meta={inputMeta} />
		</>
	)
}
