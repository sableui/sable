import type { ComponentMeta } from "../../lib/meta"

export const filterBarMeta: ComponentMeta = {
	name: "FilterBar",
	summary:
		"The control row above a list or a table: saved views with counts, a search field, filters that show their chosen value, a result count, and the list's own actions. In a narrow space the filters move into one button and a sheet.",
	status: "stable",
	keywords: [
		"filter bar",
		"filters",
		"saved views",
		"table toolbar",
		"list toolbar",
		"search and filter",
		"active filters",
		"filter chips",
		"clear filters",
		"result count",
		"faceted search",
		"query bar",
	],
	usage: {
		description:
			"Use FilterBar directly above a DataTable or a list of Entity rows when a reader needs more than a search field to find something. Views and filters are two levels: a view changes the question (Your turn, Gone quiet), a filter narrows the answer (Type, Status). It is controlled throughout and holds no data, so the app applies view, query and values to its own rows or its own request.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Name views after the questions people bring to this list: \"Your turn\", \"Gone quiet\", \"Arriving this week\". Views that repeat a filter's options (Open, Closed) are that filter drawn twice.",
			},
			{
				guidance: "do",
				description:
					"Label a filter with the property alone, \"Type\". The trigger writes the value after it, \"Type: Hotel\", so \"Any type\" or \"Filter by type\" would read twice.",
			},
			{
				guidance: "do",
				description:
					"Pass results in words with the noun of the list (\"12 stays\"), counted after the view, the search and the filters. It is announced as it changes, which is how a screen-reader user learns that a filter worked.",
			},
			{
				guidance: "do",
				description:
					"Keep actions to one or two size=\"sm\" buttons, with one filled. On a phone they share the views' line when both fit and drop under it when they do not, so put the rest in an OverflowMenu.",
			},
			{
				guidance: "do",
				description:
					"Give a filter that is not a list of options its own control: render draws it (a DatePicker range, two NumberFields) and summarise says the value in a few words. Values stay a list of strings, so a range is its two ends and it survives a URL. Use options whenever the answers can be listed; they are quicker to pick from.",
			},
			{
				guidance: "dont",
				description:
					"Use it for a list that only needs finding by name. One field is quicker to read than a bar with one field in it.",
				instead: ["SearchInput"],
			},
			{
				guidance: "dont",
				description:
					"Use views to switch between different content, such as Overview, Activity and Files on a record. Views are one list asked different questions; separate panels are tabs.",
				instead: ["Tabs"],
			},
			{
				guidance: "dont",
				description:
					"Show an empty table when nothing matches. Pass an EmptyState (DataTable takes it as empty) that offers to clear the filters, using the same onValuesChange({}) and onQueryChange(\"\").",
				instead: ["EmptyState"],
			},
		],
		anatomy: [
			{ name: "Views", required: false, description: "Saved views as a single-select group, first line, with optional counts." },
			{ name: "Actions", required: false, description: "The list's own actions, at the end of the first line." },
			{ name: "Search", required: false, description: "A SearchInput at the toolbar height. Rendered when onQueryChange is passed." },
			{ name: "Filters", required: false, description: "One Select per filter, as wide as what it says, or a popover holding the filter's own control. A Filters button and a sheet when narrow." },
			{ name: "Results", required: false, description: "What is showing, in words, at the end of the line that touches the list." },
		],
	},
	related: {
		components: ["DataTable", "Entity", "SearchInput", "Select", "Toggle", "Pill", "Tabs", "EmptyState", "Toolbar"],
		patterns: ["TrackerPage", "ListDetailPage"],
	},
	props: [
		{ name: "aria-label", type: "string", description: "Names the bar after what it filters: \"Stays\"." },
		{
			name: "views",
			type: "readonly { value: View; label: string; count?: number }[]",
			description: "The saved views, first in the bar. Leave out for a list with one view.",
		},
		{ name: "view", type: "View", description: "The current view's value. Typed from views." },
		{
			name: "onViewChange",
			type: "(view: View) => void",
			description: "Called with the view that was picked. Pressing the current view reports nothing, so one is always on.",
		},
		{ name: "query", type: "string", default: '""', description: "The search text." },
		{
			name: "onQueryChange",
			type: "(query: string) => void",
			description: "Called on every keystroke, and with \"\" when the field is cleared. The search field renders when this is passed.",
		},
		{
			name: "searchPlaceholder",
			type: "string",
			default: '"Search"',
			description: "The search field's placeholder and accessible name: \"Search stays\".",
		},
		{
			name: "filters",
			type: "readonly ({ id: string; label: string; options: { value: string; label: string }[]; multiple?: boolean; anyLabel?: string } | { id: string; label: string; render: (props: { value: readonly string[]; onValueChange: (value: string[]) => void }) => ReactNode; summarise: (value: readonly string[]) => string })[]",
			description:
				"The filters, in reading order. multiple lets several options be chosen at once; anyLabel names the option that unsets a single-choice filter (\"Any\"). For anything else, render supplies the control, shown in a popover under the trigger and in the filter sheet when narrow, and summarise says the set value for the trigger and the chip; report an empty list to unset it.",
		},
		{
			name: "values",
			type: "{ [filterId: string]: string[] | undefined }",
			default: "{}",
			description:
				"The chosen option values by filter id, always a list, so one test covers both kinds: !values.type || values.type.includes(row.type).",
		},
		{
			name: "onValuesChange",
			type: "(values: FilterBarValues) => void",
			description: "Called with the whole next set of values. An emptied filter's key is removed, so clearing gives {}.",
		},
		{
			name: "results",
			type: "ReactNode",
			description: "What is showing, in words: \"12 stays\". Announced politely when it changes.",
		},
		{ name: "actions", type: "ReactNode", description: "One or two trailing actions at size=\"sm\", such as Export and Add." },
		{ name: "viewsLabel", type: "string", default: '"Views"', description: "Names the group of views for assistive tech." },
		{ name: "filtersLabel", type: "string", default: '"Filters"', description: "The narrow bar's button, and the title of the sheet it opens." },
		{ name: "clearLabel", type: "string", default: '"Clear filters"', description: "The button that unsets every filter. It leaves the search text alone." },
		{ name: "doneLabel", type: "string", default: '"Done"', description: "The button that closes the filter sheet." },
		{
			name: "removeLabel",
			type: "(filter: string) => string",
			default: "(filter) => `Remove ${filter}`",
			description: "Names a chip that removes one filter, given what the chip says (\"Type: Hotel\").",
		},
		{
			name: "...div props",
			type: 'ComponentPropsWithRef<"div">',
			description: "Remaining attributes pass through to the root, except role and children.",
		},
	],
	tokensUsed: ["foreground", "muted-foreground", "primary", "primary-foreground", "accent", "accent-foreground", "field", "field-border", "secondary", "secondary-foreground", "border", "popover", "ring"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "The bar is part of the page it controls. Chips and Clear appear at once too: they answer a choice just made, and a delay would read as the filter not having applied.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Views, filter triggers, chips",
			why: "Every control in the row is pressable, so each one lifts under the pointer; the static count beside them does not, which is what separates a reading from a control.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "Filter trigger",
			why: "A trigger that takes a value eases into its tint. It also changes width as its text grows, and the ease ties the wider shape to the trigger that was just used.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "The bar does not know when the app is fetching. Show the wait on the rows, with DataTable's loading state or a Skeleton.",
		},
	],
	a11y: [
		"The bar is a named group. Views are a group of toggle buttons with aria-pressed: one tab stop, and the arrow keys move between them.",
		"results is a polite live region that is in the page from the first render, so a change to it is announced and its first value is not. The filter sheet repeats it, because the bar behind an open sheet is hidden from assistive tech.",
		"Each filter with options is a combobox named by the filter's label, with the chosen option as its value. A set filter differs in words as well as colour: \"Type: Hotel\" against \"Type\".",
		"A filter with its own control is a button that opens a popover named after the filter; in the sheet the control sits in a group of that name. Label the fields inside it when there is more than one.",
		"Clear and the chips disappear when pressed, so focus moves to the first filter, or to the Filters button when the bar is narrow.",
	],
	examples: [
		{
			label: "Above a table",
			code: `const filters = [
	{ id: "type", label: "Type", options: [{ value: "hotel", label: "Hotel" }, { value: "cabin", label: "Cabin" }] },
	{ id: "status", label: "Status", multiple: true, options: [{ value: "open", label: "Open" }, { value: "paused", label: "Paused" }] },
]

function Stays({ stays }) {
	const [view, setView] = useState("all")
	const [query, setQuery] = useState("")
	const [values, setValues] = useState<FilterBarValues>({})
	const shown = stays.filter(
		(stay) =>
			(view === "all" || stay.arrivingThisWeek) &&
			stay.name.toLowerCase().includes(query.toLowerCase()) &&
			(!values.type || values.type.includes(stay.type)) &&
			(!values.status || values.status.includes(stay.status)),
	)
	return (
		<Stack gap={4}>
			<FilterBar
				aria-label="Stays"
				views={[
					{ value: "all", label: "All", count: stays.length },
					{ value: "week", label: "Arriving this week", count: stays.filter((stay) => stay.arrivingThisWeek).length },
				]}
				view={view}
				onViewChange={setView}
				query={query}
				onQueryChange={setQuery}
				searchPlaceholder="Search stays"
				filters={filters}
				values={values}
				onValuesChange={setValues}
				results={shown.length === 1 ? "1 stay" : shown.length + " stays"}
				actions={<Button size="sm" iconStart={<Icon name="plus" />}>Add stay</Button>}
			/>
			<DataTable
				caption="Stays"
				data={shown}
				rowKey={(stay) => stay.id}
				columns={[
					{ key: "name", header: "Stay", cell: (stay) => stay.name },
					{ key: "type", header: "Type", cell: (stay) => stay.type },
				]}
			/>
		</Stack>
	)
}`,
		},
		{
			label: "Search and filters, one line",
			code: `<FilterBar
	aria-label="Suppliers"
	query={query}
	onQueryChange={setQuery}
	searchPlaceholder="Search suppliers"
	filters={[
		{ id: "region", label: "Region", options: [{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }] },
	]}
	values={values}
	onValuesChange={setValues}
	results="48 suppliers"
/>`,
		},
		{
			label: "A date range filter",
			code: `/* Values are strings, so they survive a URL. A range is two ISO days. */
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
	results="12 bookings"
/>`,
		},
		{
			label: "Views only",
			code: `<FilterBar
	aria-label="Conversations"
	views={[
		{ value: "all", label: "All" },
		{ value: "yours", label: "Your turn", count: 3 },
		{ value: "quiet", label: "Gone quiet", count: 8 },
	]}
	view={view}
	onViewChange={setView}
	actions={<Button size="sm" variant="secondary">Export</Button>}
/>`,
		},
	],
}
