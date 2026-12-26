import { Grid, Icon, Toggle, ToggleGroup, toggleMeta } from "@sableui/react"
import { useState } from "react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const COLORS = [
	{ value: "", name: "Factory white", price: "Included", swatch: "bg-neutral-100" },
	{ value: "sea", name: "Sea blue", price: "$400", swatch: "bg-blue-500" },
	{ value: "moss", name: "Moss", price: "$400", swatch: "bg-green-700" },
	{ value: "ember", name: "Ember red", price: "$650", swatch: "bg-red-600" },
]

function PreviewDemo() {
	const [color, setColor] = useState("")
	const [trying, setTrying] = useState<string | null>(null)
	const shown = COLORS.find((c) => c.value === (trying ?? color)) ?? COLORS[0]
	return (
		<div className="grid w-full max-w-xl items-center gap-6 sm:grid-cols-2">
			<div className={`grid aspect-video place-items-center rounded-lg border border-border ${shown.swatch}`}>
				<span className="sable-floating rounded-full px-3 py-1 text-label-md">{shown.name}</span>
			</div>
			<ToggleGroup
				appearance="list"
				aria-label="Color"
				value={[color]}
				onValueChange={([next]) => setColor(next)}
				onHighlightChange={setTrying}
			>
				{COLORS.map((c) => (
					<Toggle key={c.name} value={c.value} trailing={c.price} leading={<span aria-hidden className={`size-4 shrink-0 rounded-full border border-border ${c.swatch}`} />}>
						{c.name}
					</Toggle>
				))}
			</ToggleGroup>
		</div>
	)
}

