import { useState } from "react"
import {
	Avatar,
	Board,
	BoardCard,
	BoardColumn,
	boardMeta,
	type BoardMove,
	BoardMoveItems,
	Button,
	Density,
	MenuItem,
	MenuSeparator,
	OverflowMenu,
	useBoardCard,
} from "@sableui/react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

type Deal = { id: string; company: string; amount: number; next: string; owner: string }
type Stage = { id: string; name: string; deals: Deal[] }

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const total = (deals: Deal[]) => money.format(deals.reduce((sum, deal) => sum + deal.amount, 0))

const initials = (name: string) => name.split(" ").map((part) => part[0]).join("")

const DEALS: Stage[] = [
	{
		id: "qualified",
		name: "Qualified",
		deals: [
			{ id: "d1", company: "Hartwell College", amount: 18400, next: "Demo with IT on Thursday", owner: "Mara Kim" },
			{ id: "d2", company: "Osprey Freight", amount: 42000, next: "Waiting on their fleet count", owner: "Jonas Reyes" },
			{ id: "d3", company: "Lindqvist Dental", amount: 6200, next: "Send the two-site quote", owner: "Mara Kim" },
			{ id: "d4", company: "Tern & Tide", amount: 9800, next: "Call back after the holidays", owner: "Priya Nair" },
		],
	},
	{
		id: "proposal",
		name: "Proposal",
		deals: [
			{ id: "d5", company: "Calloway Hotels", amount: 76500, next: "Finance reviews the annual price", owner: "Priya Nair" },
			{ id: "d6", company: "Brightwater Schools", amount: 31000, next: "Board votes on the 14th", owner: "Mara Kim" },
		],
	},
	{
		id: "contract",
		name: "Contract",
		deals: [{ id: "d7", company: "Fenwick Labs", amount: 54000, next: "Redlines back from legal", owner: "Jonas Reyes" }],
	},
	{ id: "won", name: "Won", deals: [] },
]

function applyMove(stages: Stage[], { id, from, to, index }: BoardMove): Stage[] {
	const deal = stages.find((stage) => stage.id === from)?.deals.find((item) => item.id === id)
	if (!deal) return stages
	return stages.map((stage) => {
		const deals = stage.deals.filter((item) => item.id !== id)
		return { ...stage, deals: stage.id === to ? [...deals.slice(0, index), deal, ...deals.slice(index)] : deals }
	})
}

function DealPipeline() {
	const [stages, setStages] = useState(DEALS)
	return (
		<Board label="Deal pipeline" className="h-112 w-full" onMove={(move) => setStages((now) => applyMove(now, move))}>
			{stages.map((stage) => (
				<BoardColumn
					key={stage.id}
					id={stage.id}
					title={stage.name}
					count={stage.deals.length}
					total={total(stage.deals)}
					accepts={stage.id === "won" ? ({ from }) => from === "contract" : undefined}
					rejectedLabel="Needs a signed contract first"
					emptyLabel="Nothing closed this month yet"
				>
					{stage.deals.map((deal) => (
						<BoardCard key={deal.id} id={deal.id} label={deal.company}>
							<div className="flex items-start justify-between gap-2">
								<div className="min-w-0">
									<p className="truncate text-title-sm">{deal.company}</p>
									<p className="text-body-sm tabular-nums">{money.format(deal.amount)}</p>
								</div>
								<OverflowMenu size="icon-xs" label={`Actions for ${deal.company}`}>
									<BoardMoveItems />
									<MenuSeparator />
									<MenuItem>Log a call</MenuItem>
								</OverflowMenu>
							</div>
							<div className="mt-3 flex items-center justify-between gap-3">
								<p className="min-w-0 truncate text-body-sm text-muted-foreground">{deal.next}</p>
								<Avatar size="2xs" fallback={initials(deal.owner)} alt={deal.owner} />
							</div>
						</BoardCard>
					))}
				</BoardColumn>
			))}
		</Board>
	)
}

type Issues = Record<string, { id: string; title: string }[]>

const ISSUES: Issues = {
	Todo: [
		{ id: "SAB-142", title: "Totals round twice on refunds" },
		{ id: "SAB-139", title: "Export keeps the old column order" },
	],
	"In progress": [{ id: "SAB-131", title: "Sign-in link expires too early" }],
	Done: [{ id: "SAB-128", title: "Search ignores accents" }],
}

function Advance({ to }: { to: string }) {
	const { label, moveTo } = useBoardCard()
	return (
		<Button size="xs" variant="ghost" aria-label={`Move ${label} to ${to}`} onClick={() => moveTo(to)}>
			{to}
		</Button>
	)
}

