import {
	Combobox,
	comboboxMeta,
	ComboboxChips,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxVirtualList,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const TAGS = ["Design", "Research", "Engineering", "Marketing", "Product", "Operations"]

const FRUITS = ["Apple", "Banana", "Cherry", "Dragonfruit", "Elderberry", "Fig"]

/** Two thousand rows, grouped — the size at which rendering them all stops being free. */
const CITY_GROUPS = ["North", "South", "East", "West"].map((region) => ({
	value: region,
	items: Array.from({ length: 500 }, (_, index) => ({
		value: `${region}-${index}`,
		label: `${region} district ${index + 1}`,
	})),
}))

export function ComboboxPage() {
	const [tags, setTags] = useState<string[]>(["Design", "Research"])
	const [city, setCity] = useState<{ value: string; label: string } | null>(
		null,
	)

	return (
		<>
			<PageHeader
				title="Combobox"
				lede={ledeFor(comboboxMeta)}
			/>

			<Section
				title="Basic"
				description="Type to filter the list. The chosen option shows a check."
			>
				<Example>
					<div className="w-72">
						<Combobox items={FRUITS}>
							<ComboboxInput aria-label="Fruit" placeholder="Search fruit…" />
							<ComboboxContent>
								<ComboboxEmpty>No fruit matches your search.</ComboboxEmpty>
								<ComboboxList>
									{(item: string) => (
										<ComboboxItem key={item} value={item}>
											{item}
										</ComboboxItem>
									)}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
					</div>
				</Example>
			</Section>

			<Section
				title="Multiple"
				description="Each pick becomes a chip you can remove, and the field grows as chips wrap."
			>
				<Example>
					<div className="w-full max-w-md">
						<Combobox
							multiple
							items={TAGS}
							value={tags}
							onValueChange={setTags}
						>
							<ComboboxChips aria-label="Tags" placeholder="Add tags…" />
							<ComboboxContent>
								<ComboboxEmpty>No matching tags.</ComboboxEmpty>
								<ComboboxList>
									{(item: string) => (
										<ComboboxItem key={item} value={item}>
											{item}
										</ComboboxItem>
									)}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
					</div>
				</Example>
			</Section>

			<Section
				title="Long lists"
				description="Two thousand options in four groups, still quick to scroll and filter."
			>
				<Example>
					<div className="w-72">
						<Combobox
							virtualized
							items={CITY_GROUPS}
							value={city}
							onValueChange={setCity}
						>
							<ComboboxInput aria-label="District" placeholder="Search 2,000 districts…" />
							<ComboboxContent scroll={false}>
								<ComboboxEmpty>No district matches.</ComboboxEmpty>
								<ComboboxVirtualList itemHeight={32}>
									{(item: { label: string }) => item.label}
								</ComboboxVirtualList>
							</ComboboxContent>
						</Combobox>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={comboboxMeta} />
		</>
	)
}
