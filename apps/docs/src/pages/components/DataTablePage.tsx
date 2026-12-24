import {
	Avatar,
	Badge,
	Button,
	Card,
	CardContent,
	CardFooter,
	DataTable,
	dataTableMeta,
	type DataTableSort,
	EmptyState,
	Icon,
	Pagination,
	StatusDot,
	Toolbar,
	MenuItem,
	OverflowMenu,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

/** Deployment status → Badge tone. Sable has no status vocabulary of its own;
 *  an app maps ITS states onto tones once, here, and every badge follows. */
const STATUS_TONE = { ready: "success", building: "warning", queued: "neutral", failed: "destructive" } as const
const statusTone = (status: keyof typeof STATUS_TONE) => STATUS_TONE[status]
/** The words a person reads: sentence case, never the raw lowercase key. */
const STATUS_LABEL = { ready: "Ready", building: "Building", queued: "Queued", failed: "Failed" } as const

const deployments = [
	{
		id: "dp_01",
		project: "storefront",
		status: "ready" as const,
		deployedAt: new Date("2026-07-04T20:14:00Z"),
		duration: "42s",
	},
	{
		id: "dp_02",
		project: "api",
		status: "building" as const,
		deployedAt: new Date("2026-07-04T21:02:00Z"),
		duration: "—",
	},
	{
		id: "dp_03",
		project: "docs",
		status: "queued" as const,
		deployedAt: new Date("2026-07-04T21:05:00Z"),
		duration: "—",
	},
	{
		id: "dp_04",
		project: "worker",
		status: "failed" as const,
		deployedAt: new Date("2026-07-03T09:30:00Z"),
		duration: "18s",
	},
]

/* Sample issues for the grouped example (invented). */
const ISSUE_STATUSES = [
	{ key: "in-progress", label: "In progress", tone: "warning" },
	{ key: "in-review", label: "In review", tone: "purple" },
	{ key: "todo", label: "Todo", tone: "neutral" },
	{ key: "done", label: "Done", tone: "success" },
] as const
type IssueStatus = (typeof ISSUE_STATUSES)[number]["key"]
type Issue = { id: string; title: string; status: IssueStatus; label: string; due: Date }
const seedIssues: Issue[] = [
	{ id: "WEB-104", title: "Refine product detail page", status: "in-progress", label: "Design", due: new Date("2026-10-23") },
	{ id: "WEB-118", title: "Implement responsive navigation", status: "in-progress", label: "Development", due: new Date("2026-10-23") },
	{ id: "WEB-106", title: "Review mobile navigation", status: "in-review", label: "Design", due: new Date("2026-10-22") },
	{ id: "WEB-121", title: "Approve ingredient taxonomy", status: "in-review", label: "Content", due: new Date("2026-10-22") },
	{ id: "WEB-107", title: "Define checkout transitions", status: "todo", label: "Motion", due: new Date("2026-10-27") },
	{ id: "WEB-108", title: "Prepare development handoff", status: "todo", label: "Delivery", due: new Date("2026-10-28") },
	{ id: "WEB-123", title: "Document component states", status: "todo", label: "Design", due: new Date("2026-10-27") },
	{ id: "WEB-101", title: "Finalize art direction", status: "done", label: "Design", due: new Date("2026-10-16") },
]
const formatDue = (date: Date) => date.toLocaleDateString(undefined, { month: "short", day: "numeric" })

function GroupedIssues() {
	const [issues, setIssues] = useState(seedIssues)
	const [selectedId, setSelectedId] = useState<string>("WEB-104")
	function add(status: IssueStatus) {
		const n = 124 + issues.length
		setIssues((all) => [...all, { id: `WEB-${n}`, title: "Untitled issue", status, label: "Design", due: new Date("2026-10-30") }])
		setSelectedId(`WEB-${n}`)
	}
	return (
		<DataTable
			data={issues}
			rowKey={(t) => t.id}
			groupBy={(t) => t.status}
			groups={ISSUE_STATUSES.map((s) => ({
				key: s.key,
				label: s.label,
				icon: <StatusDot tone={s.tone} />,
				defaultExpanded: s.key !== "done",
				action: (
					<Button variant="ghost" size="icon-xs" aria-label={`Add issue to ${s.label}`} onClick={() => add(s.key)}>
						<Icon name="plus" />
					</Button>
				),
			}))}
			onRowClick={(t) => setSelectedId(t.id)}
			isRowSelected={(t) => t.id === selectedId}
			columns={[
				{ key: "id", header: "ID", className: "w-24", cell: (t) => <span className="text-mono-caption text-muted-foreground">{t.id}</span> },
				{ key: "title", header: "Issue", sortable: true },
				{ key: "label", header: "Label", cell: (t) => <Badge appearance="outline" size="sm">{t.label}</Badge> },
				{ key: "due", header: "Due", sortable: true, sortValue: (t) => t.due.getTime(), cell: (t) => formatDue(t.due) },
			]}
		/>
	)
}

/* Stands in for a server: sorts the whole set, then returns one page. */
const MEMBERS = ["Zoe Park", "adam Ruiz", "Émile Laurent", "Bea Okafor", "carl Diaz", "Dana Ito", "eli Novak", "Farah Haddad", "Gus Lind"].map(
	(name, i) => ({ id: `u${i + 1}`, name, seats: (i * 7) % 12 + 1 }),
)
const PAGE_SIZE = 4
type MemberSort = DataTableSort | null
function fetchMembers(sort: MemberSort, page: number) {
	const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })
	const sorted = [...MEMBERS]
	if (sort) {
		sorted.sort((a, b) => {
			const c = sort.key === "seats" ? a.seats - b.seats : collator.compare(a.name, b.name)
			return sort.direction === "asc" ? c : -c
		})
	}
	return { rows: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), pageCount: Math.ceil(MEMBERS.length / PAGE_SIZE) }
}