function IssueBoard() {
	const [issues, setIssues] = useState(ISSUES)
	const names = Object.keys(issues)
	return (
		<Density value="compact" className="w-full">
			<Board
				label="Issues"
				variant="filled"
				onMove={({ id, from, to, index }) =>
					setIssues((now) => {
						const issue = now[from].find((item) => item.id === id)
						if (!issue) return now
						const next = { ...now, [from]: now[from].filter((item) => item.id !== id) }
						return { ...next, [to]: [...next[to].slice(0, index), issue, ...next[to].slice(index)] }
					})
				}
			>
				{names.map((name, at) => (
					<BoardColumn key={name} id={name} title={name} count={issues[name].length}>
						{issues[name].map((issue) => (
							<BoardCard key={issue.id} id={issue.id} label={issue.title}>
								<p className="text-ui-body">{issue.title}</p>
								<div className="mt-1 flex min-h-(--control-xs) items-center justify-between">
									<span className="text-ui-body text-muted-foreground">{issue.id}</span>
									{names[at + 1] ? <Advance to={names[at + 1]} /> : null}
								</div>
							</BoardCard>
						))}
					</BoardColumn>
				))}
			</Board>
		</Density>
	)
}

export function BoardPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Board" lede={ledeFor(boardMeta)} />

			<Section
				title="Deal pipeline"
				description="Drag a card, or focus one and press Space, then the arrow keys. The card's menu makes the same moves. Won takes a deal only from Contract, and says so."
			>
				<Example
					code={`<Board label="Deal pipeline" className="h-112" onMove={(move) => setStages((now) => applyMove(now, move))}>
	{stages.map((stage) => (
		<BoardColumn
			key={stage.id}
			id={stage.id}
			title={stage.name}
			count={stage.deals.length}
			total={total(stage.deals)}
			accepts={stage.id === "won" ? ({ from }) => from === "contract" : undefined}
			rejectedLabel="Needs a signed contract first"
			emptyLabel="Nothing closed this month yet"
		>
			{stage.deals.map((deal) => (
				<BoardCard key={deal.id} id={deal.id} label={deal.company}>
					<div className="flex items-start justify-between gap-2">
						<div className="min-w-0">
							<p className="truncate text-title-sm">{deal.company}</p>
							<p className="text-body-sm tabular-nums">{money.format(deal.amount)}</p>
						</div>
						<OverflowMenu size="icon-xs" label={\`Actions for \${deal.company}\`}>
							<BoardMoveItems />
							<MenuSeparator />
							<MenuItem>Log a call</MenuItem>
						</OverflowMenu>
					</div>
					<div className="mt-3 flex items-center justify-between gap-3">
						<p className="min-w-0 truncate text-body-sm text-muted-foreground">{deal.next}</p>
						<Avatar size="2xs" fallback={initials(deal.owner)} alt={deal.owner} />
					</div>
				</BoardCard>
			))}
		</BoardColumn>
	))}
</Board>

// index counts the column without the moved card: take it out, then insert it.
function applyMove(stages, { id, from, to, index }) {
	const deal = stages.find((stage) => stage.id === from).deals.find((item) => item.id === id)
	return stages.map((stage) => {
		const deals = stage.deals.filter((item) => item.id !== id)
		return { ...stage, deals: stage.id === to ? deals.toSpliced(index, 0, deal) : deals }
	})
}`}
				>
					<DealPipeline />
				</Example>
			</Section>

			<Section
				title="In a tool"
				description="Filled columns in a compact scope, with no set height. The button on each card uses useBoardCard to send it to the next column."
			>
				<Example
					code={`<Density value="compact">
	<Board label="Issues" variant="filled" onMove={move}>
		<BoardColumn id="todo" title="Todo" count={todo.length}>
			{todo.map((issue) => (
				<BoardCard key={issue.id} id={issue.id} label={issue.title}>
					<p className="text-ui-body">{issue.title}</p>
					<Advance to="In progress" />
				</BoardCard>
			))}
		</BoardColumn>
	</Board>
</Density>

function Advance({ to }) {
	const { label, moveTo } = useBoardCard()
	return (
		<Button size="xs" variant="ghost" aria-label={\`Move \${label} to \${to}\`} onClick={() => moveTo(to)}>
			{to}
		</Button>
	)
}`}
				>
					<IssueBoard />
				</Example>
			</Section>

			<MetaFooter meta={boardMeta} />
		</>
	)
}
