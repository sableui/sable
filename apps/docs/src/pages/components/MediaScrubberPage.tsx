import { MediaImage, MediaScrubber, mediaScrubberMeta } from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

function Episode() {
	const [position, setPosition] = useState(1840)
	return (
		<MediaScrubber
			position={position}
			duration={4210}
			buffered={2400}
			endTime="total"
			step={15}
			largeStep={60}
			onSeek={setPosition}
			className="max-w-xl"
		/>
	)
}

function Track() {
	const [position, setPosition] = useState(84)
	return <MediaScrubber position={position} duration={220} buffered={150} onSeek={setPosition} className="max-w-xl" />
}

function Rail() {
	const [position, setPosition] = useState(60)
	return (
		<div className="w-full max-w-60">
			<div className="aspect-square overflow-hidden rounded-md">
				<MediaImage seed="Kite Season" />
			</div>
			<MediaScrubber size="sm" position={position} duration={241} onSeek={setPosition} />
		</div>
	)
}

export function MediaScrubberPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Media Scrubber" lede={ledeFor(mediaScrubberMeta)} />

			<Section
				title="A track"
				description="Drag it, or focus it and use the arrow keys (5 seconds), Page Up and Page Down (30), Home and End. Point at the bar to see the time there."
			>
				<Example code={"<MediaScrubber position={position} duration={220} buffered={150} onSeek={setPosition} />"}>
					<Track />
				</Example>
			</Section>

			<Section
				title="A long episode"
				description="Hours appear in every time once the whole is an hour long, so nothing changes width as it plays. Steps suit the length."
			>
				<Example
					code={'<MediaScrubber position={position} duration={4210} endTime="total" step={15} largeStep={60} onSeek={setPosition} />'}
				>
					<Episode />
				</Example>
			</Section>

			<Section title="The rail alone" description="The small size, for a compact player that shows the time elsewhere or not at all.">
				<Example code={'<MediaScrubber size="sm" position={position} duration={241} onSeek={setPosition} />'}>
					<Rail />
				</Example>
			</Section>

			<MetaFooter meta={mediaScrubberMeta} />
		</>
	)
}
