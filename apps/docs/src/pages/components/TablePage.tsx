import {
	RelativeTime,
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	tableMeta,
	TableRow,
	type TableSortDirection,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const HOUR = 60 * 60 * 1000

const INVOICES = [
	{ id: "INV-1009", customer: "Orbit Labs", amount: 1200 },
	{ id: "INV-1010", customer: "Meridian Co", amount: 36 },
	{ id: "INV-1002", customer: "Nova Studio", amount: 480 },
	{ id: "INV-1011", customer: "Atlas Co", amount: 92 },
]
type Sort = { key: "customer" | "amount"; direction: TableSortDirection } | null
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

/** A hand-built table that sorts: TableHead `sortable` is the control; the rows are yours to order. */
function SortableInvoices() {
	const [sort, setSort] = useState<Sort>({ key: "amount", direction: "desc" })
	const next = (key: "customer" | "amount") =>
		setSort((s) => (s?.key !== key ? { key, direction: "asc" } : s.direction === "asc" ? { key, direction: "desc" } : null))
	const dir = (key: "customer" | "amount") => (sort?.key === key ? sort.direction : null)
	const rows = [...INVOICES]
	if (sort) {
		const collator = new Intl.Collator(undefined, { sensitivity: "base" })
		rows.sort((a, b) => {
			const c = sort.key === "amount" ? a.amount - b.amount : collator.compare(a.customer, b.customer)
			return sort.direction === "asc" ? c : -c
		})
	}
	return (
		<Table bleed aria-label="Invoices">
			<TableHeader>
				<TableRow>
					<TableHead>Invoice</TableHead>
					<TableHead sortable sortDirection={dir("customer")} onSort={() => next("customer")}>
						Customer
					</TableHead>
					<TableHead numeric sortable sortDirection={dir("amount")} onSort={() => next("amount")}>
						Amount
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.map((row) => (
					<TableRow key={row.id}>
						<TableCell className="text-mono-caption text-muted-foreground">{row.id}</TableCell>
						<TableCell className="text-foreground">{row.customer}</TableCell>
						<TableCell numeric>{money.format(row.amount)}</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}

export function TablePage() {
	const now = Date.now()
	return (
		<>
			<PageHeader eyebrow="Components" title="Table" lede={ledeFor(tableMeta)} />

			<Section
				title="Basic"
				description="A header, and rows with one selected. Wide tables scroll sideways."
			>
				<Example>
					<Table bleed>
						<TableCaption>Orders this week</TableCaption>
						<TableHeader>
							<TableRow>
								<TableHead>Customer</TableHead>
								<TableHead>Order</TableHead>
								<TableHead>Placed</TableHead>
								<TableHead numeric>Paid</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow>
								<TableCell className="text-foreground">Nova Studio</TableCell>
								<TableCell className="tabular-nums">1042</TableCell>
								<TableCell className="text-muted-foreground">
									<RelativeTime date={now - 2 * HOUR} />
								</TableCell>
								<TableCell numeric>$48.00</TableCell>
							</TableRow>
							<TableRow data-selected>
								<TableCell className="text-foreground">Orbit Labs</TableCell>
								<TableCell className="tabular-nums">1041</TableCell>
								<TableCell className="text-muted-foreground">
									<RelativeTime date={now - 5 * HOUR} />
								</TableCell>
								<TableCell numeric>$120.00</TableCell>
							</TableRow>
							<TableRow>
								<TableCell className="text-foreground">Meridian Co</TableCell>
								<TableCell className="tabular-nums">1040</TableCell>
								<TableCell className="text-muted-foreground">
									<RelativeTime date={now - 24 * HOUR} />
								</TableCell>
								<TableCell numeric>$36.00</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</Example>
			</Section>

			<Section
				title="Sortable headers"
				description="A sortable header is a button. The table does not sort by itself; order the rows in onSort."
			>
				<Example>
					<SortableInvoices />
				</Example>
			</Section>

			<MetaFooter meta={tableMeta} />
		</>
	)
}
