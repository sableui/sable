import { PlayingIndicator, playingIndicatorMeta } from "@sableui/react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

export function PlayingIndicatorPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Playing Indicator" lede={ledeFor(playingIndicatorMeta)} />

			<Section title="Playing and paused" description="The size and colour come from the text around it.">
				<Example
					code={`<span className="flex items-center gap-2 text-title-sm"><PlayingIndicator />Low tide, high noon</span>
<span className="flex items-center gap-2 text-title-sm"><PlayingIndicator playing={false} />Harbor lights</span>
<PlayingIndicator label="Playing now" className="text-4xl" />`}
				>
					<div className="flex flex-wrap items-center gap-8">
						<span className="flex items-center gap-2 text-title-sm">
							<PlayingIndicator />
							Low tide, high noon
						</span>
						<span className="flex items-center gap-2 text-title-sm">
							<PlayingIndicator playing={false} />
							Harbor lights
						</span>
						<PlayingIndicator label="Playing now" className="text-4xl" />
					</div>
				</Example>
			</Section>

			<MetaFooter meta={playingIndicatorMeta} />
		</>
	)
}
