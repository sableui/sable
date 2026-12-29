import { Density, Field, Input, inputMeta } from "@sableui/react"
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
			<PageHeader title="Input" lede={ledeFor(inputMeta)} />

			<ComponentPlayground meta={inputMeta} />

			<Section title="Default" description="Keep the label visible after someone starts typing.">
				<Example code='<Field label="Display name"><Input placeholder="Nova Reed" /></Field>'>
					<Field label="Display name" className="w-full max-w-xs">
						<Input placeholder="Nova Reed" />
					</Field>
				</Example>
			</Section>

			<Section title="Compact density" description="Compact fields use a shorter control. On phones, editable text stays at least 16px to avoid zooming when the field gets focus.">
				<Example code={'<Density value="compact">\n  <Field label="Project name"><Input /></Field>\n</Density>'}>
					<Density value="compact" className="w-full max-w-xs">
						<Field label="Project name"><Input /></Field>
					</Density>
				</Example>
			</Section>

			<Section title="With helper text">
				<Example code='<Field label="Email" description="We’ll send your receipt here."><Input type="email" placeholder="you@example.com" /></Field>'>
					<Field label="Email" description="We’ll send your receipt here." className="w-full max-w-xs">
						<Input type="email" placeholder="you@example.com" />
					</Field>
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
					code={`<Field label="Medium"><Input /></Field>
<Field label="Small"><Input size="sm" /></Field>
<Field label="Extra small"><Input size="xs" /></Field>`}
				>
					<div className="flex w-full max-w-xs flex-col gap-3">
						<Field label="Medium"><Input /></Field>
						<Field label="Small"><Input size="sm" /></Field>
						<Field label="Extra small"><Input size="xs" /></Field>
					</div>
				</Example>
			</Section>

			<Section
				title="States"
				description="Error, disabled and read-only."
			>
				<Example>
					<div className="flex w-full max-w-xs flex-col gap-3">
						<Field label="Email" error="Enter a valid email address.">
							<Input type="email" defaultValue="not-an-email" />
						</Field>
						<Field label="Referral code" disabled><Input /></Field>
						<Field label="Account ID"><Input readOnly defaultValue="AC-2048" /></Field>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={inputMeta} />
		</>
	)
}
