import {
	Button,
	Card,
	CardContent,
	DataTable,
	DatePicker,
	EmptyState,
	Entity,
	FilterBar,
	filterBarMeta,
	type FilterBarCustomFilter,
	type FilterBarFilter,
	type FilterBarValues,
	Icon,
	Row,
	Stack,
	StatusDot,
} from "@sableui/react"
import { useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

/* Sample stays (invented). `quiet` is days since anyone replied. */
type Stay = { id: string; name: string; type: "hotel" | "cabin" | "apartment"; status: "open" | "held" | "closed"; region: string; quiet: number; rate: number }
const STAYS: Stay[] = [
	{ id: "s1", name: "Harbour House", type: "hotel", status: "open", region: "Coast", quiet: 1, rate: 184 },
	{ id: "s2", name: "Pine Ridge Cabin", type: "cabin", status: "held", region: "Highlands", quiet: 12, rate: 132 },
	{ id: "s3", name: "Station Hotel", type: "hotel", status: "open", region: "City", quiet: 3, rate: 210 },
	{ id: "s4", name: "Loft on Mercer", type: "apartment", status: "open", region: "City", quiet: 16, rate: 156 },
	{ id: "s5", name: "Saltmarsh Cabin", type: "cabin", status: "closed", region: "Coast", quiet: 21, rate: 118 },
	{ id: "s6", name: "The Glasshouse", type: "apartment", status: "held", region: "Highlands", quiet: 2, rate: 240 },
]
const TYPE_LABEL = { hotel: "Hotel", cabin: "Cabin", apartment: "Apartment" } as const
const STATUS_LABEL = { open: "Open", held: "On hold", closed: "Closed" } as const
const STATUS_TONE = { open: "success", held: "warning", closed: "neutral" } as const

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const FILTERS: FilterBarFilter[] = [
	{ id: "type", label: "Type", options: optionsOf(TYPE_LABEL) },
	{ id: "status", label: "Status", multiple: true, options: optionsOf(STATUS_LABEL) },
	{ id: "region", label: "Region", options: ["City", "Coast", "Highlands"].map((r) => ({ value: r, label: r })) },
]

type StayView = "all" | "yours" | "quiet"
const inView = (stay: Stay, view: StayView) =>
	view === "all" || (view === "quiet" ? stay.quiet > 7 : stay.quiet <= 2)
const VIEWS = (["all", "yours", "quiet"] as const).map((value) => ({
	value,
	label: { all: "All", yours: "Your turn", quiet: "Gone quiet" }[value],
	count: STAYS.filter((stay) => inView(stay, value)).length,
}))

function StaysTable() {
	const [view, setView] = useState<StayView>("all")
	const [query, setQuery] = useState("")
	const [values, setValues] = useState<FilterBarValues>({ type: ["hotel"] })
	const shown = STAYS.filter(
		(stay) =>
			inView(stay, view) &&
			stay.name.toLowerCase().includes(query.toLowerCase()) &&
			(!values.type || values.type.includes(stay.type)) &&
			(!values.status || values.status.includes(stay.status)) &&
			(!values.region || values.region.includes(stay.region)),
	)
	return (
		<Stack gap={4} className="w-full">
			<FilterBar
				aria-label="Stays"
				views={VIEWS}
				view={view}
				onViewChange={setView}
				query={query}
				onQueryChange={setQuery}
				searchPlaceholder="Search stays"
				filters={FILTERS}
				values={values}
				onValuesChange={setValues}
				results={shown.length === 1 ? "1 stay" : `${shown.length} stays`}
				actions={
					<Button size="sm" iconStart={<Icon name="plus" />}>
						Add stay
					</Button>
				}
			/>
			{shown.length > 0 ? (
				<DataTable
					caption={<span className="sr-only">Stays</span>}
					data={shown}
					rowKey={(stay) => stay.id}
					columns={[
						{ key: "name", header: "Stay", cell: (stay) => stay.name },
						{ key: "type", header: "Type", cell: (stay) => TYPE_LABEL[stay.type] },
						{
							key: "status",
							header: "Status",
							cell: (stay) => (
								<Row gap={2} align="center">
									<StatusDot tone={STATUS_TONE[stay.status]} />
									{STATUS_LABEL[stay.status]}
								</Row>
							),
						},
						{ key: "rate", header: "Rate", align: "end", cell: (stay) => `$${stay.rate}` },
					]}
				/>
			) : (
				<EmptyState
					title="No stays match"
					description="Try another search, or clear the filters."
					action={
						<Button
							size="sm"
							variant="secondary"
							onClick={() => {
								setQuery("")
								setValues({})
							}}
						>
							Clear search and filters
						</Button>
					}
				/>
			)}
		</Stack>
	)
}

function Suppliers() {
	const [query, setQuery] = useState("")
	const [values, setValues] = useState<FilterBarValues>({})
	const rows = [
		{ name: "Fenwick Linen", what: "Bedding and towels", region: "eu" },
		{ name: "Oak & Tallow", what: "Soap and candles", region: "us" },
		{ name: "Marlow Coffee", what: "Roasted weekly", region: "eu" },
	]
	const shown = rows.filter(
		(row) => row.name.toLowerCase().includes(query.toLowerCase()) && (!values.region || values.region.includes(row.region)),
	)
	return (
		<Stack gap={3} className="w-full">
			<FilterBar
				aria-label="Suppliers"
				query={query}
				onQueryChange={setQuery}
				searchPlaceholder="Search suppliers"
				filters={[
					{
						id: "region",
						label: "Region",
						options: [
							{ value: "eu", label: "Europe" },
							{ value: "us", label: "United States" },
						],
					},
				]}
				values={values}
				onValuesChange={setValues}
				results={shown.length === 1 ? "1 supplier" : `${shown.length} suppliers`}
			/>
			<div>
				{shown.map((row) => (
					<Entity key={row.name} title={row.name} subtitle={row.what} />
				))}
			</div>
		</Stack>
	)
}

/* Sample bookings (invented), arriving in the days around today. */
const toDay = (date: Date) =>
	[date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-")
const fromDay = (day: string) => new Date(`${day}T00:00`)
const inWords = (day: string) => fromDay(day).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const daysFromNow = (n: number) => {
	const date = new Date()
	date.setDate(date.getDate() + n)
	return toDay(date)
}
const BOOKINGS = [
	{ guest: "Ines Moreau", stay: "Harbour House", status: "confirmed", arriving: daysFromNow(1) },
	{ guest: "Tomas Lind", stay: "Pine Ridge Cabin", status: "pending", arriving: daysFromNow(4) },
	{ guest: "Asha Rao", stay: "Station Hotel", status: "confirmed", arriving: daysFromNow(12) },
]
const ARRIVING: FilterBarCustomFilter = {
	id: "arriving",
	label: "Arriving",
	summarise: ([from, to]) => (from === to ? inWords(from) : `${inWords(from)} to ${inWords(to)}`),
	render: ({ value, onValueChange }) => (
		<DatePicker
			mode="range"
			className="w-full"
			value={value.length ? { from: fromDay(value[0]), to: fromDay(value[1]) } : undefined}
			onValueChange={(range) => onValueChange(range?.from && range.to ? [toDay(range.from), toDay(range.to)] : [])}
		/>
	),
}

function Bookings() {
	const [values, setValues] = useState<FilterBarValues>({ arriving: [daysFromNow(0), daysFromNow(6)] })
	const [from, to] = values.arriving ?? []
	const shown = BOOKINGS.filter(
		(row) =>
			(!values.status || values.status.includes(row.status)) && (!from || (row.arriving >= from && row.arriving <= to)),
	)
	return (
		<Stack gap={3} className="w-full">
			<FilterBar
				aria-label="Bookings"
				filters={[
					{ id: "status", label: "Status", options: optionsOf({ confirmed: "Confirmed", pending: "Pending" }) },
					ARRIVING,
				]}
				values={values}
				onValuesChange={setValues}
				results={shown.length === 1 ? "1 booking" : `${shown.length} bookings`}
			/>
			<div>
				{shown.map((row) => (
					<Entity key={row.guest} title={row.guest} subtitle={`${row.stay}, ${inWords(row.arriving)}`} />
				))}
			</div>
		</Stack>
	)
}

function Conversations() {
	const [view, setView] = useState("yours")
	return (
		<FilterBar
			aria-label="Conversations"
			views={[
				{ value: "all", label: "All" },
				{ value: "yours", label: "Your turn", count: 3 },
				{ value: "quiet", label: "Gone quiet", count: 8 },
			]}
			view={view}
			onViewChange={setView}
			actions={
				<Button size="sm" variant="secondary">
					Export
				</Button>
			}
		/>
	)
}

export function FilterBarPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Filter Bar" lede={ledeFor(filterBarMeta)} />

			<Section
				title="Above a table"
				description="Views change the question, so they sit first as plain toggles. Filters narrow the answer: each one says its name until it is set, then its value. The bar reports changes and the app filters its own rows."
			>
				<Example
					code={`const [view, setView] = useState("all")
const [query, setQuery] = useState("")
const [values, setValues] = useState<FilterBarValues>({ type: ["hotel"] })

const shown = stays.filter(
	(stay) =>
		inView(stay, view) &&
		stay.name.toLowerCase().includes(query.toLowerCase()) &&
		(!values.type || values.type.includes(stay.type)) &&
		(!values.status || values.status.includes(stay.status)),
)

<FilterBar
	aria-label="Stays"
	views={[
		{ value: "all", label: "All", count: 6 },
		{ value: "yours", label: "Your turn", count: 2 },
		{ value: "quiet", label: "Gone quiet", count: 3 },
	]}
	view={view}
	onViewChange={setView}
	query={query}
	onQueryChange={setQuery}
	searchPlaceholder="Search stays"
	filters={[
		{ id: "type", label: "Type", options: typeOptions },
		{ id: "status", label: "Status", multiple: true, options: statusOptions },
	]}
	values={values}
	onValuesChange={setValues}
	results={shown.length === 1 ? "1 stay" : \`\${shown.length} stays\`}
	actions={<Button size="sm" iconStart={<Icon name="plus" />}>Add stay</Button>}
/>
<DataTable caption="Stays" data={shown} rowKey={(stay) => stay.id} columns={columns} />`}
				>
					<StaysTable />
				</Example>
			</Section>

			<Section
				title="In a narrow space"
				description="The bar follows its own width, so this happens on a phone and in a docked panel alike. The filters open in a sheet, the button counts how many are set, and each one becomes a chip that removes it. The search field stays in the bar."
			>
				<Example>
					<Card className="w-full max-w-sm">
						<CardContent>
							<StaysTable />
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Search and filters"
				description="Leave out the views for a list with one, and everything fits on a line."
			>
				<Example
					code={`<FilterBar
	aria-label="Suppliers"
	query={query}
	onQueryChange={setQuery}
	searchPlaceholder="Search suppliers"
	filters={[{ id: "region", label: "Region", options: regionOptions }]}
	values={values}
	onValuesChange={setValues}
	results="3 suppliers"
/>`}
				>
					<Suppliers />
				</Example>
			</Section>

			<Section
				title="A filter with its own control"
				description="A date or a price range is not a list of options. Give the filter render, which draws the control, and summarise, which says its value for the trigger and the chip. The values are still strings, so a range is its two ends."
			>
				<Example
					code={`/* Values are strings, so they survive a URL. A range is two ISO days. */
const toDay = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-")
const fromDay = (day) => new Date(day + "T00:00")
const inWords = (day) => fromDay(day).toLocaleDateString("en-US", { month: "short", day: "numeric" })

const filters = [
	{ id: "status", label: "Status", options: [{ value: "confirmed", label: "Confirmed" }, { value: "pending", label: "Pending" }] },
	{
		id: "arriving",
		label: "Arriving",
		summarise: ([from, to]) => (from === to ? inWords(from) : inWords(from) + " to " + inWords(to)),
		render: ({ value, onValueChange }) => (
			<DatePicker
				mode="range"
				className="w-full"
				value={value.length ? { from: fromDay(value[0]), to: fromDay(value[1]) } : undefined}
				onValueChange={(range) => onValueChange(range?.from && range.to ? [toDay(range.from), toDay(range.to)] : [])}
			/>
		),
	},
]

<FilterBar
	aria-label="Bookings"
	filters={filters}
	values={values}
	onValuesChange={setValues}
	results="2 bookings"
/>`}
				>
					<Bookings />
				</Example>
			</Section>

			<Section title="Views only" description="Saved views and the list's actions, for a list that needs no filters.">
				<Example
					code={`<FilterBar
	aria-label="Conversations"
	views={[
		{ value: "all", label: "All" },
		{ value: "yours", label: "Your turn", count: 3 },
		{ value: "quiet", label: "Gone quiet", count: 8 },
	]}
	view={view}
	onViewChange={setView}
	actions={<Button size="sm" variant="secondary">Export</Button>}
/>`}
				>
					<Conversations />
				</Example>
			</Section>

			<MetaFooter meta={filterBarMeta} />
		</>
	)
}
