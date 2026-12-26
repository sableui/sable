import {
	Button,
	Icon,
	PageHeader as SablePageHeader,
	SectionHeader,
	pageHeaderMeta,
} from "@sableui/react"
import { hrefFor } from "../../lib/router"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function PageHeaderPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Page Header"
				lede={ledeFor(pageHeaderMeta)}
			/>

			<Section title="Basic" description="A title, a short description and the page's actions.">
				<Example
					className="!block"
					code={`<PageHeader
	title="Storage credits"
	description="Fund permanent storage for your posts."
	actions={<Button>Top up</Button>}
/>`}
				>
					<SablePageHeader
						titleAs="h2"
						title="Storage credits"
						description="Fund permanent storage for your posts."
						actions={<Button>Top up</Button>}
					/>
				</Example>
			</Section>

			<Section
				title="With a back button"
				description="For pages you drill into. Keep the back button quiet."
			>
				<Example
					className="!block"
					code={`<PageHeader
	back={
		<Button size="icon" variant="ghost" aria-label="Back">
			<Icon name="chevron-left" />
		</Button>
	}
	title="Project details"
	description="Q3 planning, shared with 12 people."
	actions={<Button variant="outline">Share</Button>}
/>`}
				>
					<SablePageHeader
						titleAs="h2"
						back={
							<Button size="icon" variant="ghost" aria-label="Back">
								<Icon name="chevron-left" />
							</Button>
						}
						title="Project details"
						description="Q3 planning, shared with 12 people."
						actions={<Button variant="outline">Share</Button>}
					/>
				</Example>
			</Section>

			<Section
				title="Sections below the title"
				description="PageHeader holds the page's one h1. Each section under it takes a Section Header, an h2 on a smaller tier."
			>
				<Example
					className="!block"
					code={`<Page as="main" max="content">
	<PageHeader title="Library" actions={<Button>Import</Button>} />
	<section aria-labelledby="recent" className="flex flex-col gap-4">
		<SectionHeader
			titleId="recent"
			title="Recently played"
			actions={<Button variant="ghost" size="sm">View all</Button>}
		/>
		…
	</section>
</Page>`}
				>
					<div className="flex flex-col gap-4">
						<SablePageHeader titleAs="h2" title="Library" actions={<Button>Import</Button>} />
						<SectionHeader
							titleAs="h3"
								title="Recently played"
							actions={
								<Button variant="ghost" size="sm" render={<a href={hrefFor("section-header")} />}>
									View all
								</Button>
							}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Medium is for product pages. Large sets a display-size title over a larger description, for an editorial or marketing page."
			>
				<Example
					className="!block"
					code={`<PageHeader
	title="Invoices"
	description="Every charge on this account."
	actions={<Button>Export</Button>}
/>

<PageHeader
	size="lg"
	title="Field notes"
	description="Essays on making things slowly, from a studio by the sea."
	actions={<Button variant="outline">Subscribe</Button>}
/>`}
				>
					<div className="flex flex-col gap-8">
						<SablePageHeader
							titleAs="h2"
							title="Invoices"
							description="Every charge on this account."
							actions={<Button>Export</Button>}
						/>
						<SablePageHeader
							titleAs="h2"
							size="lg"
							title="Field notes"
							description="Essays on making things slowly, from a studio by the sea."
							actions={<Button variant="outline">Subscribe</Button>}
						/>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={pageHeaderMeta} />
		</>
	)
}
