import { Button, Icon, Row, Separator, separatorMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function SeparatorPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Separator"
				lede={ledeFor(separatorMeta)}
			/>

			<ComponentPlayground meta={separatorMeta} />

			<Section
				title="Horizontal"
				description="A full-width rule between stacked content."
			>
				<Example code="<Separator />">
					<div className="w-full max-w-sm">
						<p className="text-body-md mb-3">Standard post</p>
						<Separator />
						<p className="text-body-md mt-3 text-muted-foreground">
							Shared with your team, open to comments.
						</p>
					</div>
				</Example>
			</Section>

			<Section title="Vertical" description="Between groups of controls in a row.">
				<Example code='<Separator orientation="vertical" />'>
					<Row gap={1} className="h-8 items-center">
						<Button variant="ghost" size="icon-sm" aria-label="Bold">
							<Icon name="bold" />
						</Button>
						<Button variant="ghost" size="icon-sm" aria-label="Italic">
							<Icon name="italic" />
						</Button>
						<Separator orientation="vertical" />
						<Button variant="ghost" size="icon-sm" aria-label="Add link">
							<Icon name="link" />
						</Button>
						<Button variant="ghost" size="icon-sm" aria-label="Add image">
							<Icon name="image-stack" />
						</Button>
					</Row>
				</Example>
			</Section>

			<Section title="With a label" description="A short caption that names what comes next.">
				<Example code='<Separator label="Other holdings" />'>
					<div className="w-full max-w-sm">
						<p className="text-body-md mb-3">Genesis series #12</p>
						<Separator label="Other holdings" />
						<p className="text-body-md mt-3 text-muted-foreground">
							Night studies #4
						</p>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={separatorMeta} />
		</>
	)
}
