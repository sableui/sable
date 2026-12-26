import {
	Panel,
	PanelSection,
	PropertyRow,
	ScrubField,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	Slider,
	SliderField,
	sliderFieldMeta,
} from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

function InspectorDemo() {
	const [strength, setStrength] = useState(3)
	const [falloff, setFalloff] = useState(1)
	const [opacity, setOpacity] = useState(100)

	return (
		<Panel
			label="Chromatic aberration properties"
			width={260}
			scroll={false}
			data-density="compact"
			className="overflow-hidden rounded-lg"
		>
			<PanelSection title="Parameters" className="border-t-0">
				<PropertyRow label="Strength">
					<SliderField
						size="xs"
						className="w-36"
						label="Strength"
						suffix="px"
						value={strength}
						min={0}
						max={20}
						onValueChange={setStrength}
					/>
				</PropertyRow>
				<PropertyRow label="Falloff">
					<SliderField
						size="xs"
						className="w-36"
						label="Falloff"
						value={falloff}
						min={0}
						max={2}
						step={0.1}
						onValueChange={setFalloff}
					/>
				</PropertyRow>
				<PropertyRow label="Opacity">
					<SliderField
						size="xs"
						className="w-36"
						label="Opacity"
						suffix="%"
						value={opacity}
						onValueChange={setOpacity}
					/>
				</PropertyRow>
				<PropertyRow label="Blend">
					<Select defaultValue="normal">
						<SelectTrigger size="xs" className="w-36" aria-label="Blend" />
						<SelectContent>
							<SelectItem value="normal">Normal</SelectItem>
							<SelectItem value="multiply">Multiply</SelectItem>
						</SelectContent>
					</Select>
				</PropertyRow>
			</PanelSection>
		</Panel>
	)
}

function PairComparison() {
	const [a, setA] = useState(32)
	const [b, setB] = useState(32)
	return (
		<Panel
			label="Block size, two ways"
			width={260}
			scroll={false}
			data-density="compact"
			className="overflow-hidden rounded-lg"
		>
			<PanelSection title="One control" className="border-t-0">
				<PropertyRow label="Block size">
					<SliderField size="xs" label="Block size" suffix="px" value={a} min={4} max={256} onValueChange={setA} className="w-36" />
				</PropertyRow>
			</PanelSection>
			<PanelSection title="Slider and field">
				<PropertyRow label="Block size">
					<div className="flex w-36 items-center gap-2">
						<Slider value={b} min={4} max={256} onValueChange={setB} aria-label="Block size" className="min-w-0 flex-1" />
						<ScrubField label="Block size" value={b} min={4} max={256} suffix="px" className="w-16 shrink-0" onValueChange={setB} />
					</div>
				</PropertyRow>
			</PanelSection>
		</Panel>
	)
}

export function SliderFieldPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Slider Field" lede={ledeFor(sliderFieldMeta)} />

			<Section
				title="In an inspector"
				description="Press anywhere on a field and drag. Double-click it, or focus it and press Enter, to type a value."
			>
				<Example className="bg-canvas">
					<InspectorDemo />
				</Example>
			</Section>

			<Section
				title="Compared with a slider and a field"
				description="One control gives both the drag and the number the whole row."
			>
				<Example className="bg-canvas">
					<PairComparison />
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Medium in a form, small in a toolbar, extra small in a property grid. A prefix names the value when no label sits beside it."
			>
				<Example code='<SliderField size="sm" label="Opacity" prefix="Opacity" suffix="%" defaultValue={80} className="w-44" />'>
					<div className="flex w-full max-w-sm flex-col gap-3">
						<SliderField label="Opacity" prefix="Opacity" suffix="%" defaultValue={80} />
						<SliderField size="sm" label="Opacity" prefix="Opacity" suffix="%" defaultValue={80} />
						<SliderField size="xs" label="Opacity" prefix="Opacity" suffix="%" defaultValue={80} />
					</div>
				</Example>
			</Section>

			<Section
				title="At the ends"
				description="A short stub of fill stays at the minimum, so an empty field still shows where to take hold."
			>
				<Example code='<SliderField label="Noise" defaultValue={0} />'>
					<div className="flex w-full max-w-sm flex-col gap-3">
						<SliderField label="Noise" defaultValue={0} />
						<SliderField label="Detail" defaultValue={100} />
						<SliderField label="Locked" defaultValue={40} disabled />
					</div>
				</Example>
			</Section>

			<MetaFooter meta={sliderFieldMeta} />
		</>
	)
}
