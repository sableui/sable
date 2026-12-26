import {
	MediaImage,
	StatusBar,
	StatusBarGroup,
	statusBarMeta,
	StatusBarSeparator,
} from "@sableui/react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

function StatusBarDemo() {
	return (
		<div data-density="compact" className="overflow-hidden bg-panel">
			{/* A stand-in for the canvas, not WorkspaceCanvas: that renders the page's
			    <main id="main-content">, and this demo already sits inside one. */}
			<div className="grid h-48 place-items-center bg-canvas">
				<MediaImage seed="Field notes" className="size-32 rounded-md" />
			</div>
			<StatusBar>
				<span className="text-ui-num">2000 × 1500</span>
				<StatusBarSeparator />
				<span>3 layers</span>
				<StatusBarSeparator />
				<span>2 effects</span>
				<StatusBarGroup align="end">
					<span>Saved</span>
				</StatusBarGroup>
			</StatusBar>
		</div>
	)
}

export function StatusBarPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Status Bar" lede={ledeFor(statusBarMeta)} />

			<Section
				title="Basic"
				description="Quiet facts about the document, like size, counts and save state."
			>
				<Example flush className="overflow-hidden">
					<StatusBarDemo />
				</Example>
			</Section>

			<MetaFooter meta={statusBarMeta} />
		</>
	)
}
