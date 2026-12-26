import { Button, EmptyState, Icon, emptyStateMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function EmptyStatePage() {
	return (
		<>
			<PageHeader
				title="Empty state"
				lede={ledeFor(emptyStateMeta)}
			/>

			<ComponentPlayground meta={emptyStateMeta} />

			<Section
				title="With icon and action"
				description="Say what's empty, then offer the next step."
			>
				<Example>
					<EmptyState
						icon={<Icon name="image-stack" />}
						title="No posts yet"
						description="Posts you publish show up here."
						action={<Button>New post</Button>}
					/>
				</Example>
			</Section>

			<Section title="Title only">
				<Example>
					<EmptyState title="Nothing here yet" />
				</Example>
			</Section>

			<Section
				title="Page-level error"
				description='Set tone="destructive" to announce it, size="lg" to make the title a heading, and code to show the error figure.'
			>
				<Example
					code={`<EmptyState tone="destructive" size="lg" code="404" title="Page not found"
  description="The page you are looking for has moved or never existed."
  action={<Button>Go home</Button>} />`}
				>
					<EmptyState
						tone="destructive"
						size="lg"
						code="404"
						title="Page not found"
						description="The page you are looking for has moved or never existed."
						action={<Button>Go home</Button>}
					/>
				</Example>
			</Section>

			<Section title="Error card" description='Use surface="card" for a block that failed to load within a page.'>
				<Example
					code={`<EmptyState tone="destructive" surface="card" title="Could not load this project"
  description="Check your connection and try again."
  action={<Button variant="secondary">Retry</Button>} />`}
				>
					<EmptyState
						tone="destructive"
						surface="card"
						className="max-w-sm"
						title="Could not load this project"
						description="Check your connection and try again."
						action={<Button variant="secondary">Retry</Button>}
					/>
				</Example>
			</Section>

			<MetaFooter meta={emptyStateMeta} />
		</>
	)
}
