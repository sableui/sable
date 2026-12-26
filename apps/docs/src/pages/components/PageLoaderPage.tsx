import { PageLoader, pageLoaderMeta } from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function PageLoaderPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Page Loader"
				lede={ledeFor(pageLoaderMeta)}
			/>

			<Section title="Basic" description="Covers the whole screen by default. Here it fills a frame.">
				<Example flush className="h-72 overflow-hidden">
					<PageLoader fullscreen={false} label="Loading Studio" />
				</Example>
			</Section>

			<Section title="Custom mark" description="Your logo replaces the default mark.">
				<Example flush className="h-72 overflow-hidden">
					<PageLoader fullscreen={false} label="Loading Studio">
						<span aria-hidden className="block size-12 rounded-xl bg-primary" />
					</PageLoader>
				</Example>
			</Section>

			<Section title="Without the bar">
				<Example flush className="h-72 overflow-hidden">
					<PageLoader fullscreen={false} hideBar label="Loading Studio" />
				</Example>
			</Section>

			<MetaFooter meta={pageLoaderMeta} />
		</>
	)
}
