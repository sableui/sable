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
			<p className="text-mono-sm text-muted-foreground mt-3">
				[{range[0]}, {range[1]}]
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
				<SliderValue className="text-mono-sm text-foreground" />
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
				title="Single value"
				description="Drag the thumb, click the track, or use the arrow keys."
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
				<Example code='<Slider defaultValue={40} min={0} max={100} step={10} aria-label="Stepped" />'>
					<div className="w-full max-w-sm">
						<Slider
							defaultValue={40}
							min={0}
							max={100}
							step={10}
							aria-label="Stepped"
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Disabled"
				description="Dimmed and can't be moved."
			>
				<Example code='<Slider defaultValue={30} disabled aria-label="Disabled" />'>
					<div className="w-full max-w-sm">
						<Slider defaultValue={30} disabled aria-label="Disabled" />
					</div>
				</Example>
			</Section>

			<Section
				title="With a value readout"
				description="A field label above, and the live number beside the track."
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
    <SliderValue className="text-mono-sm text-foreground" />
  </SliderRoot>
</Field>`}
				>
					<ValueReadoutSlider />
				</Example>
			</Section>

			<Section
				title="Vertical"
				description="Give it a height; the track runs bottom to top."
			>
				<Example code={`<div className="h-40">
  <Slider orientation="vertical" defaultValue={40} aria-label="Level" />
</div>`}>
					<div className="h-40">
						<Slider orientation="vertical" defaultValue={40} aria-label="Level" />
					</div>
				</Example>
			</Section>

			<Section
				title="The thumb at rest"
				description="The thumb stays small until you hover, focus or drag it, so a stack of sliders stays quiet."
			>
				<Example code='<Slider defaultValue={50} aria-label="Volume" />'>
					<div className="flex w-full max-w-sm flex-col gap-5">
						<Slider defaultValue={25} aria-label="Rest and hover A" />
						<Slider defaultValue={50} aria-label="Rest and hover B" />
						<Slider defaultValue={75} aria-label="Rest and hover C" />
					</div>
				</Example>
			</Section>

			<Section
				title="Draw your own"
				description="When the control is not a bar, you draw it and useRange supplies the rest: the role, spoken value, keys, pointer, touch and focus. This needle is set by its angle around the pivot."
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
