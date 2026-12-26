import {
	angularRange,
	Field,
	Slider,
	SliderControl,
	SliderIndicator,
	sliderMeta,
	SliderRoot,
	SliderThumb,
	SliderTrack,
	SliderValue,
	useRange,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

function RangeSlider() {
	const [range, setRange] = useState<number[]>([20, 60])
	return (
		<div className="w-full max-w-sm">
			<Slider value={range} onValueChange={(v) => setRange(v as number[])} aria-label="Price range" />
			<p className="mt-3 text-num-sm text-muted-foreground">
				${range[0]} to ${range[1]}
			</p>
		</div>
	)
}

function ValueReadoutSlider() {
	return (
		<Field label="Brightness" className="w-full max-w-sm">
			<SliderRoot defaultValue={35} className="flex items-center gap-3">
				<SliderControl>
					<SliderTrack>
						<SliderIndicator />
						<SliderThumb />
					</SliderTrack>
				</SliderControl>
				<SliderValue className="text-num-sm text-foreground" />
			</SliderRoot>
		</Field>
	)
}

function Threshold() {
	const [value, setValue] = useState(40)
	const range = useRange({
		label: "Threshold",
		value,
		onValueChange: setValue,
		valueText: (v) => `${v} percent`,
		map: angularRange({ from: -60, to: 60, pivot: { x: 0.5, y: 1 } }),
	})
	return (
		<div className="flex w-48 flex-col items-center gap-4">
			<div
				{...range.controlProps}
				className="relative h-24 w-48 cursor-pointer overflow-hidden rounded-t-full border border-border bg-card motion-interactive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
			>
				<span
					className="absolute bottom-0 left-1/2 -ml-px h-20 w-0.5 origin-bottom bg-primary"
					style={{ rotate: `${-60 + range.fraction * 120}deg` }}
				/>
			</div>
			<Slider value={value} onValueChange={setValue} aria-label="Threshold" />
		</div>
	)
}

export function SliderPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Slider" lede={ledeFor(sliderMeta)} />

			<Section
				title="Basic"
				description="Drag the thumb, click the track, or use the arrow keys. The thumb stays small until you reach for it."
			>
				<Example code='<Slider defaultValue={50} aria-label="Volume" />'>
					<div className="w-full max-w-sm">
						<Slider defaultValue={50} aria-label="Volume" />
					</div>
				</Example>
			</Section>

			<Section
				title="Range"
				description="Two thumbs pick a low and a high value."
			>
				<Example code={`const [range, setRange] = useState([20, 60])\n<Slider value={range} onValueChange={setRange} aria-label="Price range" />`}>
					<RangeSlider />
				</Example>
			</Section>

			<Section
				title="Stepped"
				description="The value snaps to set increments."
			>
				<Example code='<Slider defaultValue={40} min={0} max={100} step={10} aria-label="Zoom" />'>
					<div className="w-full max-w-sm">
						<Slider
							defaultValue={40}
							min={0}
							max={100}
							step={10}
							aria-label="Zoom"
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="With a value readout"
				description="A label above, and the live number beside the track."
			>
				<Example
					code={`<Field label="Brightness" className="w-full max-w-sm">
  <SliderRoot defaultValue={35} className="flex items-center gap-3">
    <SliderControl>
      <SliderTrack>
        <SliderIndicator />
        <SliderThumb />
      </SliderTrack>
    </SliderControl>
    <SliderValue className="text-num-sm text-foreground" />
  </SliderRoot>
</Field>`}
				>
					<ValueReadoutSlider />
				</Example>
			</Section>

			<Section title="Vertical" description="Give it a height. The track runs bottom to top.">
				<Example code={`<div className="h-40">
  <Slider orientation="vertical" defaultValue={40} aria-label="Level" />
</div>`}>
					<div className="h-40">
						<Slider orientation="vertical" defaultValue={40} aria-label="Level" />
					</div>
				</Example>
			</Section>

			<Section title="Disabled">
				<Example code='<Slider defaultValue={30} disabled aria-label="Volume" />'>
					<div className="w-full max-w-sm">
						<Slider defaultValue={30} disabled aria-label="Volume" />
					</div>
				</Example>
			</Section>

			<Section
				title="Draw your own"
				description="Draw any control, and useRange supplies the role, spoken value, keys, pointer and focus."
			>
				<Example
					code={`const range = useRange({
  label: "Threshold",
  value,
  onValueChange: setValue,
  valueText: (v) => \`\${v} percent\`,
  map: angularRange({ from: -60, to: 60, pivot: { x: 0.5, y: 1 } }),
})

<div {...range.controlProps} className="relative h-24 w-48 …">
  <span className="… origin-bottom" style={{ rotate: \`\${-60 + range.fraction * 120}deg\` }} />
</div>
<Slider value={value} onValueChange={setValue} aria-label="Threshold" />`}
				>
					<Threshold />
				</Example>
			</Section>

			<MetaFooter meta={sliderMeta} />
		</>
	)
}
