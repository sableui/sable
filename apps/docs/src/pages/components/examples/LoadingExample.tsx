import {
	Button, Card, CardContent, EmptyState, Pill, Skeleton, Table, TableBody,
	TableCell, TableHead, TableHeader, TableRow,
} from "@sableui/react"
import { AspectBox } from "@sableui/react/layout"
import { useEffect, useRef, useState } from "react"

const issues = [
	{ name: "Night sky", date: "May 12" },
	{ name: "Low tide", date: "May 5" },
	{ name: "First light", date: "Apr 28" },
]

function Issues({ layout, loading }: { layout: string; loading: boolean }) {
	// Keep the same row, column and media geometry in both states.
	function line(text: string, width = "w-3/4") {
		return (
			<div className="flex min-h-6 min-w-0 items-center">
				{loading ? <Skeleton className={`h-3 ${width}`} /> : <span className="truncate">{text}</span>}
			</div>
		)
	}

	switch (layout) {
		case "Table":
			return (
				<Table aria-label="Issues" className="table-fixed">
					<TableHeader>
						<TableRow><TableHead>Issue</TableHead><TableHead>Published</TableHead></TableRow>
					</TableHeader>
					<TableBody>
						{issues.map(({ name, date }) => (
							<TableRow key={name}>
								<TableCell>{line(name)}</TableCell>
								<TableCell>{line(date, "w-1/2")}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			)
		case "Feed":
			return (
				<ul className="grid gap-4">
					{issues.map(({ name, date }) => (
						<li key={name} className="flex items-center gap-3">
							{loading ? <Skeleton className="size-12 shrink-0" /> : (
								<img src="/media/edition-cover.svg" alt="" width={48} height={48} className="size-12 rounded-md object-cover" />
							)}
							<div className="min-w-0 flex-1">
								{line(name, "w-1/2")}
								<div className="text-muted-foreground">{line(date, "w-1/3")}</div>
							</div>
						</li>
					))}
				</ul>
			)
		case "Card":
			return (
				<Card density="compact" className="overflow-hidden">
					<AspectBox ratio={16 / 9}>
						{loading ? <Skeleton className="size-full" /> : (
							<img src="/media/edition-cover.svg" width={1200} height={675} alt="" className="size-full object-cover" />
						)}
					</AspectBox>
					<CardContent>
						<div className="text-title-sm">{line(issues[0].name, "w-1/2")}</div>
						<div className="text-muted-foreground">{line(issues[0].date, "w-1/4")}</div>
					</CardContent>
				</Card>
			)
		case "Details":
			return (
				<dl className="grid grid-cols-2 items-center gap-3">
					<dt>Issue</dt><dd>{line(issues[0].name)}</dd>
					<dt>Published</dt><dd>{line(issues[0].date)}</dd>
					<dt>Pages</dt><dd>{line("32", "w-1/4")}</dd>
				</dl>
			)
	}
}

export function LoadingExample() {
	const results = useRef<HTMLElement>(null)
	const [layout, setLayout] = useState("Table")
	const [state, setState] = useState("Loading")
	const loading = state === "Loading" || state === "Retrying"

	useEffect(() => {
		if (state !== "Retrying") return
		const timer = setTimeout(() => setState("Loaded"), 1000)
		return () => clearTimeout(timer)
	}, [state])

	function retry() {
		// The retry button disappears as soon as the request starts.
		results.current?.focus({ preventScroll: true })
		setState("Retrying")
	}

	return (
		<div className="grid w-full min-w-0 max-w-md gap-3 text-body-sm">
			<div role="group" aria-label="Content layout" className="flex flex-wrap gap-1">
				{["Table", "Feed", "Card", "Details"].map(name => (
					<Pill key={name} size="sm" selected={layout === name} onClick={() => setLayout(name)}>{name}</Pill>
				))}
			</div>
			<div role="group" aria-label="Request state" className="flex flex-wrap gap-1">
				{["Loading", "Loaded", "Empty", "Error"].map(name => (
					<Pill key={name} size="sm" selected={loading ? name === "Loading" : state === name} onClick={() => setState(name)}>{name}</Pill>
				))}
			</div>
			<p role="status" className="sr-only">{loading ? "Loading issues" : state === "Loaded" ? "Issues loaded" : ""}</p>
			<section ref={results} tabIndex={-1} aria-label="Latest issues" aria-busy={loading} className="mt-2 min-w-0">
				{state === "Error" ? (
					<EmptyState tone="destructive" title="Couldn’t load issues"
						action={<Button onClick={retry}>Try again</Button>} />
				) : state === "Empty" ? (
					<EmptyState role="status" title="No issues yet" />
				) : (
					<Issues layout={layout} loading={loading} />
				)}
			</section>
		</div>
	)
}
