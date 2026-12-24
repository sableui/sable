"use client"

import { type ComponentPropsWithRef, type ReactNode, useId, useRef } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useTypeTier } from "../../lib/density"
import { FIELD_PX, FIELD_SHELL } from "../../lib/field-shell"
import { useEdgeFade } from "../../lib/use-edge-fade"
import { Button } from "../button/button"
import { Field } from "../form/form"
import { NotificationBadge } from "../notification-badge/notification-badge"
import { Pill } from "../pill/pill"
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover"
import { SearchInput } from "../search-input/search-input"
import { Select, SelectContent, SelectItem, SelectTrigger } from "../select/select"
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "../sheet/sheet"
import { Toggle, ToggleGroup } from "../toggle/toggle"
import { filterBarTriggerVariants } from "./filter-bar.variants"

/** A saved view: a named question about the list ("Gone quiet"). */
export interface FilterBarView<View extends string = string> {
	value: View
	label: string
	/** How many records the view holds, beside its name. */
	count?: number
}

export interface FilterBarOption {
	value: string
	label: string
}

/** One way to narrow the list: a name and the values to pick from. */
export interface FilterBarFilter {
	/** The filter's key in `values`. */
	id: string
	/** The property it narrows by: "Type", "Status". Shown in the trigger, before the chosen value. */
	label: string
	options: readonly FilterBarOption[]
	/** Let several options be chosen at once. @default false */
	multiple?: boolean
	/** The option that unsets a single-choice filter. @default "Any" */
	anyLabel?: string
}

/** What a custom filter's control is given. */
export interface FilterBarControlProps {
	/** The filter's current value: the strings it last reported, or an empty list when it is not set. */
	value: readonly string[]
	/** Report the next value. An empty list unsets the filter. */
	onValueChange: (value: string[]) => void
}

/**
 * A filter that is not a choice from a list: a date range, a price range. It
 * supplies its own control and says its value in words; the bar supplies the
 * trigger, the popover it opens in, the sheet field, the chip and Clear.
 */
export interface FilterBarCustomFilter {
	/** The filter's key in `values`. */
	id: string
	/** The property it narrows by: "Dates", "Rate". Shown in the trigger, before the value. */
	label: string
	/** The control. In a popover under the trigger, and in the filter sheet when the bar is narrow. */
	render: (props: FilterBarControlProps) => ReactNode
	/** A set value in a few words, for the trigger and the chip: "Oct 3 to Oct 7". */
	summarise: (value: readonly string[]) => string
}

/** The chosen option values by filter id. A filter that is not set has no key. */
export type FilterBarValues = { [filterId: string]: string[] | undefined }

export interface FilterBarProps<View extends string = string>
	extends Omit<ComponentPropsWithRef<"div">, "children" | "results" | "role"> {
	/** Names the bar for assistive tech, after what it filters: "Stays". */
	"aria-label"?: string
	/** The saved views, first in the bar. Leave out for a list with one view. */
	views?: readonly FilterBarView<View>[]
	/** The current view's value. */
	view?: View
	/** Called with the view that was picked. Never called with nothing: one view is always on. */
	onViewChange?: (view: View) => void
	/** The search text. */
	query?: string
	/** Called on every keystroke. The search field renders when this is passed. */
	onQueryChange?: (query: string) => void
	/** The search field's placeholder and accessible name: "Search stays". @default "Search" */
	searchPlaceholder?: string
	/** The filters, in the order they should read. */
	filters?: readonly (FilterBarFilter | FilterBarCustomFilter)[]
	/** The chosen values by filter id. */
	values?: FilterBarValues
	/** Called with the whole next set of values. An emptied filter's key is removed, so clearing gives `{}`. */
	onValuesChange?: (values: FilterBarValues) => void
	/** What is showing, in words: "12 stays". Announced politely when it changes. */
	results?: ReactNode
	/** One or two trailing actions, `size="sm"`: Export, Add. */
	actions?: ReactNode
	/** Names the group of views. @default "Views" */
	viewsLabel?: string
	/** The phone button that opens the filters, and the sheet's title. @default "Filters" */
	filtersLabel?: string
	/** The button that unsets every filter. @default "Clear filters" */
	clearLabel?: string
	/** The button that closes the filter sheet. @default "Done" */
	doneLabel?: string
	/** Names a chip that removes one filter, given what the chip says. @default (filter) => `Remove ${filter}` */
	removeLabel?: (filter: string) => string
}

/** The chosen options in words, in the order the filter lists them. */
function chosenLabels(filter: FilterBarFilter, chosen: readonly string[]) {
	const known = filter.options.filter((option) => chosen.includes(option.value)).map((option) => option.label)
	// A value restored from a URL may no longer be an option. It still filters, so it still shows.
	const unknown = chosen.filter((value) => !filter.options.some((option) => option.value === value))
	return [...known, ...unknown]
}