function ServerSortedMembers() {
	const [sort, setSort] = useState<MemberSort>({ key: "name", direction: "asc" })
	const [page, setPage] = useState(1)
	const { rows, pageCount } = fetchMembers(sort, page)
	return (
		<Card>
			<CardContent flush>
				<DataTable
					data={rows}
					rowKey={(m) => m.id}
					sort={sort}
					onSortChange={(next) => {
						setSort(next)
						setPage(1)
					}}
					manualSorting
					columns={[
						{ key: "name", header: "Member", sortable: true },
						{ key: "seats", header: "Seats", sortable: true, align: "end" },
					]}
				/>
			</CardContent>
			<CardFooter className="justify-end">
				<Pagination page={page} total={pageCount} onPageChange={setPage} />
			</CardFooter>
		</Card>
	)
}

/* A sample card ledger (invented) for the phone layout. */
type Charge = { id: string; merchant: string; category: string; card: string; day: string; amount: number }
const charges: Charge[] = [
	{ id: "c1", merchant: "Northline Rail", category: "Travel", card: "Card 4102", day: "2026-10-12", amount: -64.5 },
	{ id: "c2", merchant: "Alder Cafe", category: "Meals", card: "Card 4102", day: "2026-10-12", amount: -9.2 },
	{ id: "c3", merchant: "Fieldhouse Print Studio", category: "Office", card: "Card 7718", day: "2026-10-12", amount: -231 },
	{ id: "c4", merchant: "Harbor Hosting", category: "Software", card: "Card 7718", day: "2026-10-11", amount: -48 },
	{ id: "c5", merchant: "Northline Rail", category: "Refund", card: "Card 4102", day: "2026-10-11", amount: 22.75 },
]

/* On the page itself: no card, a missing value, and a day's total over its own column. */
const NOTES: Record<string, string> = { c1: "Leeds to York", c3: "Spring catalogue" }
function PageLedger() {
	const [openId, setOpenId] = useState("c2")
	return (
		<DataTable
			aria-label="Charges by day"
			bleed
			stack
			className="[--table-leading-w:--spacing(6)] [--table-sticky-top:var(--nav-height,56px)]"
			data={charges}
			rowKey={(c) => c.id}
			onRowClick={(c) => setOpenId(c.id)}
			isRowSelected={(c) => c.id === openId}
			groupBy={(c) => c.day}
			groupLabel={formatDay}
			groupSummary={(_, rows) => formatMoney(rows.reduce((sum, c) => sum + c.amount, 0))}
			groupSummaryColumn="amount"
			groupCount={false}
			collapsible={false}
			columns={[
				{ key: "merchant", header: "Merchant", sortable: true, leading: (c) => <Avatar size="xs" alt="" fallback={c.merchant[0]} /> },
				{ key: "note", header: "Note", stackAs: "secondary", empty: "–", cell: (c) => NOTES[c.id] ?? null },
				{ key: "amount", header: "Amount", align: "end", sortable: true, cell: (c) => formatMoney(c.amount) },
				{
					key: "menu",
					header: <span className="sr-only">Actions</span>,
					align: "end",
					className: "w-14",
					cell: (c) => (
						<OverflowMenu label={`Actions for ${c.merchant}`}>
							<MenuItem>Add a note</MenuItem>
							<MenuItem>Mark as reviewed</MenuItem>
						</OverflowMenu>
					),
				},
			]}
		/>
	)
}
const formatMoney = (amount: number) =>
	amount.toLocaleString("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" })
