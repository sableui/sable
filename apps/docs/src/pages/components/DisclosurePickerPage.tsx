import {
	Density,
	DisclosurePicker,
	DisclosurePickerEmpty,
	DisclosurePickerList,
	DisclosurePickerOption,
	DisclosurePickerPanel,
	DisclosurePickerTrigger,
	type ThemeId,
	ThemePreview,
	disclosurePickerMeta,
} from "@sableui/react"
import { useState } from "react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"
import { useTheme } from "../../theme"

const DENSITIES = [
	{ value: "comfortable", label: "Comfortable" },
	{ value: "compact", label: "Compact" },
	{ value: "spacious", label: "Spacious" },
]

const COUNTRIES = [
	"Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "Denmark", "Finland", "France",
	"Germany", "Ireland", "Italy", "Japan", "Mexico", "Norway", "Portugal", "Spain", "Sweden",
]

const BLENDS = ["Normal", "Multiply", "Screen", "Overlay", "Darken", "Lighten"]

function ShortList() {
	const [density, setDensity] = useState("comfortable")
	return (
		<div className="w-full max-w-72">
			<DisclosurePicker>
				<DisclosurePickerTrigger label="Density">{DENSITIES.find((d) => d.value === density)?.label}</DisclosurePickerTrigger>
				<DisclosurePickerPanel>
					<DisclosurePickerList aria-label="Density" value={density} onValueChange={setDensity}>
						{DENSITIES.map((d) => (
							<DisclosurePickerOption key={d.value} value={d.value}>
								{d.label}
							</DisclosurePickerOption>
						))}
					</DisclosurePickerList>
				</DisclosurePickerPanel>
			</DisclosurePicker>
		</div>
	)
}

function LongList() {
	const [country, setCountry] = useState("Canada")
	const [query, setQuery] = useState("")
	const q = query.trim().toLowerCase()
	const shown = COUNTRIES.filter((name) => name.toLowerCase().includes(q))
	return (
		<div className="w-full max-w-72">
			{/* name + value: the country submits with a form, open or closed. */}
			<DisclosurePicker name="country" value={country}>
				<DisclosurePickerTrigger label="Country">{country}</DisclosurePickerTrigger>
				<DisclosurePickerPanel search={{ value: query, onValueChange: setQuery, placeholder: `Search ${COUNTRIES.length} countries` }}>
					{shown.length > 0 ? (
						<DisclosurePickerList aria-label="Country" value={country} onValueChange={setCountry}>
							{shown.map((name) => (
								<DisclosurePickerOption key={name} value={name}>
									{name}
								</DisclosurePickerOption>
							))}
						</DisclosurePickerList>
					) : (
						<DisclosurePickerEmpty>No countries match “{query}”.</DisclosurePickerEmpty>
					)}
				</DisclosurePickerPanel>
			</DisclosurePicker>
		</div>
	)
}

function ThemeRow() {
	const { themes, mode } = useTheme()
	const [themeId, setThemeId] = useState<ThemeId>("meridian")
	const current = themes.find((theme) => theme.id === themeId)
	return (
		<div className="w-full max-w-72">
			<DisclosurePicker>
				<DisclosurePickerTrigger
					aria-label={`Theme: ${current?.label ?? themeId}`}
					media={current ? <ThemePreview theme={current} mode={mode} size="sm" /> : null}
				>
					{current?.label ?? themeId}
				</DisclosurePickerTrigger>
				<DisclosurePickerPanel>
					<DisclosurePickerList aria-label="Theme" value={themeId} onValueChange={(id) => setThemeId(id as ThemeId)}>
						{themes.map((theme) => (
							<DisclosurePickerOption key={theme.id} value={theme.id} media={<ThemePreview theme={theme} mode={mode} size="sm" />}>
								{theme.label}
							</DisclosurePickerOption>
						))}
					</DisclosurePickerList>
				</DisclosurePickerPanel>
			</DisclosurePicker>
		</div>
	)
}

function PropertyGrid() {
	const [open, setOpen] = useState<string | null>(null)
	const [blend, setBlend] = useState("Normal")
	const [fill, setFill] = useState("Solid")
	const rows = [
		{ id: "blend", label: "Blend", value: blend, set: setBlend, options: BLENDS },
		{ id: "fill", label: "Fill", value: fill, set: setFill, options: ["Solid", "Linear", "Radial", "Image"] },
	]
	return (
		<Density value="compact" className="grid w-full max-w-64 gap-1">
			{rows.map((row) => (
				<DisclosurePicker key={row.id} size="xs" open={open === row.id} onOpenChange={(next) => setOpen(next ? row.id : null)}>
					<DisclosurePickerTrigger label={row.label}>{row.value}</DisclosurePickerTrigger>
					<DisclosurePickerPanel>
						<DisclosurePickerList aria-label={row.label} value={row.value} onValueChange={row.set}>
							{row.options.map((option) => (
								<DisclosurePickerOption key={option} value={option}>
									{option}
								</DisclosurePickerOption>
							))}
						</DisclosurePickerList>
					</DisclosurePickerPanel>
				</DisclosurePicker>
			))}
		</Density>
	)
}

export function DisclosurePickerPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Disclosure Picker" lede={ledeFor(disclosurePickerMeta)} />

			<Section
				title="A short list"
				description="Search is off by default. Arrow keys move without changing anything, Enter picks and closes, and Escape closes with the value untouched."
			>
				<Example>
					<ShortList />
				</Example>
			</Section>

			<Section
				title="A long list"
				description="Pass search to the panel once a list runs past a dozen options. You own the query and the filtering."
			>
				<Example>
					<LongList />
				</Example>
			</Section>

			<Section
				title="Options with media"
				description="Each option can carry a preview. Arrow keys only move and Enter commits, which suits a pick with a cost, such as a reload."
			>
				<Example>
					<ThemeRow />
				</Example>
			</Section>

			<Section
				title="In a tool panel"
				description='Use size="xs" in a compact Density to match the fields beside it. The parent keeps one list open at a time.'
			>
				<Example>
					<PropertyGrid />
				</Example>
			</Section>

			<MetaFooter meta={disclosurePickerMeta} />
		</>
	)
}
