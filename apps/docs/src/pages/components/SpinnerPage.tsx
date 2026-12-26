import { Button, Spinner, spinnerMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function SpinnerPage() {
	return (
		<>
			<PageHeader
				title="Spinner"
				lede={ledeFor(spinnerMeta)}
			/>

			<ComponentPlayground meta={spinnerMeta} />

			<Section title="Basic">
				<Example code="<Spinner />">
					<Spinner />
				</Example>
			</Section>

			<Section title="Dots" description="Softer, for chat and inline text.">
				<Example code={`<Spinner appearance="dots" size="sm" />
<Spinner appearance="dots" />
<Spinner appearance="dots" size="lg" />`}>
					<Spinner appearance="dots" size="sm" />
					<Spinner appearance="dots" />
					<Spinner appearance="dots" size="lg" />
				</Example>
			</Section>

			<Section title="Sizes">
				<Example
					code={`<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />`}
				>
					<Spinner size="sm" />
					<Spinner />
					<Spinner size="lg" />
				</Example>
			</Section>

			<Section
				title="Color"
				description="It takes the color of the text around it."
			>
				<Example
					code={`<Spinner size="lg" className="text-foreground" />
<Spinner size="lg" className="text-muted-foreground" />`}
				>
					<Spinner size="lg" className="text-foreground" />
					<Spinner size="lg" className="text-muted-foreground" />
				</Example>
			</Section>

			<Section
				title="In a button"
				description="Button's loading prop shows the spinner and refuses presses. loadingLabel says what is happening."
			>
				<Example code='<Button loading loadingLabel="Saving…">Save</Button>'>
					<Button loading loadingLabel="Saving…">Save</Button>
				</Example>
			</Section>

			<MetaFooter meta={spinnerMeta} />
		</>
	)
}
