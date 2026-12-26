import {
	Panel,
	PanelSection,
	PropertyPair,
	PropertyRow,
	ScrubField,
	scrubFieldMeta,
} from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

function ScrubFieldDemo() {
	const [size, setSize] = useState(32)
	const [displacement, setDisplacement] = useState(60)
	const [x, setX] = useState(4)
	const [y, setY] = useState(0)

	return (
		<Panel
			label="Block displacement properties"
			width={260}
			scroll={false}
			data-density="compact"
			className="overflow-hidden rounded-lg"
		>
			<PanelSection title="Block displacement" className="border-t-0">
				{/* No glyph fits "block size", so the property name is the handle. */}
				<PropertyRow
					label="Block size"
					scrub={{
						value: size,
						onValueChange: setSize,
						min: 2,
						max: 256,
					}}
				>
					<ScrubField
						label="Block size"
						value={size}
						onValueChange={setSize}
						min={2}
						max={256}
						suffix="px"
					/>
				</PropertyRow>
				<PropertyRow
					label="Displacement"
					scrub={{
						value: displacement,
						onValueChange: setDisplacement,
						min: 0,
						max: 400,
					}}
				>
					<ScrubField
						label="Displacement"
						value={displacement}
						onValueChange={setDisplacement}
						min={0}
						max={400}
						suffix="px"
					/>
				</PropertyRow>
				<PropertyPair labels={["Offset X", "Offset Y"]}>
					<ScrubField
						label="Offset X"
						prefix="X"
						value={x}
						onValueChange={setX}
						min={-64}
						max={64}
					/>
					<ScrubField
						label="Offset Y"
						prefix="Y"
						value={y}
						onValueChange={setY}
						min={-64}
						max={64}
					/>
				</PropertyPair>
			</PanelSection>
		</Panel>
	)
}

export function ScrubFieldPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Scrub Field" lede={ledeFor(scrubFieldMeta)} />

			<Section
				title="Basic"
				description="Drag the label or prefix to change the value, or click the number and type."
			>
				<Example className="bg-canvas">
					<ScrubFieldDemo />
				</Example>
			</Section>

			<MetaFooter meta={scrubFieldMeta} />
		</>
	)
}
