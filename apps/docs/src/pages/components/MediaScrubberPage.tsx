import { angularRange, formatMediaTime, MediaImage, MediaScrubber, mediaScrubberMeta } from "@sableui/react"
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

function Ring() {
	const [position, setPosition] = useState(84)
	return (
		<div className="flex w-full max-w-xs flex-col items-center gap-4">
			<MediaScrubber
				position={position}
				duration={220}
				onSeek={setPosition}
				map={angularRange({ from: 0, to: 360 })}
				className="w-auto"
				render={({ fraction, position: at, props }) => (
					<div
						{...props}
						data-drawn-seek
						className="relative flex size-32 cursor-pointer items-center justify-center rounded-full motion-interactive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
					>
						<svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full" fill="none" strokeWidth={6}>
							<circle cx={50} cy={50} r={44} className="stroke-secondary" />
							<circle
								cx={50}
								cy={50}
								r={44}
								pathLength={1}
								strokeDasharray={`${fraction} 1`}
								transform="rotate(-90 50 50)"
								className="stroke-primary"
							/>
						</svg>
						<span className="text-num-sm">{formatMediaTime(at, 220)}</span>
					</div>
				)}
			/>
			<MediaScrubber size="sm" position={position} duration={220} onSeek={setPosition} />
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

			<Section
				title="Draw your own"
				description="Pass render to draw the seek control and map to say how a pointer reads on it. Spoken time, the 5 and 30 second steps, one seek per drag and focus stay the same. Keep an ordinary bar within reach."
			>
				<Example
					code={`<MediaScrubber
  position={position}
  duration={220}
  onSeek={setPosition}
  map={angularRange({ from: 0, to: 360 })}
  render={({ fraction, props }) => (
    <div {...props} className="relative size-32 rounded-full …">
      <svg viewBox="0 0 100 100" aria-hidden fill="none" strokeWidth={6}>
        <circle cx={50} cy={50} r={44} className="stroke-secondary" />
        <circle cx={50} cy={50} r={44} pathLength={1} strokeDasharray={\`\${fraction} 1\`} transform="rotate(-90 50 50)" className="stroke-primary" />
      </svg>
    </div>
  )}
/>
<MediaScrubber size="sm" position={position} duration={220} onSeek={setPosition} />`}
				>
					<Ring />
				</Example>
			</Section>

			<MetaFooter meta={mediaScrubberMeta} />
		</>
	)
}