/** "Hotel", or "Open +2": the first choice and how many more. */
function summarize(labels: readonly string[]) {
	return labels.length > 1 ? `${labels[0]} +${labels.length - 1}` : (labels[0] ?? "")
}

type AnyFilter = FilterBarFilter | FilterBarCustomFilter
const isCustom = (filter: AnyFilter): filter is FilterBarCustomFilter => "render" in filter

/** A set filter's value in a few words. */
function valueText(filter: AnyFilter, chosen: readonly string[]) {
	return isCustom(filter) ? filter.summarise(chosen) : summarize(chosenLabels(filter, chosen))
}

interface CustomFilterProps {
	filter: FilterBarCustomFilter
	chosen: readonly string[]
	onChosenChange: (next: string[]) => void
}

/** A custom filter in the wide bar: the same trigger as a Select's, opening the app's control. */
function CustomFilterTrigger({ filter, chosen, onChosenChange }: CustomFilterProps) {
	const tier = useTypeTier()
	const set = chosen.length > 0
	return (
		<Popover>
			<PopoverTrigger
				data-set={set ? "" : undefined}
				className={cn(
					"flex h-(--control-sm) min-w-0 items-center justify-between gap-1.5 px-(--field-px)",
					FIELD_PX.sm,
					tier.control,
					FIELD_SHELL,
					"data-[popup-open]:ring-2 data-[popup-open]:ring-ring",
					filterBarTriggerVariants({ set }),
				)}
			>
				<span className="min-w-0 truncate">
					{set ? (
						<>
							<span className="text-muted-foreground">{filter.label}: </span>
							{filter.summarise(chosen)}
						</>
					) : (
						filter.label
					)}
				</span>
				<Icon name="chevron-down" className="shrink-0 text-xs opacity-60" />
			</PopoverTrigger>
			<PopoverContent align="start" sideOffset={6} aria-label={filter.label}>
				{filter.render({ value: chosen, onValueChange: onChosenChange })}
			</PopoverContent>
		</Popover>
	)
}

/** The same control in the sheet, under its name. A group, because it may hold several fields. */
function CustomFilterField({ filter, chosen, onChosenChange }: CustomFilterProps) {
	const labelId = useId()
	return (
		<div role="group" aria-labelledby={labelId} className="flex flex-col gap-1.5">
			<span id={labelId} className="text-label-lg">
				{filter.label}
			</span>
			{filter.render({ value: chosen, onValueChange: onChosenChange })}
		</div>
	)
}

interface FilterSelectProps {
	/** Passed down by Field, in the sheet. */
	id?: string
	filter: FilterBarFilter
	chosen: readonly string[]
	onChosenChange: (next: string[]) => void
	/** `bar`: the name and value in one compact trigger. `field`: the value alone, under a Field label. */
	layout: "bar" | "field"
}