export function TogglePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Toggle" lede={ledeFor(toggleMeta)} />

			<ComponentPlayground meta={toggleMeta} />

			<Section title="Basic" description="A button that stays pressed until pressed again.">
				<Example>
					<Toggle>Mute</Toggle>
					<Toggle defaultPressed>Pin</Toggle>
					<Toggle disabled>
						Archive
					</Toggle>
				</Example>
			</Section>

			<Section title="Single-select group" description="Only one can be pressed at a time.">
				<Example
					code={`<ToggleGroup defaultValue={["grid"]} aria-label="View">
	<Toggle value="grid" aria-label="Grid view">
		<Icon name="grid" />
	</Toggle>
	<Toggle value="list" aria-label="List view">
		<Icon name="list" />
	</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup defaultValue={["grid"]} aria-label="View">
						<Toggle value="grid" aria-label="Grid view">
							<Icon name="grid" className="text-base" />
						</Toggle>
						<Toggle value="list" aria-label="List view">
							<Icon name="list" className="text-base" />
						</Toggle>
					</ToggleGroup>
				</Example>
			</Section>

			<Section
				title="Multi-select group"
				description="Several can be pressed at once, like formatting buttons."
			>
				<Example
					code={`<ToggleGroup multiple defaultValue={["bold"]} aria-label="Text style">
	<Toggle value="bold">Bold</Toggle>
	<Toggle value="italic">Italic</Toggle>
	<Toggle value="underline">Underline</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup multiple defaultValue={["bold"]} aria-label="Text style">
						<Toggle value="bold">Bold</Toggle>
						<Toggle value="italic">Italic</Toggle>
						<Toggle value="underline">Underline</Toggle>
					</ToggleGroup>
				</Example>
			</Section>

			<Section title="Segmented" description="The same group drawn as one capsule, for a view switch.">
				<Example
					code={`<ToggleGroup appearance="segmented" defaultValue={["grid"]} aria-label="View">
	<Toggle value="grid" aria-label="Grid view">
		<Icon name="grid" />
	</Toggle>
	<Toggle value="list" aria-label="List view">
		<Icon name="list" />
	</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup appearance="segmented" defaultValue={["grid"]} aria-label="View">
						<Toggle value="grid" aria-label="Grid view">
							<Icon name="grid" />
						</Toggle>
						<Toggle value="list" aria-label="List view">
							<Icon name="list" />
						</Toggle>
					</ToggleGroup>
				</Example>
			</Section>

			<Section
				title="Segmented with labels"
				description="One fill glides to the pressed option. The second group lands it in place with subtle motion."
			>
				<Example
					code={`<ToggleGroup appearance="segmented" defaultValue={["week"]} aria-label="Range">
	<Toggle value="day">Day</Toggle>
	<Toggle value="week">Week</Toggle>
	<Toggle value="month">Month</Toggle>
</ToggleGroup>
<ToggleGroup appearance="segmented" motion="subtle" defaultValue={["week"]} aria-label="Range, subtle motion">
	<Toggle value="day">Day</Toggle>
	<Toggle value="week">Week</Toggle>
	<Toggle value="month">Month</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup appearance="segmented" defaultValue={["week"]} aria-label="Range">
						<Toggle value="day">Day</Toggle>
						<Toggle value="week">Week</Toggle>
						<Toggle value="month">Month</Toggle>
					</ToggleGroup>
					<ToggleGroup
						appearance="segmented"
						motion="subtle"
						defaultValue={["week"]}
						aria-label="Range, subtle motion"
					>
						<Toggle value="day">Day</Toggle>
						<Toggle value="week">Week</Toggle>
						<Toggle value="month">Month</Toggle>
					</ToggleGroup>
				</Example>
			</Section>

			<Section title="List" description="One option per line, with a count or a value at its end.">
				<Example
					code={`<ToggleGroup appearance="list" multiple defaultValue={["food", "shops"]} aria-label="Shown on the map">
	<Toggle value="food" leading={<Icon name="heart" />} trailing="128">Food and drink</Toggle>
	<Toggle value="shops" leading={<Icon name="book" />} trailing="64">Shops</Toggle>
	<Toggle value="saved" leading={<Icon name="star" />} trailing="9">Saved places</Toggle>
</ToggleGroup>`}
				>
					<div className="w-full max-w-72">
						<ToggleGroup appearance="list" multiple defaultValue={["food", "shops"]} aria-label="Shown on the map">
							<Toggle value="food" leading={<Icon name="heart" />} trailing="128">Food and drink</Toggle>
							<Toggle value="shops" leading={<Icon name="book" />} trailing="64">Shops</Toggle>
							<Toggle value="saved" leading={<Icon name="star" />} trailing="9">Saved places</Toggle>
						</ToggleGroup>
					</div>
				</Example>
			</Section>

			<Section
				title="Preview, then choose"
				description="Use onHighlightChange to preview the option under the pointer or the arrow keys. Leaving the list or pressing Escape puts the choice back."
			>
				<Example
					code={`const [color, setColor] = useState("")
const [trying, setTrying] = useState<string | null>(null)

<CarPicture color={trying ?? color} />
<ToggleGroup
	appearance="list"
	aria-label="Color"
	value={[color]}
	onValueChange={([next]) => setColor(next)}
	onHighlightChange={setTrying}
>
	<Toggle value="" trailing="Included">Factory white</Toggle>
	<Toggle value="sea" trailing="$400">Sea blue</Toggle>
</ToggleGroup>`}
				>
					<PreviewDemo />
				</Example>
			</Section>

			<Section
				id="floating"
				title="Over a picture"
				description="The floating variant uses the theme's floating material, solid or glass, so the group stays readable on any picture."
			>
				<Example
					flush
					code={`<div data-floating="glass">
	<ToggleGroup variant="floating" appearance="segmented" size="md" defaultValue={["map"]} aria-label="View">…</ToggleGroup>
	<ToggleGroup variant="floating" appearance="list" multiple defaultValue={["trails"]} aria-label="Shown on the map">…</ToggleGroup>
</div>`}
				>
					<Grid cols={{ base: 1, sm: 2 }} gap={0} className="w-full">
						{(["solid", "glass"] as const).map((material) => (
							<div key={material} data-floating={material} className="relative grid min-h-96 content-between justify-items-start gap-4 p-4">
								<img src="/media/photos/ridge-first-light.jpg" alt="" className="absolute inset-0 size-full object-cover" />
								<ToggleGroup variant="floating" appearance="segmented" size="md" defaultValue={["map"]} aria-label="View">
									<Toggle value="map">Map</Toggle>
									<Toggle value="photo">Photo</Toggle>
									<Toggle value="relief">Relief</Toggle>
								</ToggleGroup>
								<ToggleGroup variant="floating" appearance="list" size="sm" multiple defaultValue={["trails"]} aria-label="Shown on the map" className="max-w-60">
									<Toggle value="trails" trailing="42">Trails</Toggle>
									<Toggle value="huts" trailing="7">Huts</Toggle>
									<Toggle value="water" trailing="18">Water</Toggle>
								</ToggleGroup>
							</div>
						))}
					</Grid>
				</Example>
			</Section>

			<MetaFooter meta={toggleMeta} />
		</>
	)
}
