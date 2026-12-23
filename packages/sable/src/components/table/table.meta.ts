import type { ComponentMeta } from "../../lib/meta"

export const tableMeta: ComponentMeta = {
	name: "Table",
	summary:
		"Styled native table subcomponents (Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableGroupHeader, TableCaption). Horizontally scrollable frame, hairline row borders, hover-lift, selectable rows via data-selected, and sortable column headers (TableHead sortable).",
	keywords: [
		"table",
		"data table",
		"rows",
		"columns",
		"grid",
		"caption",
		"header",
		"cell",
		"tabular",
	],
	usage: {
		description:
			"Use Table for structured data with consistent columns and rows. Use DataTable when the table should be data-driven with sorting or empty state behavior, and use lists or cards when each item has a different shape.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Use TableCaption and TableHead so the table has a clear purpose and column semantics.",
			},
			{
				guidance: "do",
				description:
					"Keep cells concise and scannable; compose Badge, StatusDot, Avatar, or Button only when they clarify the row.",
			},
			{
				guidance: "do",
				description:
					"Use the built-in horizontal frame for overflow instead of squeezing columns until content becomes unreadable.",
			},
			{
				guidance: "do",
				description:
					"Put a table in a card with `<CardContent flush>`. The first and last columns then take the card's own padding (`--table-edge-px`), so they line up with the CardHeader at any density. Never hand-set `pl-6`/`pr-6` on edge cells.",
				enforcedBy: ["table-edge-padding"],
			},
			{
				guidance: "do",
				description:
					"Set `bleed` on a table that stands on the page, outside any card. Its outer columns' text and its row rules line up with the heading above, and only the hover and selected fills run past them.",
			},
			{
				guidance: "dont",
				description:
					"Wrap a table in a negative margin to line its text up with the page: the row rules move out with it and overshoot every other line on the page. Use `bleed`.",
			},
			{
				guidance: "dont",
				description:
					"Use Table for heterogeneous items with no stable columns. Use Card, Entity, or a list composition instead.",
				instead: ["Card", "Entity"],
			},
			{
				guidance: "dont",
				description:
					"Put every possible action in every row. Use one primary row action, an OverflowMenu, or row detail navigation.",
			},
		],
		anatomy: [
			{
				name: "Caption",
				required: false,
				description:
					"Accessible summary of what the table contains.",
			},
			{
				name: "Header",
				required: true,
				description:
					"Column labels rendered with TableHead cells.",
			},
			{
				name: "Body",
				required: true,
				description:
					"Rows and cells containing the tabular data.",
			},
			{
				name: "Footer",
				required: false,
				description:
					"Optional totals or summary row group.",
			},
		],
	},
	related: {
		components: ["DataTable", "Pagination", "Badge", "StatusDot", "Avatar"],
		patterns: ["DashboardPage", "ListDetailPage"],
	},
	status: "stable",
	props: [
		{
			name: "bleed",
			type: "boolean",
			default: "false",
			description:
				"For a table on the page, not in a card: the outer columns' text and the row rules sit on the container's edge, and only the hover and selected fills (and a group's or footer's band) run past it, by --table-edge-px (12px).",
		},
		{
			name: "className",
			type: "string",
			description:
				"The root renders a horizontally scrollable frame around a native <table>; forwards all native table attributes plus className. Each subcomponent likewise forwards its element's native attributes + className.",
		},
	],
	subcomponents: [
		{
			name: "TableGroupHeader",
			type: "{ colSpan: number; children: ReactNode; summary?: ReactNode; summaryColumn?: number; summaryAlign?: \"start\" | \"center\" | \"end\"; action?: ReactNode }",
			description:
				"The heading of a group of rows: a quiet band across every column with the group's name (a date, a status) and, on the end edge, its total or controls. `summaryColumn` (counting every column from 0) puts the total in the column it sums, with `summaryAlign` (end by default), when another column follows. Put it first in the group's own TableBody. DataTable renders it for groupBy.",
		},
		{
			name: "TableHeader",
			type: 'ComponentPropsWithRef<"thead">',
			description: "The header row group (thead).",
		},
		{
			name: "TableBody",
			type: 'ComponentPropsWithRef<"tbody">',
			description: "The data row group (tbody).",
		},
		{
			name: "TableFooter",
			type: 'ComponentPropsWithRef<"tfoot">',
			description: "Summary row group (tfoot) with a muted fill.",
		},
		{
			name: "TableRow",
			type: 'ComponentPropsWithRef<"tr">',
			description:
				"A row (tr) — hairline bottom border, hover lift, and a selected state via the data-selected attribute.",
		},
		{
			name: "TableHead",
			type: 'ComponentPropsWithRef<"th"> & { numeric?: boolean; sortable?: boolean; sortDirection?: "asc" | "desc" | null; onSort?: () => void }',
			description:
				"A column header cell (th) in muted label styling. `numeric` marks a number column: end-aligned, tabular figures — set it on the column's cells too. `sortable` turns the header's content into the sort control: a ghost button on the column's text edge that calls `onSort`, with a quiet up-and-down mark at rest and, for the column that is the sort, full ink and one arrow that rotates for `sortDirection` (the mark leads in a numeric column) and `aria-sort` on the cell. The table does not sort — order the rows in `onSort`, or use DataTable, which renders this part.",
		},
		{
			name: "TableCell",
			type: 'ComponentPropsWithRef<"td"> & { numeric?: boolean }',
			description: "A data cell (td). `numeric` end-aligns it with tabular figures, matching its column's header.",
		},
		{
			name: "TableCaption",
			type: 'ComponentPropsWithRef<"caption">',
			description: "Accessible description of the table (caption), muted.",
		},
	],
	tokensUsed: ["border", "muted", "muted-foreground"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "A table renders with the page it sits in. Staggering rows in delays reading data someone opened to scan.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "TableRow",
			why: "Body rows ease to a muted wash under the pointer. Across a wide row, the wash is what keeps the eye on the right line, and eased it follows the cursor down the table rather than strobing.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "TableCell",
			why: "A `data-selected` row's fill eases in on every cell together, so the selected row reads as one band being set rather than a stamp.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "TableHead sort arrow",
			why: "A sortable header's one arrow turns between ascending and descending, so the reader sees the same column reverse rather than a different glyph land in its place.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "Table is markup. Loading rows are Skeletons, which carry the shimmer.",
		},
	],
	a11y: [
		"Renders semantic native table elements (thead/tbody/tfoot/th/td/caption) preserving built-in table semantics.",
		"Use TableHead (th) for column headers and TableCaption for an accessible description.",
		"Mark the active row with the data-selected attribute for a visible selected state.",
		"A sortable TableHead is a real <button> inside the th, and the th carries aria-sort=ascending/descending while it is the sort.",
	],
	examples: [
		{
			label: "Orders",
			code: '<Table>\n\t<TableCaption>Recent orders</TableCaption>\n\t<TableHeader>\n\t\t<TableRow>\n\t\t\t<TableHead>Customer</TableHead>\n\t\t\t<TableHead>Order</TableHead>\n\t\t\t<TableHead>Paid</TableHead>\n\t\t</TableRow>\n\t</TableHeader>\n\t<TableBody>\n\t\t<TableRow>\n\t\t\t<TableCell>@nova</TableCell>\n\t\t\t<TableCell>1042</TableCell>\n\t\t\t<TableCell>$48.00</TableCell>\n\t\t</TableRow>\n\t</TableBody>\n</Table>',
		},
		{
			label: "Rich status cells",
			code: '<Table><TableCaption>Deployments</TableCaption><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead><TableHead>Owner</TableHead><TableHead className="text-end">Actions</TableHead></TableRow></TableHeader><TableBody><TableRow data-selected><TableCell>Catalog API</TableCell><TableCell><Badge appearance="plain" tone="warning" dot pulse>Building</Badge></TableCell><TableCell><Row gap={1}><Avatar fallback="NR" alt="Nova Reed" size="sm" /><span>Nova</span></Row></TableCell><TableCell className="text-end"><Button size="sm" variant="ghost">View</Button></TableCell></TableRow></TableBody></Table>',
		},
		{
			label: "Sortable headers",
			code: 'const [sort, setSort] = useState<{ key: string; direction: "asc" | "desc" } | null>(null)\nconst next = (key: string) =>\n\tsetSort((s) => (s?.key !== key ? { key, direction: "asc" } : s.direction === "asc" ? { key, direction: "desc" } : null))\nconst dir = (key: string) => (sort?.key === key ? sort.direction : null)\n\n<Table>\n\t<TableHeader>\n\t\t<TableRow>\n\t\t\t<TableHead sortable sortDirection={dir("customer")} onSort={() => next("customer")}>Customer</TableHead>\n\t\t\t<TableHead numeric sortable sortDirection={dir("paid")} onSort={() => next("paid")}>Paid</TableHead>\n\t\t</TableRow>\n\t</TableHeader>\n\t<TableBody>\n\t\t{sortOrders(orders, sort).map((o) => (\n\t\t\t<TableRow key={o.id}>\n\t\t\t\t<TableCell>{o.customer}</TableCell>\n\t\t\t\t<TableCell numeric>{o.paid}</TableCell>\n\t\t\t</TableRow>\n\t\t))}\n\t</TableBody>\n</Table>',
		},
		{
			label: "Flush in a card",
			code: '<Card><CardHeader><CardTitle>Customers</CardTitle></CardHeader><CardContent flush><Table><TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Paid</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>@nova</TableCell><TableCell>$48.00</TableCell></TableRow></TableBody></Table></CardContent></Card>',
		},
		{
			label: "Summary footer",
			code: '<Table><TableHeader><TableRow><TableHead>Item</TableHead><TableHead className="text-end">Amount</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Studio plan</TableCell><TableCell className="text-end">$192.00</TableCell></TableRow></TableBody><TableFooter><TableRow><TableCell>Total</TableCell><TableCell className="text-end">$192.00</TableCell></TableRow></TableFooter></Table>',
		},
	],
}