const formatDay = (day: string) =>
	new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })

/** One table, shown at two widths: the columns are the same, the layout is the container's. */
function Ledger() {
	const [checked, setChecked] = useState<Set<string | number>>(new Set())
	return (
		<DataTable
			aria-label="Card charges"
			// The docs bar is fixed at the top, so the group headings stick below it.
			className="[--table-sticky-top:var(--nav-height,56px)]"
			data={charges}
			rowKey={(c) => c.id}
			stack
			defaultSort={{ key: "amount", direction: "asc" }}
			selectedKeys={checked}
			onSelectedKeysChange={setChecked}
			rowSelectionLabel={(c) => `Select ${c.merchant}, ${formatMoney(c.amount)}`}
			groupBy={(c) => c.day}
			groupLabel={formatDay}
			groupSummary={(_, rows) => formatMoney(rows.reduce((sum, c) => sum + c.amount, 0))}
			groupCount={false}
			collapsible={false}
			columns={[
				{
					key: "merchant",
					header: "Merchant",
					sortable: true,
					leading: (c) => <Avatar size="sm" alt="" fallback={c.merchant[0]} />,
				},
				{ key: "category", header: "Category", stackAs: "secondary" },
				{ key: "card", header: "Card", stackAs: "secondary" },
				{ key: "amount", header: "Amount", align: "end", sortable: true, cell: (c) => formatMoney(c.amount) },
			]}
		/>
	)
}

function formatDeployed(date: Date): string {
	return date.toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	})
}

