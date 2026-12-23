import { Knob, knobMeta } from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

const short = (v: number) => (v === 0 ? "C" : `${v < 0 ? "L" : "R"}${Math.abs(v)}`)
const spoken = (v: number) => (v === 0 ? "Centre" : `${Math.abs(v)} percent ${v < 0 ? "left" : "right"}`)

function Pan() {
	const [pan, setPan] = useState(-30)
	return (
		<Knob
			label="Pan"
			bipolar
			min={-100}
			max={100}
			value={pan}
			defaultValue={0}
			onValueChange={setPan}
			formatValue={short}
			valueText={spoken}
		/>
	)
}

export function KnobPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Knob" lede={ledeFor(knobMeta)} />

			<Section
				title="Volume"
				description="Drag up and down, or start sideways on the rim and follow the dial round. Hold Shift for fine control. Double-click or press Delete to go back to the default. The wheel works once it has focus."
			>
				<Example code={'<Knob label="Volume" defaultValue={70} ticks={11} formatValue={(v) => `${v}%`} />'}>
					<Knob label="Volume" defaultValue={70} ticks={11} formatValue={(v) => `${v}%`} />
				</Example>
			</Section>

			<Section title="From the centre" description="Bipolar fills from zero, for pan, balance, or a boost and cut.">
				<Example
					code={`<Knob label="Pan" bipolar min={-100} max={100} value={pan} defaultValue={0} onValueChange={setPan}
  formatValue={short} valueText={spoken} />
<Knob label="Gain" bipolar min={-24} max={6} step={0.5} defaultValue={0} formatValue={(v) => \`\${v} dB\`} />`}
				>
					<div className="flex gap-8">
						<Pan />
						<Knob label="Gain" bipolar min={-24} max={6} step={0.5} defaultValue={0} formatValue={(v) => `${v} dB`} />
					</div>
				</Example>
			</Section>

			<Section title="Sizes" description="Small for a dense channel strip, large for the one that matters.">
				<Example
					code={`<Knob size="sm" label="Low" defaultValue={30} />
<Knob size="md" label="Mid" defaultValue={50} />
<Knob size="lg" label="High" defaultValue={65} />`}
				>
					<div className="flex items-end gap-8">
						<Knob size="sm" label="Low" defaultValue={30} />
						<Knob size="md" label="Mid" defaultValue={50} />
						<Knob size="lg" label="High" defaultValue={65} />
					</div>
				</Example>
			</Section>

			<Section title="Disabled and read-only" description="A read-only knob can still be focused and read.">
				<Example
					code={`<Knob label="Disabled" defaultValue={40} disabled />
<Knob label="Read-only" defaultValue={40} readOnly />`}
				>
					<div className="flex gap-8">
						<Knob label="Disabled" defaultValue={40} disabled />
						<Knob label="Read-only" defaultValue={40} readOnly />
					</div>
				</Example>
			</Section>

			<Section
				title="Draw your own"
				description="Pass render to draw the dial. Spread props on the element that is the control and turn your drawing by angle; the drag, keys, wheel, reset and spoken value stay the same."
			>
				<Example
					code={`<Knob
  label="Threshold"
  defaultValue={40}
  render={({ angle, props }) => (
    <div {...props} className="flex size-16 justify-center rounded-full border border-border bg-card">
      <span className="h-full" style={{ rotate: \`\${angle}deg\` }}>
        <span className="block h-1/2 w-0.5 bg-foreground" />
      </span>
    </div>
  )}
/>`}
				>
					<Knob
						label="Threshold"
						defaultValue={40}
						render={({ angle, props }) => (
							<div
								{...props}
								className="flex size-16 cursor-grab justify-center rounded-full border border-border bg-card motion-interactive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
							>
								<span className="h-full" style={{ rotate: `${angle}deg` }}>
									<span className="block h-1/2 w-0.5 bg-foreground" />
								</span>
							</div>
						)}
					/>
				</Example>
			</Section>

			<MetaFooter meta={knobMeta} />
		</>
	)
}
