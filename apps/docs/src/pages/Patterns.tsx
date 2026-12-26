import { Grid } from "@sableui/react"
import patterns from "../generated/catalog-patterns.json"
import { PageHeader } from "../components/docs-ui"
import { PreviewCard } from "../components/PreviewCard"

interface PatternItem {
	name: string
	path: string
	summary: string
}

const items = patterns as PatternItem[]

/** patterns/dashboard-page.tsx → dashboard-page */
function slugOf(item: PatternItem): string {
	return item.path.replace(/^patterns\//, "").replace(/\.tsx$/, "")
}

/** DashboardPage → "Dashboard", ListDetailPage → "List detail", ChatPanel → "Chat panel" */
function titleOf(item: PatternItem): string {
	const words = item.name
		.replace(/Page$/, "")
		.split(/(?=[A-Z])/)
		.map((w) => w.toLowerCase())
	const title = words.join(" ")
	return title.charAt(0).toUpperCase() + title.slice(1)
}

/**
 * Captions for the shells whose catalog summary opens in the library's own
 * terms. Anything not listed keeps its summary's opening clause.
 */
const CAPTIONS: Record<string, string> = {
	BrandLandingPage: "Landing page led by the brand",
	ChatPanel: "Full-height conversation",
	DashboardPage: "App home with charts and a working list",
	FlowPage: "Task with several steps",
	LandingPage: "Landing page for a developer product",
	TrackerPage: "Issue tracker with a details panel",
}

/** The summary's opening clause: "Centered auth card: a form-width…" → "Centered auth card" */
function captionOf(item: PatternItem): string {
	if (CAPTIONS[item.name]) return CAPTIONS[item.name]
	const clause = item.summary.split(/: | — /)[0].replace(/\.$/, "")
	return clause.charAt(0).toUpperCase() + clause.slice(1)
}

export function PatternsPage() {
	return (
		<>
			<PageHeader
				title="Page shells"
				lede="Ready-made layouts for common pages. Open one to see it full size."
			/>

			<Grid cols={{ base: 1, sm: 2 }} gap={[5, 3]}>
				{items.map((item) => (
					<PreviewCard
						key={item.name}
						href={`/preview/${slugOf(item)}`}
						title={titleOf(item)}
						caption={captionOf(item)}
					/>
				))}
			</Grid>
		</>
	)
}
