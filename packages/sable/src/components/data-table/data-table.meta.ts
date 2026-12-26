import type { ComponentMeta } from "../../lib/meta"

export const dataTableMeta: ComponentMeta = {
	name: "DataTable",
	summary:
		"A data-driven table over the Table primitives — a columns def + data array with built-in sorting (click a sortable header to cycle asc → desc → none; locale-aware string order; controlled with sort + onSortChange), optional row click / selection, rows grouped under collapsible header rows (groupBy), a phone layout that turns each row into a list item (stack), and an empty state. For server data or paging, control the sort, set manualSorting, and pair with Pagination.",
	keywords: [
		"data table",
		"table",
		"sortable",
		"columns",
		"rows",
		"empty state",
		"pagination",
		"list",
		"grouped",
		"group by",
		"sections",
		"issue list",
		"issue tracker",
		"status groups",
		"collapsible groups",
		"responsive table",
		"mobile table",
		"stacked rows",
		"ledger",
		"date heading",
	],
	usage: {
		description:
			"Use DataTable when a data array and column definition should render a sortable, semantic table with optional row actions and an empty state. Use the lower-level Table parts for hand-authored markup or highly custom row layouts.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Put a table that fills a card in <CardContent flush>. The table runs edge to edge and its first and last columns inset to the card padding on their own; do not hand-set pl-6 / pr-6 on columns.",
			},
			{
				guidance: "do",
				description:
					"Set bleed on a table that stands on the page, under a heading and outside any card. Its first and last columns' text and its row rules then line up with the heading and the page's other dividers, and only the hover and selected fills run past them.",
			},
			{
				guidance: "dont",
				description:
					"Wrap a table in a negative margin (-mx-3) to line its text up with the page. The row rules move out with it, so they overshoot the headings on both sides and nearly touch the edge of a phone. Use bleed. Do not combine bleed with <CardContent flush>, which already sets the outer columns to the card's padding.",
			},
			{
				guidance: "do",
				description:
					"Provide stable rowKey values for dynamic data so selection and sorting do not jump.",
			},
			{
				guidance: "do",
				description:
					"Use sortable only on columns where ordering is obvious and useful.",
			},
			{
				guidance: "do",
				description:
					"For server-side sorting and paging, control the sort (sort + onSortChange), set manualSorting, and pass the page the server returned with Pagination beside it. Without manualSorting a sortable header reorders only the rows on the current page.",
			},
			{
				guidance: "do",
				description:
					"Group rows by status for an issue tracker (or by owner, by day) with groupBy + groups on ONE DataTable: every group shares the header and the column widths, each header row carries the group's count and an add action, and sorting applies within each group. Do not stack one DataTable per group inside Collapsibles; the header repeats and the columns stop lining up.",
			},
			{
				guidance: "do",
				description:
					"Set stack on a table people will open on a phone, and check each column's place in the row (stackAs): the name as primary, the amount or time as trailing, one or two facts as secondary, the rest hidden. Do not build a second list for small screens or hide the sorted column with a className; the Sort control reaches every sortable column, shown or not.",
			},
			{
				guidance: "do",
				description:
					"Keep a stacked row to one identifying mark, at most two lines of text and one trailing value, plus the row's menu if it has one. A person's row shows their face, name and company, and when they last spoke; the company's logo and a phone icon wait on the detail page. Every extra mark or line makes the row taller and the list slower to scan: rows of 60 to 70px show about ten people on a phone, rows of 110px show six. Set the rest to stackAs: \"hidden\".",
			},
			{
				guidance: "do",
				description:
					"Say a value is missing by returning null from cell, and give the column empty: \"–\". The table shows the dash, so a gap in the column reads as deliberate, and a stacked row leaves the line out. A dash returned from cell counts as content and gets a line of its own on a phone.",
			},
			{
				guidance: "do",
				description:
					"Head a ledger's days with groupBy, groupLabel (the formatted date) and groupSummary (the day's total), with collapsible and groupCount off. When another column follows the amount (a row menu, an owner), name the amount in groupSummaryColumn so the total stays over the figures it sums. When most days hold one row, use a date column instead.",
			},
			{
				guidance: "do",
				description:
					"Move to TanStack Table, rendered with Sable's Table parts, once the table needs server-side sorting or filtering, column visibility or resizing, nested or aggregated grouping, or virtualized rows. DataTable stays dependency-free and does not grow into a data grid; `sable docs tables-with-tanstack` maps one onto the other.",
			},
			{
				guidance: "dont",
				description:
					"Wrap a stacked, grouped table in overflow-hidden to round its corners. Hidden makes the wrapper a scroll container, so the sticky group headings stay inside it and scroll away with the rows. Use overflow-clip, which cuts the corners the same way; a flush Card already does.",
			},
			{
				guidance: "dont",
				description:
					"Make every row clickable and also fill it with competing buttons. Choose a clear row interaction model.",
			},
			{
				guidance: "dont",
				description:
					"Use DataTable for heterogeneous cards or timeline content. A list or card layout will scan better.",
			},
		],
		anatomy: [
			{
				name: "Columns",
				required: true,
				description:
					"Definitions for headers, cell renderers, sorting, alignment, and classes.",
			},
			{
				name: "Rows",
				required: true,
				description:
					"The data array rendered through the column definitions.",
			},
			{
				name: "Empty state",
				required: false,
				description:
					"Content spanning all columns when the row array is empty.",
			},
			{
				name: "Group header row",
				required: false,
				description:
					"With groupBy: one row per group heading its own tbody (a th with scope=rowgroup across every column) holding the disclosure toggle, the group's icon, label and count, and an optional trailing action.",
			},
			{
				name: "Sort control",
				required: false,
				description:
					"With stack, while the rows are stacked: the select-all box and one small button that says the sort (\"Sorted by Started\" and an arrow) and opens a menu of columns and directions, above the list in place of the header row.",
			},
			{
				name: "Caption",
				required: false,
				description:
					"Accessible table caption rendered by the underlying Table.",
			},
		],
	},
	related: {
		components: ["Table", "Pagination", "EmptyState", "Badge"],
		patterns: ["DashboardPage", "ListDetailPage"],
	},
	status: "stable",
	props: [
		{
			name: "columns",
			type: "DataTableColumn<Row>[]",
			description:
				"Column defs: { key, header, cell?, sortValue?, sortable?, align?, className?, empty?, leading?, stackAs?, stackLabel? }. cell defaults to row[key]; sortValue defaults to row[key]. When cell renders a formatted string (e.g. a date), pass sortValue returning the underlying value (e.g. date.getTime()) so the column sorts by the real value, not the rendered text. align: \"end\" is for numbers (tabular figures). empty is what a table cell shows when cell returns null, undefined, false or \"\" (usually \"–\"; blank by default); a stacked row leaves an empty value's line out either way. leading(row) puts a mark (an Avatar, a logo) before the content, starting on the header's text edge in a slot --table-leading-w wide (32px, a sm Avatar; for xs marks set className=\"[--table-leading-w:--spacing(6)]\" on the table). stackAs places the column in a stacked row: \"primary\" | \"secondary\" | \"trailing\" | \"meta\" | \"action\" | \"hidden\"; unset, the first column is primary, the last end-aligned one trailing, a last end-aligned column whose header is not text the action, the next column secondary and the rest meta. stackLabel: false leaves this column's name off its value when the table sets stackLabels.",
		},
		{
			name: "data",
			type: "Row[]",
			description: "The rows to render.",
		},
		{
			name: "rowKey",
			type: "(row, index) => string | number",
			default: "index in data",
			description:
				"Stable key per row, used for the React key and for selection. index is always the row's place in data, never its sorted or grouped position.",
		},
		{
			name: "onRowClick",
			type: "(row) => void",
			description: "Row click handler — makes rows pointer-interactive, and a keyboard stop (Enter or Space opens the row). A click on a control in the row (a button, a link, a field, a menu it opened) belongs to that control and never fires it, so a row menu needs no stopPropagation wrapper.",
		},
		{
			name: "isRowSelected",
			type: "(row) => boolean",
			description:
				"Mark a row visually selected (data-selected), e.g. the one open in a detail pane. Derive it from a stable id (row.id === selectedId), not the row index, so selection survives re-sorts. For checking several rows, use selectedKeys.",
		},
		{
			name: "selectedKeys",
			type: "ReadonlySet<string | number>",
			description:
				"The checked rows, by rowKey, for bulk actions. With onSelectedKeysChange it adds a checkbox column (each box named by rowSelectionLabel) and a select-all box in the header that acts on the rows shown and goes mixed when some are checked. Checked rows get the selected fill. Controlled: when the rows shown change (a filter, another view), set the keys to keep, usually none. Needs rowKey.",
		},
		{
			name: "onSelectedKeysChange",
			type: "(keys: Set<string | number>) => void",
			description: "Called with the new set of checked keys. Its presence turns selection on. A click on a box never fires onRowClick.",
		},
		{
			name: "rowSelectionLabel",
			type: "(row) => string",
			default: '() => "Select row"',
			description: "A row checkbox's accessible name. Name the row, e.g. (t) => `Select ${t.subject}`, so a screen reader can tell the boxes apart.",
		},
		{
			name: "selectAllLabel",
			type: "(count: number) => string",
			default: '(count) => `Select all ${count} shown`',
			description: "The select-all checkbox's accessible name; say what it acts on (\"Select all 7 tickets shown\").",
		},
		{
			name: "defaultSort",
			type: 'DataTableSort ({ key: string; direction: "asc" | "desc" })',
			description: "Initial sort column + direction, uncontrolled.",
		},
		{
			name: "sort",
			type: "DataTableSort | null",
			description:
				"The sort, controlled; null for unsorted. A header click calls onSortChange with the next step of asc → desc → none and changes nothing by itself.",
		},
		{
			name: "onSortChange",
			type: "(sort: DataTableSort | null) => void",
			description:
				"Called with the next sort when a sortable header is clicked, controlled or not. Fetch the next page from here for server-sorted data.",
		},
		{
			name: "manualSorting",
			type: "boolean",
			default: "false",
			description:
				"Skip the local sort: data already arrives in sort order (a server sorts and pages). Headers still show aria-sort and report clicks.",
		},
		{
			name: "locale",
			type: "string",
			default: "the reader's locale",
			description:
				'BCP 47 locale strings are compared in. Comparison is case-insensitive, ignores accents, and orders digits by value ("file2" before "file10"); dates and numbers compare by value; ties keep the order of data.',
		},
		{
			name: "empty",
			type: "ReactNode",
			default: '"No results."',
			description:
				"Rendered spanning all columns when data is empty. Pass an EmptyState for the full treatment (icon, title, next step).",
		},
		{
			name: "caption",
			type: "ReactNode",
			description: "Bottom table caption.",
		},
		{
			name: "groupBy",
			type: "(row) => string",
			description:
				"Group the rows under header rows by the key this returns (a status, an owner, a day). One header serves every group, so the columns line up across them; sorting applies within each group.",
		},
		{
			name: "groups",
			type: "{ key: string; label?: ReactNode; icon?: ReactNode; action?: ReactNode; defaultExpanded?: boolean }[]",
			description:
				"Order and presentation of the groups, by key: the header row's label (defaults to the key), a leading icon such as a status mark, a trailing action such as an icon Button that adds a row to the group, and whether it starts open (default true). Groups groupBy returns that are not listed follow, in the order their first row appears in data. A listed group with no rows is not shown.",
		},
		{
			name: "collapsible",
			type: "boolean",
			default: "true",
			description:
				"Whether each group's header row is a toggle that opens and closes the group. A closed group keeps its header row and count; its rows are hidden and select-all skips them.",
		},
		{
			name: "expandedGroups",
			type: "ReadonlySet<string>",
			description:
				"The open groups, by key (controlled). Without it each group starts at its defaultExpanded and the table holds the state.",
		},
		{
			name: "onExpandedGroupsChange",
			type: "(keys: Set<string>) => void",
			description: "Called with the new set of open group keys when a group header is toggled.",
		},
		{
			name: "groupLabel",
			type: "(key: string, rows: Row[]) => ReactNode",
			default: "the key",
			description: "A group's name from its key, for groups not listed in groups: a day, formatted.",
		},
		{
			name: "groupSummary",
			type: "(key: string, rows: Row[]) => ReactNode",
			description: "A figure on the end edge of each group's header row, over the numbers it sums: a day's total. When a column follows those numbers, name theirs in groupSummaryColumn.",
		},
		{
			name: "groupSummaryColumn",
			type: "string",
			description:
				"The key of the column groupSummary belongs to: the figure sits in that column with its alignment, whatever follows it. Without it, or for the first column, the figure ends at the row's edge, as it always does in a stacked row. Columns before it must be shown at every width: one hidden by a className shifts it.",
		},
		{
			name: "groupCount",
			type: "boolean",
			default: "true",
			description: "Show how many rows a group holds beside its name.",
		},
		{
			name: "stack",
			type: 'boolean | "md" | "lg" | "2xl"',
			default: "false",
			description:
				"The phone layout: when the table itself is narrower than 28rem (md, the same as true), 32rem (lg) or 42rem (2xl), each row becomes a list item placed by the columns' stackAs. Group headers stick (set --table-sticky-top to clear a fixed bar; an ancestor with overflow: hidden stops them, so clip a rounded frame with overflow-clip), and a Sort control and the select-all box replace the header row. Selection, row click and row menus are unchanged.",
		},
		{
			name: "stackLabels",
			type: "boolean",
			default: "false",
			description:
				"Print each column's name above its value in a stacked row, and give every secondary and meta value a line of its own. For a table read in full on a phone (a reference, a specification); leave it off for a list people scan. The title, the trailing value and the row's menu take no label, and a column with stackLabel: false leaves its own out.",
		},
		{ name: "sortByLabel", type: "string", default: '"Sort by"', description: "The stacked layout's Sort control while nothing is sorted, and the name of its list of columns." },
		{ name: "sortedByLabel", type: "string", default: '"Sorted by"', description: "Before the sorted column's header on that control: \"Sorted by Started\"." },
		{ name: "unsortedLabel", type: "string", default: '"Default order"', description: "The control's unsorted choice." },
		{ name: "sortAscendingLabel", type: "string", default: '"Sort ascending"', description: "The choice that sorts ascending." },
		{ name: "sortDescendingLabel", type: "string", default: '"Sort descending"', description: "The choice that sorts descending." },
		{ name: "sortDirectionLabel", type: "string", default: '"Sort direction"', description: "The name of the list with those two choices, for a screen reader." },
		{ name: "ascendingLabel", type: "string", default: '"ascending"', description: "The current direction, said after the column to a screen reader: \"Sorted by Started, ascending\"." },
		{ name: "descendingLabel", type: "string", default: '"descending"', description: "The same for a descending sort." },
		{
			name: "rowAlign",
			type: '"middle" | "baseline"',
			default: '"middle"',
			description:
				"How a row's cells line up. baseline puts every cell's first line on one baseline; use it when some cells hold a name over a detail beside cells of one line.",
		},
		{
			name: "bleed",
			type: "boolean",
			default: "false",
			description:
				"For a table on the page, not in a card: the outer columns' text and the row rules sit on the container's edge, and only the hover and selected fills (and a group's band) run past it, by --table-edge-px (12px).",
		},
		{
			name: "ref / ...props",
			type: 'ComponentPropsWithRef<"table">',
			description: "Remaining DOM props (aria-label, id, data-*) and the ref land on the <table>.",
		},
	],
	tokensUsed: ["muted", "muted-foreground", "foreground", "border", "ring"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "Rows render with the page or the query that produced them. Staggering rows in delays reading a table someone opened to scan.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Row",
			why: "Body rows ease to a muted wash under the pointer (TableRow's recipe), which keeps the eye on the right line across a wide row of numbers. Sortable headers are TableHead's sortable part (a ghost Button) and answer on Button's recipe.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "Sort arrow",
			why: "One arrow turns to show direction instead of two glyphs swapping, so ascending to descending reads as the same column reversing. A column that is not the sort shows a quiet up-and-down mark instead, so only one column ever points a way.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "Row",
			why: "A checked row's fill eases in across its cells, so selecting by checkbox reads as the row being picked rather than a band stamped over it.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "Group chevron",
			why: "A group's chevron turns from pointing along the reading direction (closed) to down (open), so the group reads as folding rather than a glyph being swapped.",
		},
		{
			slot: "arrival",
			recipe: "none",
			part: "Stacked layout",
			why: "The layout follows the table's width. Animating it would play while someone resizes a window or turns a phone.",
		},
		{
			slot: "transition",
			recipe: "motion-interactive",
			part: "Sort direction",
			why: "In the stacked layout the Sort control's one arrow turns between ascending and descending, as the header's arrow does.",
		},
		{
			slot: "arrival",
			recipe: "none",
			part: "Group rows",
			why: "Opening a group shows its rows at once: table rows cannot animate their height without leaving the table layout, and the rows are the content the reader asked for.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "DataTable has no loading state. While data is fetched, render Skeleton rows (motion-shimmer) in its place — only the caller knows a fetch is in flight.",
		},
	],
	a11y: [
		"Sorted columns set aria-sort=ascending/descending on the header cell.",
		"Sortable headers are real <button>s with a focus-visible ring, keyboard-operable.",
		"Inherits the Table's scrollable frame and semantic <table>/<th>/<td> structure.",
		"Grouped, each group is its own <tbody> (a rowgroup) headed by a <th scope=\"rowgroup\"> spanning the columns, so group headers are never read as data rows; the toggle is a real button with aria-expanded and aria-controls naming that tbody.",
		"With stack, the table, its row groups, rows and cells state their roles explicitly, because a browser drops table semantics when display changes. While stacked, each value is preceded by its column's name for screen readers, since the header row is not shown; stackLabels prints that name on screen.",
	],
	examples: [
		{
			label: "Checkbox selection with a bulk-action bar",
			code: "const [selected, setSelected] = useState<Set<string | number>>(new Set())\n\n<Stack gap={2}>\n\t{/* Mounted from the start, so a screen reader hears each change. */}\n\t<span role=\"status\" className=\"sr-only\">{selected.size ? `${selected.size} of ${tickets.length} selected` : \"\"}</span>\n\t{selected.size ? (\n\t\t<Toolbar aria-label=\"Bulk actions\">\n\t\t\t<span className=\"text-label-md\">{selected.size} of {tickets.length} selected</span>\n\t\t\t<Button size=\"sm\" variant=\"secondary\" onClick={() => resolve(selected)}>Resolve</Button>\n\t\t</Toolbar>\n\t) : null}\n\t<DataTable\n\t\tdata={tickets}\n\t\trowKey={(t) => t.id}\n\t\tcolumns={columns}\n\t\tselectedKeys={selected}\n\t\tonSelectedKeysChange={setSelected}\n\t\trowSelectionLabel={(t) => `Select ${t.subject}`}\n\t\tselectAllLabel={(n) => `Select all ${n} tickets shown`}\n\t/>\n</Stack>",
		},
		{
			label: "Sortable columns",
			code: '<DataTable data={users} columns={[{ key: "name", header: "Name", sortable: true }, { key: "role", header: "Role" }, { key: "joined", header: "Joined", sortable: true, sortValue: (u) => u.joinedAt, cell: (u) => formatDate(u.joinedAt) }]} />',
		},
		{
			label: "Server-sorted and paged",
			code: 'const [sort, setSort] = useState<DataTableSort | null>({ key: "joined", direction: "desc" })\nconst [page, setPage] = useState(1)\n// The server returns this page already in `sort` order; the table does not reorder it.\nconst { rows, pageCount } = useUsers({ sort, page })\n\n<Stack gap={3}>\n\t<DataTable\n\t\tdata={rows}\n\t\trowKey={(u) => u.id}\n\t\tsort={sort}\n\t\tonSortChange={(next) => {\n\t\t\tsetSort(next)\n\t\t\tsetPage(1)\n\t\t}}\n\t\tmanualSorting\n\t\tcolumns={[{ key: "name", header: "Name", sortable: true }, { key: "joined", header: "Joined", sortable: true, cell: (u) => formatDate(u.joined) }]}\n\t/>\n\t<Pagination page={page} total={pageCount} onPageChange={setPage} />\n</Stack>',
		},
		{
			label: "Clickable rows",
			code: '<DataTable data={posts} columns={cols} onRowClick={(p) => navigate(`/post/${p.id}`)} rowKey={(p) => p.id} />',
		},
		{
			label: "Clickable rows with a row menu",
			code: '<DataTable data={deployments} rowKey={(d) => d.id} onRowClick={(d) => navigate(`/deployments/${d.id}`)} columns={[{ key: "name", header: "Name", sortable: true }, { key: "branch", header: "Branch" }, { key: "menu", header: <span className="sr-only">Actions</span>, align: "end", cell: (d) => <OverflowMenu label={`Actions for ${d.name}`}><MenuItem onClick={() => redeploy(d.id)}>Redeploy</MenuItem><MenuItem onClick={() => copyLink(d.id)}>Copy link</MenuItem></OverflowMenu> }]} />',
		},
		{
			label: "Rich status column",
			code: '<DataTable data={deployments} rowKey={(row) => row.id} columns={[{ key: "name", header: "Name", sortable: true }, { key: "status", header: "Status", cell: (row) => <Badge appearance="plain" tone={row.status === "failed" ? "destructive" : row.status === "building" ? "warning" : "success"} dot>{row.statusLabel}</Badge> }, { key: "owner", header: "Owner", cell: (row) => <Entity className="[--entity-px:0] [--entity-py:0]" leading={<Avatar src={row.owner.avatar} alt={row.owner.name} fallback={row.owner.initials} size="sm" />} title={row.owner.name} /> }]} />',
		},
		{
			label: "In a card, edge to edge",
			code: '<Card><CardHeader><CardTitle>Deployments</CardTitle></CardHeader><CardContent flush><DataTable data={deployments} rowKey={(row) => row.id} columns={[{ key: "project", header: "Project", sortable: true }, { key: "duration", header: "Duration", align: "end" }]} /></CardContent></Card>',
		},
		{
			label: "On the page, under a heading",
			code: '<Stack gap={3}>\n\t<SectionHeader title="Deployments" />\n\t<DataTable bleed stack data={deployments} rowKey={(d) => d.id} onRowClick={open} columns={[{ key: "project", header: "Project", sortable: true }, { key: "branch", header: "Branch", empty: "–", cell: (d) => d.branch ?? null }, { key: "duration", header: "Duration", align: "end" }]} />\n</Stack>',
		},
		{
			label: "Group totals in their column, before a row menu",
			code: '<DataTable bleed data={deals} rowKey={(d) => d.id} groupBy={(d) => d.stage} groupSummary={(_, rows) => formatMoney(rows.reduce((sum, d) => sum + d.value, 0))} groupSummaryColumn="value" columns={[{ key: "name", header: "Deal" }, { key: "value", header: "Value", align: "end", cell: (d) => formatMoney(d.value) }, { key: "menu", header: <span className="sr-only">Actions</span>, align: "end", cell: (d) => <OverflowMenu label={`Actions for ${d.name}`}><MenuItem onClick={() => move(d.id)}>Move</MenuItem><MenuItem onClick={() => archive(d.id)}>Archive</MenuItem></OverflowMenu> }]} />',
		},
		{
			label: "Issues grouped by status",
			code: 'const STATUSES = [\n\t{ key: "in-progress", label: "In progress", icon: <StatusDot tone="warning" /> },\n\t{ key: "in-review", label: "In review", icon: <StatusDot tone="purple" /> },\n\t{ key: "todo", label: "Todo", icon: <StatusDot /> },\n\t{ key: "done", label: "Done", icon: <StatusDot tone="success" />, defaultExpanded: false },\n]\n\n<DataTable\n\tdata={issues}\n\trowKey={(t) => t.id}\n\tgroupBy={(t) => t.status}\n\tgroups={STATUSES.map((s) => ({ ...s, action: <Button variant="ghost" size="icon-xs" aria-label={`Add issue to ${s.label}`} onClick={() => create(s.key)}><Icon name="plus" /></Button> }))}\n\tonRowClick={(t) => setSelectedId(t.id)}\n\tisRowSelected={(t) => t.id === selectedId}\n\tcolumns={[\n\t\t{ key: "id", header: "ID", className: "w-20", cell: (t) => <span className="text-mono-caption text-muted-foreground">{t.id}</span> },\n\t\t{ key: "title", header: "Issue", sortable: true },\n\t\t{ key: "due", header: "Due", sortable: true, sortValue: (t) => t.due.getTime(), cell: (t) => formatDate(t.due) },\n\t]}\n/>',
		},
		{
			label: "Phone layout",
			code: '<DataTable stack data={charges} rowKey={(c) => c.id} defaultSort={{ key: "date", direction: "desc" }} columns={[{ key: "merchant", header: "Merchant", sortable: true, leading: (c) => <Avatar size="sm" alt="" fallback={c.merchant[0]} /> }, { key: "category", header: "Category", stackAs: "secondary" }, { key: "date", header: "Date", sortable: true, stackAs: "secondary", sortValue: (c) => c.date, cell: (c) => formatDate(c.date) }, { key: "reference", header: "Reference", stackAs: "hidden" }, { key: "amount", header: "Amount", align: "end", sortable: true, cell: (c) => formatMoney(c.amount) }]} />',
		},
		{
			label: "A reference table, labeled on a phone",
			code: '<DataTable stack="2xl" stackLabels rowAlign="baseline" data={options} rowKey={(o) => o.name} columns={[{ key: "name", header: "Name", cell: (o) => <Code>{o.name}</Code> }, { key: "type", header: "Type", stackAs: "meta" }, { key: "fallback", header: "Default", stackAs: "meta" }, { key: "description", header: "Description", stackAs: "meta", stackLabel: false }]} />',
		},
		{
			label: "Ledger with date headings and day totals",
			code: '<DataTable stack data={charges} rowKey={(c) => c.id} groupBy={(c) => c.day} groupLabel={(day) => formatDay(day)} groupSummary={(_, rows) => formatMoney(rows.reduce((sum, c) => sum + c.amount, 0))} groupCount={false} collapsible={false} columns={[{ key: "merchant", header: "Merchant" }, { key: "category", header: "Category" }, { key: "amount", header: "Amount", align: "end", cell: (c) => formatMoney(c.amount) }]} />',
		},
		{
			label: "Empty state",
			code: '<DataTable data={[]} columns={[{ key: "name", header: "Name" }, { key: "status", header: "Status" }]} empty={<EmptyState icon={<Icon name="search" />} title="No deployments" description="Try a different filter or create a deployment." action={<Button>Create deployment</Button>} />} />',
		},
	],
}
