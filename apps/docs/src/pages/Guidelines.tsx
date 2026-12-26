import {
	Button,
	COMPONENT_GROUPS,
	type ComponentGroup,
	EmptyState,
	Grid,
	SearchInput,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	Toggle,
	ToggleGroup,
} from "@sableui/react"
import { useEffect, useMemo, useState } from "react"
import { PageHeader } from "../components/docs-ui"
import { codeSpans } from "../components/Markdown"
import { PRACTICES, type Practice } from "../lib/catalog-guidance"
import { hrefFor } from "../lib/router"

/**
 * Guidelines: every component's do's and don'ts in one searchable list, in
 * the designer-facing wording. The build-enforced rules are agent material
 * and live in the registry's `enforcement` block, not here.
 */

type Kind = "all" | "do" | "dont"
interface Filters {
	query: string
	group: ComponentGroup | "all"
	kind: Kind
}

const KINDS: { value: Kind; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "do", label: "Do" },
	{ value: "dont", label: "Don't" },
]

/** Components shown before Show more, and added by each press of it. */
const PAGE = 12

/** The filters live in the URL, so a link or a refresh brings the same list back. */
function filtersFromUrl(): Filters {
	const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search)
	const group = params.get("group")
	const kind = params.get("kind")
	return {
		query: params.get("q") ?? "",
		group: COMPONENT_GROUPS.find((name) => name === group) ?? "all",
		kind: KINDS.find((option) => option.value === kind)?.value ?? "all",
	}
}

function writeFiltersToUrl({ query, group, kind }: Filters) {
	const url = new URL(window.location.href)
	const set = (key: string, value: string, empty: string) => {
		if (value === empty) url.searchParams.delete(key)
		else url.searchParams.set(key, value)
	}
	set("q", query.trim(), "")
	set("group", group, "all")
	set("kind", kind, "all")
	if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url)
}

/** One component's do's and don'ts, under its name. */
function ComponentPractices({ practices }: { practices: Practice[] }) {
	const { label, slug } = practices[0]
	return (
		<section className="grid gap-3 border-t border-border py-6 first:border-t-0 first:pt-0 md:grid-cols-12 md:gap-4">
			<h2 className="text-title-lg md:col-span-3">
				<a href={hrefFor(slug)} className="underline decoration-border-strong underline-offset-4">
					{label}
				</a>
			</h2>
			<ul className="grid max-w-(--measure-prose) gap-2 md:col-span-9">
				{practices.map((practice) => (
					<li key={practice.description} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-2">
						<span className={practice.guidance === "do" ? "text-label-lg text-success" : "text-label-lg text-destructive"}>
							{practice.guidance === "do" ? "Do" : "Don't"}
						</span>
						<p className="text-body-md">{codeSpans(practice.description)}</p>
					</li>
				))}
			</ul>
		</section>
	)
}

export function GuidelinesPage() {
	const [filters, setFilters] = useState(filtersFromUrl)
	const [shown, setShown] = useState(PAGE)
	const { query, group, kind } = filters
	useEffect(() => writeFiltersToUrl(filters), [filters])

	const change = (next: Partial<Filters>) => {
		setFilters((current) => ({ ...current, ...next }))
		setShown(PAGE)
	}

	const components = useMemo(() => {
		const q = query.trim().toLowerCase()
		const byComponent = new Map<string, Practice[]>()
		for (const practice of PRACTICES) {
			if (group !== "all" && practice.group !== group) continue
			if (kind !== "all" && practice.guidance !== kind) continue
			if (q && !practice.description.toLowerCase().includes(q) && !practice.label.toLowerCase().includes(q)) continue
			const list = byComponent.get(practice.component)
			if (list) list.push(practice)
			else byComponent.set(practice.component, [practice])
		}
		return [...byComponent.values()]
	}, [query, group, kind])

	return (
		<>
			<PageHeader title="Guidelines" lede="Do's and don'ts for every component." />

			<Grid cols={{ base: 1, md: 12 }} gap={2} className="mb-8 items-center">
				<SearchInput
					className="md:col-span-6"
					value={query}
					onValueChange={(next) => change({ query: next })}
					placeholder="Search guidelines"
					aria-label="Search guidelines"
				/>
				<Select value={group} onValueChange={(next) => change({ group: (next ?? "all") as Filters["group"] })}>
					<SelectTrigger aria-label="Component group" className="md:col-span-3" />
					<SelectContent>
						<SelectItem value="all">All components</SelectItem>
						{COMPONENT_GROUPS.map((name) => (
							<SelectItem key={name} value={name}>
								{name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<ToggleGroup
					appearance="segmented"
					size="md"
					aria-label="Kind"
					className="justify-self-start md:col-span-3"
					value={[kind]}
					onValueChange={(next) => {
						if (next[0]) change({ kind: next[0] as Kind })
					}}
				>
					{KINDS.map((option) => (
						<Toggle key={option.value} value={option.value}>
							{option.label}
						</Toggle>
					))}
				</ToggleGroup>
			</Grid>

			{components.length ? (
				<>
					<div>
						{components.slice(0, shown).map((practices) => (
							<ComponentPractices key={practices[0].component} practices={practices} />
						))}
					</div>
					{components.length > shown ? (
						<Button variant="secondary" className="mt-4" onClick={() => setShown((count) => count + PAGE)}>
							Show more
						</Button>
					) : null}
				</>
			) : (
				<EmptyState
					title="No guidelines found"
					action={
						<Button variant="secondary" onClick={() => change({ query: "", group: "all", kind: "all" })}>
							Clear filters
						</Button>
					}
				/>
			)}
		</>
	)
}
