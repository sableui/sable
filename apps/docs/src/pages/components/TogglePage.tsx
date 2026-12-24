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

const COLOURS = [
	{ value: "", name: "Factory white", price: "Included", swatch: "bg-neutral-100" },
	{ value: "sea", name: "Sea blue", price: "$400", swatch: "bg-blue-500" },
	{ value: "moss", name: "Moss", price: "$400", swatch: "bg-green-700" },
	{ value: "ember", name: "Ember red", price: "$650", swatch: "bg-red-600" },
]

function PreviewDemo() {
	const [colour, setColour] = useState("")
	const [trying, setTrying] = useState<string | null>(null)
	const shown = COLOURS.find((c) => c.value === (trying ?? colour)) ?? COLOURS[0]
	return (
		<div className="grid w-full max-w-xl items-center gap-6 sm:grid-cols-2">
			<div className={`grid aspect-video place-items-center rounded-lg border border-border ${shown.swatch}`}>
				<span className="sable-floating rounded-full px-3 py-1 text-label-md">{shown.name}</span>
			</div>
			<ToggleGroup
				appearance="list"
				aria-label="Colour"
				value={[colour]}
				onValueChange={([next]) => setColour(next)}
				onHighlightChange={setTrying}
			>
				{COLOURS.map((c) => (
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

			<Section
				title="Standalone"
				description="A button that stays pressed until pressed again."
			>
				<Example>
					<Toggle aria-label="Mute notifications">Mute</Toggle>
					<Toggle defaultPressed aria-label="Pin to top">
						Pinned
					</Toggle>
					<Toggle disabled aria-label="Archive">
						Archive
					</Toggle>
				</Example>
			</Section>

			<Section
				title="Single-select group"
				description="Only one can be pressed at a time, like a view switch."
			>
				<Example
					code={`<ToggleGroup defaultValue={["grid"]}>
	<Toggle value="grid" aria-label="Grid view">
		<Icon name="grid" />
	</Toggle>
	<Toggle value="list" aria-label="List view">
		<Icon name="list" />
	</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup defaultValue={["grid"]}>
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
				title="Segmented"
				description="The same single-select group drawn as one capsule, for a view switch."
			>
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
				description="One fill glides to the pressed option and stretches to its label. motion=&quot;subtle&quot; lands it in place instead."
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

			<Section
				title="List"
				description="One option per line with a count or value at its end: a filter, a map's legend. The names wrap and the figures line up. Up and Down move through it."
			>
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
				description="onHighlightChange reports the option under the pointer or reached with the arrow keys, and null when there is none. Show the highlighted option, or else the chosen one, and leaving the list or pressing Escape puts the choice back by itself. The first option's value is an empty string, which is a value like any other."
			>
				<Example
					code={`const [colour, setColour] = useState("")
const [trying, setTrying] = useState<string | null>(null)

<CarPicture colour={trying ?? colour} />
<ToggleGroup
	appearance="list"
	aria-label="Colour"
	value={[colour]}
	onValueChange={([next]) => setColour(next)}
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
				description="variant=&quot;floating&quot; puts the group on the theme's floating material, solid or glass, and shows the pressed option in its two colours reversed, so it stands out whatever the picture is."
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

			<Section
				title="Multi-select group"
				description="Several can be pressed at once, like formatting buttons."
			>
				<Example
					code={`<ToggleGroup multiple defaultValue={["bold"]}>
	<Toggle value="bold">Bold</Toggle>
	<Toggle value="italic">Italic</Toggle>
	<Toggle value="underline">Underline</Toggle>
</ToggleGroup>`}
				>
					<ToggleGroup multiple defaultValue={["bold"]}>
						<Toggle value="bold">Bold</Toggle>
						<Toggle value="italic">Italic</Toggle>
						<Toggle value="underline">Underline</Toggle>
					</ToggleGroup>
				</Example>
			</Section>

			<MetaFooter meta={toggleMeta} />
		</>
	)
}