export function DataTablePage() {
	const [selectedId, setSelectedId] = useState<string>("dp_01")
	const [checked, setChecked] = useState<Set<string | number>>(new Set())

	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Data Table"
				lede={ledeFor(dataTableMeta)}
			/>

			<Section
				title="Sortable columns"
				description="Click a sortable header to cycle through ascending, descending and off. In a card, flush content runs the table edge to edge and its outer columns line up with the card's padding."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<DataTable
								data={deployments}
								rowKey={(row) => row.id}
								defaultSort={{ key: "deployedAt", direction: "desc" }}
								caption="Deployments across all projects."
								columns={[
									{ key: "project", header: "Project", sortable: true },
									{
										key: "status",
										header: "Status",
										cell: (row) => (
											<Badge appearance="plain" tone={statusTone(row.status)} dot>
												{STATUS_LABEL[row.status]}
											</Badge>
										),
									},
									{
										key: "deployedAt",
										header: "Deployed",
										sortable: true,
										sortValue: (row) => row.deployedAt.getTime(),
										cell: (row) => formatDeployed(row.deployedAt),
									},
									{ key: "duration", header: "Duration", align: "end" },
								]}
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Server-sorted and paged"
				description="Control the sort with sort and onSortChange, and set manualSorting when the server orders and pages the rows: the header reports the click, the table leaves the page as it came. Without manualSorting a header click would reorder only the four rows on screen. Names compare as a reader expects, ignoring case and accents."
			>
				<Example className="block">
					<ServerSortedMembers />
				</Example>
			</Section>

			<Section
				title="Row selection"
				description="Click a row to select it, for example to open it in a detail pane."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<DataTable
								data={deployments}
								rowKey={(row) => row.id}
								onRowClick={(row) => setSelectedId(row.id)}
								isRowSelected={(row) => row.id === selectedId}
								columns={[
									{ key: "project", header: "Project" },
									{
										key: "status",
										header: "Status",
										cell: (row) => (
											<Badge appearance="plain" tone={statusTone(row.status)} dot>
												{STATUS_LABEL[row.status]}
											</Badge>
										),
									},
									{ key: "duration", header: "Duration", align: "end" },
								]}
							/>
						</CardContent>
						<CardFooter className="text-body-sm text-muted-foreground">
							Selected: <span className="text-mono-caption">{selectedId}</span>
						</CardFooter>
					</Card>
				</Example>
			</Section>

			<Section
				title="Clickable rows with a menu"
				description="A button, link, menu or checkbox inside a clickable row keeps its own click: opening the menu here does not select the row."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<DataTable
								data={deployments}
								rowKey={(row) => row.id}
								onRowClick={(row) => setSelectedId(row.id)}
								isRowSelected={(row) => row.id === selectedId}
								columns={[
									{ key: "project", header: "Project" },
									{ key: "duration", header: "Duration", align: "end" },
									{
										key: "actions",
										header: <span className="sr-only">Actions</span>,
										align: "end",
										cell: (row) => (
											<OverflowMenu label={`Actions for ${row.project}`}>
												<MenuItem>View logs</MenuItem>
												<MenuItem>Redeploy</MenuItem>
											</OverflowMenu>
										),
									},
								]}
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Checkbox selection"
				description="For bulk actions: a checkbox column, and a select-all box that acts on the rows shown and goes mixed when some are checked. Selection is yours to hold, by row key, so clear it when the rows shown change."
			>
				<Example className="block">
					<Card>
						{/* Mounted from the start, so a screen reader hears each change. */}
						<span role="status" className="sr-only">
							{checked.size ? `${checked.size} of ${deployments.length} selected` : ""}
						</span>
						{checked.size ? (
							<Toolbar aria-label="Bulk actions" className="px-(--card-p) pt-4">
								<span className="text-label-md">
									{checked.size} of {deployments.length} selected
								</span>
								<Button size="sm" variant="secondary" onClick={() => setChecked(new Set())}>
									Redeploy
								</Button>
							</Toolbar>
						) : null}
						<CardContent flush>
							<DataTable
								data={deployments}
								rowKey={(row) => row.id}
								selectedKeys={checked}
								onSelectedKeysChange={setChecked}
								rowSelectionLabel={(row) => `Select ${row.project}`}
								selectAllLabel={(count) => `Select all ${count} deployments shown`}
								columns={[
									{ key: "project", header: "Project" },
									{
										key: "status",
										header: "Status",
										cell: (row) => (
											<Badge appearance="plain" tone={statusTone(row.status)} dot>
												{STATUS_LABEL[row.status]}
											</Badge>
										),
									},
									{ key: "duration", header: "Duration", align: "end" },
								]}
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Grouped rows"
				description="groupBy and groups put the rows under header rows, by status here: one header for the whole table, so every group shares the columns. Each header row toggles its group and carries a count and an add action; sorting applies within each group, and Done starts closed."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<GroupedIssues />
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Phone layout"
				description="With stack, a table narrower than 28rem turns each row into a list item: the first column is the title, the end-aligned value stays on the end edge, and the rest moves under the title. Set a column's stackAs to place it yourself or hide it. Group headers stick, and a Sort control and select-all stand in for the header. It follows the table's own width, so both of these are the same table."
			>
				<Example className="block">
					<Card className="mx-auto max-w-sm">
						<CardContent flush>
							<Ledger />
						</CardContent>
					</Card>
				</Example>
				<Example className="block">
					<Card>
						<CardContent flush>
							<Ledger />
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="On the page"
				description="Outside a card, set bleed: the text and the row rules line up with the heading above, and only the hover and selected fills run past them. Here a missing note shows the column's empty dash and takes no line on a phone, and groupSummaryColumn keeps each day's total over the amounts, clear of the row menu."
			>
				<Example className="block">
					<PageLedger />
				</Example>
				<Example className="block">
					<div className="mx-auto max-w-sm">
						<PageLedger />
					</div>
				</Example>
			</Section>

			<Section
				title="Rows with two-line cells"
				description="Set rowAlign to baseline when some cells hold a name over a detail: the name and the values beside it then share one line, where centring leaves them half a line apart."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<DataTable
								data={charges}
								rowKey={(c) => c.id}
								rowAlign="baseline"
								stack
								columns={[
									{
										key: "merchant",
										header: "Merchant",
										cell: (c) => (
											<>
												<div className="text-title-sm">{c.merchant}</div>
												<div className="text-muted-foreground">{c.category}</div>
											</>
										),
									},
									{ key: "card", header: "Card" },
									{ key: "amount", header: "Amount", align: "end", cell: (c) => formatMoney(c.amount) },
								]}
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Empty"
				description="With no rows, an empty state spans the full width."
			>
				<Example className="block">
					<Card>
						<CardContent flush>
							<DataTable
								data={[] as typeof deployments}
								rowKey={(row) => row.id}
								empty={
									<EmptyState
										icon={<Icon name="info" />}
										title="No deployments"
										description="Push a commit to trigger your first deployment."
									/>
								}
								columns={[
									{ key: "project", header: "Project" },
									{ key: "status", header: "Status" },
									{ key: "duration", header: "Duration", align: "end" },
								]}
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<MetaFooter meta={dataTableMeta} />
		</>
	)
}