function FilterSelect({ id, filter, chosen, onChosenChange, layout }: FilterSelectProps) {
	const { label, options, multiple = false, anyLabel = "Any" } = filter
	const labels = chosenLabels(filter, chosen)
	const inBar = layout === "bar"
	const tier = useTypeTier()
	const content = (
		<>
			<SelectTrigger
				size={inBar ? "sm" : "md"}
				aria-label={inBar ? label : undefined}
				data-set={labels.length > 0 ? "" : undefined}
				className={inBar ? cn(tier.control, filterBarTriggerVariants({ set: labels.length > 0 })) : undefined}
			>
				{() =>
					inBar ? (
						labels.length > 0 ? (
							<>
								{/* The trigger is already named by aria-label; its text is the value. */}
								<span aria-hidden className="text-muted-foreground">
									{label}:{" "}
								</span>
								{summarize(labels)}
							</>
						) : (
							<>
								<span aria-hidden>{label}</span>
								<span className="sr-only">{anyLabel}</span>
							</>
						)
					) : (
						labels.join(", ") || anyLabel
					)
				}
			</SelectTrigger>
			<SelectContent>
				{multiple ? null : <SelectItem value={null}>{anyLabel}</SelectItem>}
				{options.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</>
	)
	return multiple ? (
		<Select multiple id={id} value={[...chosen]} onValueChange={(next: string[]) => onChosenChange(next)}>
			{content}
		</Select>
	) : (
		<Select
			id={id}
			value={chosen[0] ?? null}
			onValueChange={(next: string | null) => onChosenChange(next === null ? [] : [next])}
		>
			{content}
		</Select>
	)
}

/**
 * FilterBar — the control row above a list or a table: saved views, search,
 * filters, what is showing, and the list's own actions.
 *
 *   <FilterBar
 *     aria-label="Stays"
 *     views={views} view={view} onViewChange={setView}
 *     query={query} onQueryChange={setQuery} searchPlaceholder="Search stays"
 *     filters={filters} values={values} onValuesChange={setValues}
 *     results={`${shown.length} stays`}
 *     actions={<Button size="sm">Add stay</Button>}
 *   />
 *
 * It holds no data and filters nothing: every part is controlled, and the app
 * applies what the bar reports to its own rows or query.
 *
 * Views and filters are two levels. A view changes the question, so views are
 * plain text toggles on the first line, beside the actions. Filters narrow the
 * answer, so they are outlined fields on the line that touches the list.
 *
 * It follows its own width, not the screen's: under 36rem (a phone, a docked
 * panel) the filters move into one Filters button that opens a sheet, and each
 * set filter shows as a chip that removes it. Search stays in the bar. Views
 * that do not fit beside the actions there take the line, and the actions go
 * under them.
 *
 * A filter that is not a list of options gives its own control (`render`) and
 * says its value in words (`summarise`): a date range, a price range.
 */
export function FilterBar<View extends string = string>({
	views,
	view,
	onViewChange,
	query = "",
	onQueryChange,
	searchPlaceholder = "Search",
	filters = [],
	values = {},
	onValuesChange,
	results,
	actions,
	viewsLabel = "Views",
	filtersLabel = "Filters",
	clearLabel = "Clear filters",
	doneLabel = "Done",
	removeLabel = (filter) => `Remove ${filter}`,
	className,
	...props
}: FilterBarProps<View>) {
	const tier = useTypeTier()
	const viewsRef = useRef<HTMLDivElement>(null)
	const fade = useEdgeFade(viewsRef, "horizontal")
	const filtersButtonRef = useRef<HTMLButtonElement>(null)
	const filterRowRef = useRef<HTMLDivElement>(null)

	const chosenFor = (filter: AnyFilter) => values[filter.id] ?? []
	const set = filters.filter((filter) => chosenFor(filter).length > 0)

	function setFilter(id: string, chosen: string[]) {
		const next = { ...values }
		if (chosen.length > 0) next[id] = chosen
		else delete next[id]
		onValuesChange?.(next)
	}

	/** Unsets the bar's own filters and leaves any other key the app keeps in `values`. */
	function clearFilters() {
		const next = { ...values }
		for (const filter of filters) delete next[filter.id]
		onValuesChange?.(next)
	}

	/**
	 * Clear and the chips remove themselves when pressed, which would drop focus
	 * to the page. It goes to the filters instead: the Filters button, or the
	 * first trigger when the bar is wide and that button is not displayed (an
	 * undisplayed element refuses focus).
	 */
	function focusFilters() {
		filtersButtonRef.current?.focus()
		if (document.activeElement !== filtersButtonRef.current) {
			filterRowRef.current?.querySelector<HTMLElement>("button")?.focus()
		}
	}

	const hasViews = views !== undefined && views.length > 0
	const hasFilters = filters.length > 0
	const hasResults = results !== undefined && results !== null
	const hasSecondLine = onQueryChange !== undefined || hasFilters || hasResults || (!hasViews && Boolean(actions))
	const actionSlot = actions ? (
		<div data-slot="filter-bar-actions" className="ms-auto flex shrink-0 items-center gap-2">
			{actions}
		</div>
	) : null

	return (
		<div
			role="group"
			data-slot="filter-bar"
			className={cn("@container/filter-bar flex w-full min-w-0 flex-col gap-3", className)}
			{...props}
		>
			{hasViews ? (
				// Wraps when narrow, by content: views and actions that fit share the
				// line, and views that do not take it whole.
				<div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 @xl/filter-bar:flex-nowrap">
					{/* Many views scroll sideways and fade at the cut edge, and a view
					    reached by the arrow keys stops clear of the fade (scroll-px). The padding, given
					    back by the margin, is room for a focus ring the scroll box would clip. */}
					<div
						ref={viewsRef}
						onScroll={fade.sync}
						// The arrow keys move focus without scrolling, which left a view
						// past the edge focused and out of sight.
						onFocus={(event) => event.target.scrollIntoView?.({ block: "nearest", inline: "nearest" })}
						style={fade.style}
						className="-m-0.5 min-w-0 overflow-x-auto scroll-px-7 p-0.5 scrollbar-hidden"
					>
						<ToggleGroup
							aria-label={viewsLabel}
							value={view === undefined ? [] : [view]}
							// Pressing the current view reports nothing: a list always shows a view.
							onValueChange={([next]) => {
								if (next !== undefined) onViewChange?.(next as View)
							}}
						>
							{views.map((item) => (
								<Toggle key={item.value} value={item.value} className="shrink-0 whitespace-nowrap">
									{item.label}
									{item.count === undefined ? null : (
										<span className="text-muted-foreground tabular-nums">{item.count}</span>
									)}
								</Toggle>
							))}
						</ToggleGroup>
					</div>
					{actionSlot}
				</div>
			) : null}

			{hasSecondLine ? (
				<div className="flex min-w-0 flex-wrap items-center gap-2">
					{onQueryChange || hasFilters ? (
						<div className="flex w-full min-w-0 items-center gap-2 @xl/filter-bar:contents">
							{onQueryChange ? (
								<SearchInput
									size="sm"
									value={query}
									onValueChange={onQueryChange}
									placeholder={searchPlaceholder}
									aria-label={searchPlaceholder}
									className="min-w-0 flex-1 @xl/filter-bar:w-56 @xl/filter-bar:flex-none"
									// The views' tier. SearchInput's touch tier (16px and up, so iOS
									// does not zoom) is a separate class and still applies on a phone.
									inputClassName={tier.control}
								/>
							) : null}
							{hasFilters ? (
								<Sheet>
									<SheetTrigger
										render={
											<Button
												ref={filtersButtonRef}
												variant="outline"
												size="sm"
												iconStart={<Icon name="filter" />}
												className="shrink-0 @xl/filter-bar:hidden"
											/>
										}
									>
										{filtersLabel}
										{set.length > 0 ? (
											<NotificationBadge tone="primary" count={set.length} aria-hidden={false} />
										) : null}
									</SheetTrigger>
									<SheetContent side="bottom">
										<SheetHeader>
											<SheetTitle>{filtersLabel}</SheetTitle>
											{/* The bar behind an open sheet is hidden from assistive tech, so
											    its count cannot speak. This one does, while the filters change. */}
											{hasResults ? (
												<p role="status" className="text-body-sm text-muted-foreground tabular-nums">
													{results}
												</p>
											) : null}
										</SheetHeader>
										{filters.map((filter) => {
											const control = {
												chosen: chosenFor(filter),
												onChosenChange: (chosen: string[]) => setFilter(filter.id, chosen),
											}
											return isCustom(filter) ? (
												<CustomFilterField key={filter.id} filter={filter} {...control} />
											) : (
												<Field key={filter.id} label={filter.label}>
													<FilterSelect layout="field" filter={filter} {...control} />
												</Field>
											)
										})}
										<SheetFooter>
											{/* Disabled, not removed: the sheet keeps its height and focus its place. */}
											<Button variant="secondary" disabled={set.length === 0} onClick={clearFilters}>
												{clearLabel}
											</Button>
											<SheetClose render={<Button>{doneLabel}</Button>} />
										</SheetFooter>
									</SheetContent>
								</Sheet>
							) : null}
						</div>
					) : null}

					{hasFilters ? (
						<div ref={filterRowRef} className="hidden @xl/filter-bar:contents">
							{filters.map((filter) => {
								const control = {
									chosen: chosenFor(filter),
									onChosenChange: (chosen: string[]) => setFilter(filter.id, chosen),
								}
								return isCustom(filter) ? (
									<CustomFilterTrigger key={filter.id} filter={filter} {...control} />
								) : (
									<FilterSelect key={filter.id} layout="bar" filter={filter} {...control} />
								)
							})}
						</div>
					) : null}

					{set.length > 0 ? (
						<>
							{/* Narrow only: the wide bar's triggers already say this. */}
							<div data-slot="filter-bar-chips" className="contents @xl/filter-bar:hidden">
								{set.map((filter) => {
									const text = `${filter.label}: ${valueText(filter, chosenFor(filter))}`
									return (
										<Pill
											key={filter.id}
											aria-label={removeLabel(text)}
											onClick={() => {
												setFilter(filter.id, [])
												focusFilters()
											}}
										>
											{text}
											<Icon name="xmark" className="text-xs text-muted-foreground" />
										</Pill>
									)
								})}
							</div>
							<Button
								variant="ghost"
								size="sm"
								className={cn(tier.control, "text-muted-foreground")}
								onClick={() => {
									clearFilters()
									focusFilters()
								}}
							>
								{clearLabel}
							</Button>
						</>
					) : null}

					{hasResults ? (
						<p
							role="status"
							className={cn(
								tier.supporting,
								"ms-auto whitespace-nowrap text-muted-foreground tabular-nums first:ms-0",
								// Alone on its line in a narrow bar, the count starts where the list does.
								set.length === 0 && "@max-xl/filter-bar:ms-0",
							)}
						>
							{results}
						</p>
					) : null}

					{hasViews ? null : actionSlot && (
						<div className={cn("flex", hasResults ? "@max-xl/filter-bar:ms-auto" : "ms-auto")}>{actionSlot}</div>
					)}
				</div>
			) : null}
		</div>
	)
}
FilterBar.displayName = "FilterBar"
