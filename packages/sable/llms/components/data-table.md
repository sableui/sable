# DataTable

**Status:** stable

A data-driven table over the Table primitives — a columns def + data array with built-in sorting (click a sortable header to cycle asc → desc → none; locale-aware string order; controlled with sort + onSortChange), optional row click / selection, rows grouped under collapsible header rows (groupBy), a phone layout that turns each row into a list item (stack), and an empty state. For server data or paging, control the sort, set manualSorting, and pair with Pagination.

**Keywords:** data table, table, sortable, columns, rows, empty state, pagination, list, grouped, group by, sections, issue list, issue tracker, status groups, collapsible groups, responsive table, mobile table, stacked rows, ledger, date heading

## Usage

Use DataTable when a data array and column definition should render a sortable, semantic table with optional row actions and an empty state. Use the lower-level Table parts for hand-authored markup or highly custom row layouts.

### Best practices

- Do: Put a table that fills a card in <CardContent flush>. The table runs edge to edge and its first and last columns inset to the card padding on their own; do not hand-set pl-6 / pr-6 on columns.
- Do: Set bleed on a table that stands on the page, under a heading and outside any card. Its first and last columns' text and its row rules then line up with the heading and the page's other dividers, and only the hover and selected fills run past them.
- Do: Provide stable rowKey values for dynamic data so selection and sorting do not jump.
- Do: Use sortable only on columns where ordering is obvious and useful.
- Do: For server-side sorting and paging, control the sort (sort + onSortChange), set manualSorting, and pass the page the server returned with Pagination beside it. Without manualSorting a sortable header reorders only the rows on the current page.
- Do: Group rows by status for an issue tracker (or by owner, by day) with groupBy + groups on ONE DataTable: every group shares the header and the column widths, each header row carries the group's count and an add action, and sorting applies within each group. Do not stack one DataTable per group inside Collapsibles; the header repeats and the columns stop lining up.
- Do: Set stack on a table people will open on a phone, and check each column's place in the row (stackAs): the name as primary, the amount or time as trailing, one or two facts as secondary, the rest hidden. Do not build a second list for small screens or hide the sorted column with a className; the Sort control reaches every sortable column, shown or not.
- Do: Keep a stacked row to one identifying mark, at most two lines of text and one trailing value, plus the row's menu if it has one. A person's row shows their face, name and company, and when they last spoke; the company's logo and a phone icon wait on the detail page. Every extra mark or line makes the row taller and the list slower to scan: rows of 60 to 70px show about ten people on a phone, rows of 110px show six. Set the rest to stackAs: "hidden".
- Do: Say a value is missing by returning null from cell, and give the column empty: "–". The table shows the dash, so a gap in the column reads as deliberate, and a stacked row leaves the line out. A dash returned from cell counts as content and gets a line of its own on a phone.
- Do: Head a ledger's days with groupBy, groupLabel (the formatted date) and groupSummary (the day's total), with collapsible and groupCount off. When another column follows the amount (a row menu, an owner), name the amount in groupSummaryColumn so the total stays over the figures it sums. When most days hold one row, use a date column instead.
- Do: Move to TanStack Table, rendered with Sable's Table parts, once the table needs server-side sorting or filtering, column visibility or resizing, nested or aggregated grouping, or virtualized rows. DataTable stays dependency-free and does not grow into a data grid; `sable docs tables-with-tanstack` maps one onto the other.
- Don't: Wrap a table in a negative margin (-mx-3) to line its text up with the page. The row rules move out with it, so they overshoot the headings on both sides and nearly touch the edge of a phone. Use bleed. Do not combine bleed with <CardContent flush>, which already sets the outer columns to the card's padding.
- Don't: Wrap a stacked, grouped table in overflow-hidden to round its corners. Hidden makes the wrapper a scroll container, so the sticky group headings stay inside it and scroll away with the rows. Use overflow-clip, which cuts the corners the same way; a flush Card already does.
- Don't: Make every row clickable and also fill it with competing buttons. Choose a clear row interaction model.
- Don't: Use DataTable for heterogeneous cards or timeline content. A list or card layout will scan better.

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Columns | yes | Definitions for headers, cell renderers, sorting, alignment, and classes. |
| Rows | yes | The data array rendered through the column definitions. |
| Empty state | no | Content spanning all columns when the row array is empty. |
| Group header row | no | With groupBy: one row per group heading its own tbody (a th with scope=rowgroup across every column) holding the disclosure toggle, the group's icon, label and count, and an optional trailing action. |
| Sort control | no | With stack, while the rows are stacked: the select-all box and one small button that says the sort ("Sorted by Started" and an arrow) and opens a menu of columns and directions, above the list in place of the header row. |
| Caption | no | Accessible table caption rendered by the underlying Table. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| columns | DataTableColumn<Row>[] | — | Column defs: { key, header, cell?, sortValue?, sortable?, align?, className?, empty?, leading?, stackAs?, stackLabel? }. cell defaults to row[key]; sortValue defaults to row[key]. When cell renders a formatted string (e.g. a date), pass sortValue returning the underlying value (e.g. date.getTime()) so the column sorts by the real value, not the rendered text. align: "end" is for numbers (tabular figures). empty is what a table cell shows when cell returns null, undefined, false or "" (usually "–"; blank by default); a stacked row leaves an empty value's line out either way. leading(row) puts a mark (an Avatar, a logo) before the content, starting on the header's text edge in a slot --table-leading-w wide (32px, a sm Avatar; for xs marks set className="[--table-leading-w:--spacing(6)]" on the table). stackAs places the column in a stacked row: "primary" \| "secondary" \| "trailing" \| "meta" \| "action" \| "hidden"; unset, the first column is primary, the last end-aligned one trailing, a last end-aligned column whose header is not text the action, the next column secondary and the rest meta. stackLabel: false leaves this column's name off its value when the table sets stackLabels. |
| data | Row[] | — | The rows to render. |
| rowKey | (row, index) => string \| number | index in data | Stable key per row, used for the React key and for selection. index is always the row's place in data, never its sorted or grouped position. |
| onRowClick | (row) => void | — | Row click handler — makes rows pointer-interactive, and a keyboard stop (Enter or Space opens the row). A click on a control in the row (a button, a link, a field, a menu it opened) belongs to that control and never fires it, so a row menu needs no stopPropagation wrapper. |
| isRowSelected | (row) => boolean | — | Mark a row visually selected (data-selected), e.g. the one open in a detail pane. Derive it from a stable id (row.id === selectedId), not the row index, so selection survives re-sorts. For checking several rows, use selectedKeys. |
| selectedKeys | ReadonlySet<string \| number> | — | The checked rows, by rowKey, for bulk actions. With onSelectedKeysChange it adds a checkbox column (each box named by rowSelectionLabel) and a select-all box in the header that acts on the rows shown and goes mixed when some are checked. Checked rows get the selected fill. Controlled: when the rows shown change (a filter, another view), set the keys to keep, usually none. Needs rowKey. |
| onSelectedKeysChange | (keys: Set<string \| number>) => void | — | Called with the new set of checked keys. Its presence turns selection on. A click on a box never fires onRowClick. |
| rowSelectionLabel | (row) => string | () => "Select row" | A row checkbox's accessible name. Name the row, e.g. (t) => `Select ${t.subject}`, so a screen reader can tell the boxes apart. |
| selectAllLabel | (count: number) => string | (count) => `Select all ${count} shown` | The select-all checkbox's accessible name; say what it acts on ("Select all 7 tickets shown"). |
| defaultSort | DataTableSort ({ key: string; direction: "asc" \| "desc" }) | — | Initial sort column + direction, uncontrolled. |
| sort | DataTableSort \| null | — | The sort, controlled; null for unsorted. A header click calls onSortChange with the next step of asc → desc → none and changes nothing by itself. |
| onSortChange | (sort: DataTableSort \| null) => void | — | Called with the next sort when a sortable header is clicked, controlled or not. Fetch the next page from here for server-sorted data. |
| manualSorting | boolean | false | Skip the local sort: data already arrives in sort order (a server sorts and pages). Headers still show aria-sort and report clicks. |
| locale | string | the reader's locale | BCP 47 locale strings are compared in. Comparison is case-insensitive, ignores accents, and orders digits by value ("file2" before "file10"); dates and numbers compare by value; ties keep the order of data. |
| empty | ReactNode | "No results." | Rendered spanning all columns when data is empty. Pass an EmptyState for the full treatment (icon, title, next step). |
| caption | ReactNode | — | Bottom table caption. |
| groupBy | (row) => string | — | Group the rows under header rows by the key this returns (a status, an owner, a day). One header serves every group, so the columns line up across them; sorting applies within each group. |
| groups | { key: string; label?: ReactNode; icon?: ReactNode; action?: ReactNode; defaultExpanded?: boolean }[] | — | Order and presentation of the groups, by key: the header row's label (defaults to the key), a leading icon such as a status mark, a trailing action such as an icon Button that adds a row to the group, and whether it starts open (default true). Groups groupBy returns that are not listed follow, in the order their first row appears in data. A listed group with no rows is not shown. |
| collapsible | boolean | true | Whether each group's header row is a toggle that opens and closes the group. A closed group keeps its header row and count; its rows are hidden and select-all skips them. |
| expandedGroups | ReadonlySet<string> | — | The open groups, by key (controlled). Without it each group starts at its defaultExpanded and the table holds the state. |
| onExpandedGroupsChange | (keys: Set<string>) => void | — | Called with the new set of open group keys when a group header is toggled. |
| groupLabel | (key: string, rows: Row[]) => ReactNode | the key | A group's name from its key, for groups not listed in groups: a day, formatted. |
| groupSummary | (key: string, rows: Row[]) => ReactNode | — | A figure on the end edge of each group's header row, over the numbers it sums: a day's total. When a column follows those numbers, name theirs in groupSummaryColumn. |
| groupSummaryColumn | string | — | The key of the column groupSummary belongs to: the figure sits in that column with its alignment, whatever follows it. Without it, or for the first column, the figure ends at the row's edge, as it always does in a stacked row. Columns before it must be shown at every width: one hidden by a className shifts it. |
| groupCount | boolean | true | Show how many rows a group holds beside its name. |
| stack | boolean \| "md" \| "lg" \| "2xl" | false | The phone layout: when the table itself is narrower than 28rem (md, the same as true), 32rem (lg) or 42rem (2xl), each row becomes a list item placed by the columns' stackAs. Group headers stick (set --table-sticky-top to clear a fixed bar; an ancestor with overflow: hidden stops them, so clip a rounded frame with overflow-clip), and a Sort control and the select-all box replace the header row. Selection, row click and row menus are unchanged. |
| stackLabels | boolean | false | Print each column's name above its value in a stacked row, and give every secondary and meta value a line of its own. For a table read in full on a phone (a reference, a specification); leave it off for a list people scan. The title, the trailing value and the row's menu take no label, and a column with stackLabel: false leaves its own out. |
| sortByLabel | string | "Sort by" | The stacked layout's Sort control while nothing is sorted, and the name of its list of columns. |
| sortedByLabel | string | "Sorted by" | Before the sorted column's header on that control: "Sorted by Started". |
| unsortedLabel | string | "Default order" | The control's unsorted choice. |
| sortAscendingLabel | string | "Sort ascending" | The choice that sorts ascending. |
| sortDescendingLabel | string | "Sort descending" | The choice that sorts descending. |
| sortDirectionLabel | string | "Sort direction" | The name of the list with those two choices, for a screen reader. |
| ascendingLabel | string | "ascending" | The current direction, said after the column to a screen reader: "Sorted by Started, ascending". |
| descendingLabel | string | "descending" | The same for a descending sort. |
| rowAlign | "middle" \| "baseline" | "middle" | How a row's cells line up. baseline puts every cell's first line on one baseline; use it when some cells hold a name over a detail beside cells of one line. |
| bleed | boolean | false | For a table on the page, not in a card: the outer columns' text and the row rules sit on the container's edge, and only the hover and selected fills (and a group's band) run past it, by --table-edge-px (12px). |
| ref / ...props | ComponentPropsWithRef<"table"> | — | Remaining DOM props (aria-label, id, data-*) and the ref land on the <table>. |

## Tokens used

`muted`, `muted-foreground`, `foreground`, `border`, `ring`

## Motion

- **arrival** · Root · _no motion_ — Rows render with the page or the query that produced them. Staggering rows in delays reading a table someone opened to scan.
- **arrival** · Stacked layout · _no motion_ — The layout follows the table's width. Animating it would play while someone resizes a window or turns a phone.
- **arrival** · Group rows · _no motion_ — Opening a group shows its rows at once: table rows cannot animate their height without leaving the table layout, and the rows are the content the reader asked for.
- **response** · Row · `motion-interactive` — Body rows ease to a muted wash under the pointer (TableRow's recipe), which keeps the eye on the right line across a wide row of numbers. Sortable headers are TableHead's sortable part (a ghost Button) and answer on Button's recipe.
- **transition** · Sort arrow · `motion-interactive` — One arrow turns to show direction instead of two glyphs swapping, so ascending to descending reads as the same column reversing. A column that is not the sort shows a quiet up-and-down mark instead, so only one column ever points a way.
- **transition** · Row · `motion-interactive` — A checked row's fill eases in across its cells, so selecting by checkbox reads as the row being picked rather than a band stamped over it.
- **transition** · Group chevron · `motion-interactive` — A group's chevron turns from pointing along the reading direction (closed) to down (open), so the group reads as folding rather than a glyph being swapped.
- **transition** · Sort direction · `motion-interactive` — In the stacked layout the Sort control's one arrow turns between ascending and descending, as the header's arrow does.
- **activity** · Root · _no motion_ — DataTable has no loading state. While data is fetched, render Skeleton rows (motion-shimmer) in its place — only the caller knows a fetch is in flight.

## Accessibility

- Sorted columns set aria-sort=ascending/descending on the header cell.
- Sortable headers are real <button>s with a focus-visible ring, keyboard-operable.
- Inherits the Table's scrollable frame and semantic <table>/<th>/<td> structure.
- Grouped, each group is its own <tbody> (a rowgroup) headed by a <th scope="rowgroup"> spanning the columns, so group headers are never read as data rows; the toggle is a real button with aria-expanded and aria-controls naming that tbody.
- With stack, the table, its row groups, rows and cells state their roles explicitly, because a browser drops table semantics when display changes. While stacked, each value is preceded by its column's name for screen readers, since the header row is not shown; stackLabels prints that name on screen.

## Related

- Components: Table, Pagination, EmptyState, Badge
- Patterns: DashboardPage, ListDetailPage

## Examples

### Checkbox selection with a bulk-action bar

```tsx
import { Button, DataTable, Stack, Toolbar } from "@sableui/react"

const [selected, setSelected] = useState<Set<string | number>>(new Set())

<Stack gap={2}>
	{/* Mounted from the start, so a screen reader hears each change. */}
	<span role="status" className="sr-only">{selected.size ? `${selected.size} of ${tickets.length} selected` : ""}</span>
	{selected.size ? (
		<Toolbar aria-label="Bulk actions">
			<span className="text-label-md">{selected.size} of {tickets.length} selected</span>
			<Button size="sm" variant="secondary" onClick={() => resolve(selected)}>Resolve</Button>
		</Toolbar>
	) : null}
	<DataTable
		data={tickets}
		rowKey={(t) => t.id}
		columns={columns}
		selectedKeys={selected}
		onSelectedKeysChange={setSelected}
		rowSelectionLabel={(t) => `Select ${t.subject}`}
		selectAllLabel={(n) => `Select all ${n} tickets shown`}
	/>
</Stack>
```

### Sortable columns

```tsx
import { DataTable } from "@sableui/react"

<DataTable data={users} columns={[{ key: "name", header: "Name", sortable: true }, { key: "role", header: "Role" }, { key: "joined", header: "Joined", sortable: true, sortValue: (u) => u.joinedAt, cell: (u) => formatDate(u.joinedAt) }]} />
```

### Server-sorted and paged

```tsx
import { DataTable, Pagination, Stack, type DataTableSort } from "@sableui/react"

const [sort, setSort] = useState<DataTableSort | null>({ key: "joined", direction: "desc" })
const [page, setPage] = useState(1)
// The server returns this page already in `sort` order; the table does not reorder it.
const { rows, pageCount } = useUsers({ sort, page })

<Stack gap={3}>
	<DataTable
		data={rows}
		rowKey={(u) => u.id}
		sort={sort}
		onSortChange={(next) => {
			setSort(next)
			setPage(1)
		}}
		manualSorting
		columns={[{ key: "name", header: "Name", sortable: true }, { key: "joined", header: "Joined", sortable: true, cell: (u) => formatDate(u.joined) }]}
	/>
	<Pagination page={page} total={pageCount} onPageChange={setPage} />
</Stack>
```

### Clickable rows

```tsx
import { DataTable } from "@sableui/react"

<DataTable data={posts} columns={cols} onRowClick={(p) => navigate(`/post/${p.id}`)} rowKey={(p) => p.id} />
```

### Clickable rows with a row menu

```tsx
import { DataTable, MenuItem, OverflowMenu } from "@sableui/react"

<DataTable data={deployments} rowKey={(d) => d.id} onRowClick={(d) => navigate(`/deployments/${d.id}`)} columns={[{ key: "name", header: "Name", sortable: true }, { key: "branch", header: "Branch" }, { key: "menu", header: <span className="sr-only">Actions</span>, align: "end", cell: (d) => <OverflowMenu label={`Actions for ${d.name}`}><MenuItem onClick={() => redeploy(d.id)}>Redeploy</MenuItem><MenuItem onClick={() => copyLink(d.id)}>Copy link</MenuItem></OverflowMenu> }]} />
```

### Rich status column

```tsx
import { Avatar, Badge, DataTable, Entity } from "@sableui/react"

<DataTable data={deployments} rowKey={(row) => row.id} columns={[{ key: "name", header: "Name", sortable: true }, { key: "status", header: "Status", cell: (row) => <Badge appearance="plain" tone={row.status === "failed" ? "destructive" : row.status === "building" ? "warning" : "success"} dot>{row.statusLabel}</Badge> }, { key: "owner", header: "Owner", cell: (row) => <Entity className="[--entity-px:0] [--entity-py:0]" leading={<Avatar src={row.owner.avatar} alt={row.owner.name} fallback={row.owner.initials} size="sm" />} title={row.owner.name} /> }]} />
```

### In a card, edge to edge

```tsx
import { Card, CardContent, CardHeader, CardTitle, DataTable } from "@sableui/react"

<Card><CardHeader><CardTitle>Deployments</CardTitle></CardHeader><CardContent flush><DataTable data={deployments} rowKey={(row) => row.id} columns={[{ key: "project", header: "Project", sortable: true }, { key: "duration", header: "Duration", align: "end" }]} /></CardContent></Card>
```

### On the page, under a heading

```tsx
import { DataTable, SectionHeader, Stack } from "@sableui/react"

<Stack gap={3}>
	<SectionHeader title="Deployments" />
	<DataTable bleed stack data={deployments} rowKey={(d) => d.id} onRowClick={open} columns={[{ key: "project", header: "Project", sortable: true }, { key: "branch", header: "Branch", empty: "–", cell: (d) => d.branch ?? null }, { key: "duration", header: "Duration", align: "end" }]} />
</Stack>
```

### Group totals in their column, before a row menu

```tsx
import { DataTable, MenuItem, OverflowMenu } from "@sableui/react"

<DataTable bleed data={deals} rowKey={(d) => d.id} groupBy={(d) => d.stage} groupSummary={(_, rows) => formatMoney(rows.reduce((sum, d) => sum + d.value, 0))} groupSummaryColumn="value" columns={[{ key: "name", header: "Deal" }, { key: "value", header: "Value", align: "end", cell: (d) => formatMoney(d.value) }, { key: "menu", header: <span className="sr-only">Actions</span>, align: "end", cell: (d) => <OverflowMenu label={`Actions for ${d.name}`}><MenuItem onClick={() => move(d.id)}>Move</MenuItem><MenuItem onClick={() => archive(d.id)}>Archive</MenuItem></OverflowMenu> }]} />
```

### Issues grouped by status

```tsx
import { Button, DataTable, Icon, StatusDot } from "@sableui/react"

const STATUSES = [
	{ key: "in-progress", label: "In progress", icon: <StatusDot tone="warning" /> },
	{ key: "in-review", label: "In review", icon: <StatusDot tone="purple" /> },
	{ key: "todo", label: "Todo", icon: <StatusDot /> },
	{ key: "done", label: "Done", icon: <StatusDot tone="success" />, defaultExpanded: false },
]

<DataTable
	data={issues}
	rowKey={(t) => t.id}
	groupBy={(t) => t.status}
	groups={STATUSES.map((s) => ({ ...s, action: <Button variant="ghost" size="icon-xs" aria-label={`Add issue to ${s.label}`} onClick={() => create(s.key)}><Icon name="plus" /></Button> }))}
	onRowClick={(t) => setSelectedId(t.id)}
	isRowSelected={(t) => t.id === selectedId}
	columns={[
		{ key: "id", header: "ID", className: "w-20", cell: (t) => <span className="text-mono-caption text-muted-foreground">{t.id}</span> },
		{ key: "title", header: "Issue", sortable: true },
		{ key: "due", header: "Due", sortable: true, sortValue: (t) => t.due.getTime(), cell: (t) => formatDate(t.due) },
	]}
/>
```

### Phone layout

```tsx
import { Avatar, DataTable } from "@sableui/react"

<DataTable stack data={charges} rowKey={(c) => c.id} defaultSort={{ key: "date", direction: "desc" }} columns={[{ key: "merchant", header: "Merchant", sortable: true, leading: (c) => <Avatar size="sm" alt="" fallback={c.merchant[0]} /> }, { key: "category", header: "Category", stackAs: "secondary" }, { key: "date", header: "Date", sortable: true, stackAs: "secondary", sortValue: (c) => c.date, cell: (c) => formatDate(c.date) }, { key: "reference", header: "Reference", stackAs: "hidden" }, { key: "amount", header: "Amount", align: "end", sortable: true, cell: (c) => formatMoney(c.amount) }]} />
```

### A reference table, labeled on a phone

```tsx
import { Code, DataTable } from "@sableui/react"

<DataTable stack="2xl" stackLabels rowAlign="baseline" data={options} rowKey={(o) => o.name} columns={[{ key: "name", header: "Name", cell: (o) => <Code>{o.name}</Code> }, { key: "type", header: "Type", stackAs: "meta" }, { key: "fallback", header: "Default", stackAs: "meta" }, { key: "description", header: "Description", stackAs: "meta", stackLabel: false }]} />
```

### Ledger with date headings and day totals

```tsx
import { DataTable } from "@sableui/react"

<DataTable stack data={charges} rowKey={(c) => c.id} groupBy={(c) => c.day} groupLabel={(day) => formatDay(day)} groupSummary={(_, rows) => formatMoney(rows.reduce((sum, c) => sum + c.amount, 0))} groupCount={false} collapsible={false} columns={[{ key: "merchant", header: "Merchant" }, { key: "category", header: "Category" }, { key: "amount", header: "Amount", align: "end", cell: (c) => formatMoney(c.amount) }]} />
```

### Empty state

```tsx
import { Button, DataTable, EmptyState, Icon } from "@sableui/react"

<DataTable data={[]} columns={[{ key: "name", header: "Name" }, { key: "status", header: "Status" }]} empty={<EmptyState icon={<Icon name="search" />} title="No deployments" description="Try a different filter or create a deployment." action={<Button>Create deployment</Button>} />} />
```
