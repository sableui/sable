import { Textarea, textareaMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function TextareaPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Textarea"
				lede={ledeFor(textareaMeta)}
			/>

			<ComponentPlayground meta={textareaMeta} />

			<Section title="Basic">
				<Example code='<Textarea aria-label="Caption" placeholder="Write a caption…" />'>
					<Textarea
						className="max-w-md"
						aria-label="Caption"
						placeholder="Write a caption…"
					/>
				</Example>
			</Section>

			<Section
				title="Rows"
				description="Size it to the amount of text you expect."
			>
				<Example code={`<Textarea aria-label="Project summary" rows={6} placeholder="Tell your team what this project is for…" />`}>
					<Textarea
						className="max-w-md"
						aria-label="Project summary"
						rows={6}
						placeholder="Tell your team what this project is for…"
					/>
				</Example>
			</Section>

			<Section
				title="States"
				description="Invalid and disabled."
			>
				<Example
					code={`<Textarea aria-label="Caption" aria-invalid defaultValue="This caption is too long for the post." />
<Textarea aria-label="Invoice notes" disabled defaultValue="Notes lock once the invoice is sent." />`}
				>
					<Textarea
						className="max-w-md"
						aria-label="Caption"
						aria-invalid
						defaultValue="This caption is too long for the post."
					/>
					<Textarea
						className="max-w-md"
						aria-label="Invoice notes"
						disabled
						defaultValue="Notes lock once the invoice is sent."
					/>
				</Example>
			</Section>

			<MetaFooter meta={textareaMeta} />
		</>
	)
}
