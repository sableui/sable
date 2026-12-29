import { OnThisPage } from "./OnThisPage"
import {
	AppHeader,
	AppShell,
	Button,
	type CommandItem,
	CommandMenu,
	CommandMenuTrigger,
	cn,
	Icon,
	Region,
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
	Sidebar,
	SideNav,
	type SideNavActiveVariant,
	SideNavGroup,
	SideNavItem,
	TopBarLink,
	TopBarNav,
} from "@sableui/react"
import { type ReactNode, Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { CATALOG_BY_SLUG, SEARCH_DOCS } from "../lib/catalog"
import { SableLogo } from "./SableLogo"
import { GitHubLink } from "./GitHubLink"
import { CurrentRouteContext, PageTrailContext, type PageTrail, hrefFor, navigate } from "../lib/router"
import { makeDocsFilter } from "../lib/search"
import { useCustomizerActions } from "../customizer/CustomizerProvider"
import { SharedLookNotice } from "../customizer/SharedLookNotice"
import { WIDE, useMediaQuery } from "../lib/use-media-query"

/**
 * The Customize panel is closed on almost every visit, so its code (controls,
 * previews, export) loads when it is first wanted: on hover or focus of a
 * Customize button, or when a page opens it.
 */
const loadInspector = () => import("../customizer/Inspector")
const Inspector = lazy(() => loadInspector().then((module) => ({ default: module.Inspector })))


export interface NavItem {
	slug: string
	label: string
	/**
	 * Extra search terms for pages the registry knows nothing about. Component
	 * rows get theirs from `SEARCH_DOCS`; a Foundations page has no meta, so
	 * "spacing" would never find Dimensions without this.
	 */
	keywords?: string[]
	/**
	 * Sections of the page the palette can land on directly (`slug#id`). A page
	 * that covers many things (every CLI command, every skill mode) is otherwise
	 * one row: "doctor" found nothing, because no page is called doctor. Shown
	 * only once there is a query, so the unfiltered palette stays the nav.
	 */
	anchors?: { id: string; label: string; detail: string; keywords: string[] }[]
}
export interface NavSection {
	title: string
	items: NavItem[]
}

/**
 * A top-level area of the docs.
 *
 * The rail used to carry every section at once: ten Foundations pages, one
 * Patterns page, one References page, and 110 components in a single scroll.
 * The catalog is 90% of that list and 10% of what a first-time reader needs, so
 * everything else was effectively hidden behind it. Areas cut the rail down to
 * the one thing you are currently doing; the ⌘K palette still searches all of
 * them, so nothing became harder to reach.
 */
export interface NavArea {
	id: string
	label: string
	/** Where the top-bar link goes. */
	home: string
	sections: NavSection[]
}

/**
 * The Sable logo — goes home. Reused in the top bar + the mobile header.
 * SableLogo is the home link: the S, which turns into the sable character on
 * hover or keyboard focus (see components/SableLogo.tsx).
 */
function Brand() {
	return <SableLogo />
}

/**
 * The desktop top bar — brand, area nav, theme controls.
 *
 * It predates the library's TopBar, which grew out of the same need and also
 * carries the rail's offset. This one stays for what TopBar does not do: search
 * on the page's true centre, and a translucent, blurred surface with no rule.
 * The area links are TopBar's own.
 */
function TopBar({
	areas,
	activeArea,
	search,
	actions,
}: {
	areas: NavArea[]
	activeArea: string
	/** Centred between the sections and the actions. */
	search: ReactNode
	actions: ReactNode
}) {
	return (
		// No border: the header is separated by a translucent, blurred surface
		// rather than a rule, so content scrolling under it stays legible and the
		// page reads as one plane instead of three boxed regions.
		<header className="sticky top-0 z-(--z-nav) hidden h-[var(--nav-height,56px)] w-full shrink-0 bg-background/80 backdrop-blur-md lg:flex lg:items-center">
			{/* Three columns with equal outer tracks, so search sits on the page's
			    true centre however wide the sections or actions grow. */}
			<div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-6 px-5">
				<div className="flex items-center gap-6">
					<Brand />
					<TopBarNav aria-label="Sections">
						{areas.map((area) => (
							<TopBarLink
								key={area.id}
								href={hrefFor(area.home)}
								active={area.id === activeArea}
								aria-current={area.id === activeArea ? "true" : undefined}
								onClick={(event) => {
									if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
									event.preventDefault()
									navigate(area.home)
								}}
							>
								{area.label}
							</TopBarLink>
						))}
					</TopBarNav>
				</div>
				{search}
				<div className="flex items-center justify-end gap-1">{actions}</div>
			</div>
		</header>
	)
}

/**
 * The area nav for the mobile drawer, where the top bar is not rendered: the
 * same three destinations, as a list. The current area is marked by its ink,
 * not a fill, so the one filled row in the drawer is the current page.
 */
function AreaSwitcher({
	areas,
	activeArea,
	onSelect,
}: {
	areas: NavArea[]
	activeArea: string
	onSelect: (home: string) => void
}) {
	return (
		<SideNav aria-label="Sections" size="lg" className={cn(DRAWER_OUTSET, "mb-4 border-b border-hairline pb-4")}>
			{areas.map((area) => (
				<SideNavItem
					key={area.id}
					label={area.label}
					aria-current={area.id === activeArea ? "true" : undefined}
					className={cn("font-medium", area.id !== activeArea && "text-muted-foreground")}
					onClick={() => onSelect(area.home)}
				/>
			))}
		</SideNav>
	)
}

/**
 * A row's fill runs past the drawer's text edge by the row's own inset, so the
 * row labels, the group labels and the search field share one left edge.
 */
const DRAWER_OUTSET = "-mx-3"

/** Opens the Customize panel. `onOpen` marks an explicit open, which moves focus into the panel. */
function CustomizeToggle({ compact = false, onOpen }: { compact?: boolean; onOpen: () => void }) {
	const { open, setOpen } = useCustomizerActions()
	return (
		<Button
			variant={open ? "secondary" : "ghost"}
			size={compact ? "icon" : "sm"}
			aria-pressed={open}
			aria-label={compact ? "Customize" : undefined}
			// The panel returns focus here when it closes.
			data-customize-toggle=""
			// The compact (mobile) button is 40px; hit-target gives it the 44px touch floor.
			className={compact ? "hit-target" : undefined}
			onPointerEnter={loadInspector}
			onFocus={loadInspector}
			onClick={() => {
				if (!open) onOpen()
				setOpen(!open)
			}}
		>
			{/* Text on desktop; the compact (mobile) button needs a glyph to exist. */}
			{compact ? <Icon name="gear" /> : "Customize"}
		</Button>
	)
}

/**
 * Scrolls the rail (or the drawer) just far enough to show the current page's
 * row. Only the nav's own scroller moves: scrollIntoView may move the page too.
 */
function revealCurrentRow(nav: HTMLElement) {
	const row = nav.querySelector<HTMLElement>('[aria-current="page"]')
	let scroller = nav.parentElement
	while (scroller && scroller !== document.body && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
	if (!row || !scroller || scroller === document.body) return
	const at = row.getBoundingClientRect()
	const view = scroller.getBoundingClientRect()
	// A row's height of room, so the row never sits flush against the edge.
	const above = view.top + at.height - at.top
	const below = at.bottom + at.height - view.bottom
	if (above > 0) scroller.scrollTop -= above
	else if (below > 0) scroller.scrollTop += below
}

/**
 * The browse nav: a search trigger + the grouped catalog, built with Sable's own
 * `SideNav` / `SideNavGroup` / `SideNavItem` (the grouped sub-nav primitive). Used
 * inside the desktop `Sidebar` rail and the mobile drawer alike.
 */
/** The most pages an area can hold and still show every section open on the rail. */
const EXPANDED_LIMIT = 30

function DocsNav({
	sections,
	current,
	onSelect,
	onOpenSearch,
	activeVariant = "content",
	showSearch = true,
	size = "md",
}: {
	sections: NavSection[]
	current: string
	onSelect: (slug: string) => void
	onOpenSearch: () => void
	activeVariant?: SideNavActiveVariant
	/** The desktop header carries search; the mobile drawer keeps its own. */
	showSearch?: boolean
	/** The phone drawer takes `lg`: 16px rows at a touch height. The desktop rail stays `md`. */
	size?: "md" | "lg"
}) {
	// A long area (Components) folds by section. One section has nothing to fold.
	const collapsible = sections.length > 1
	// One section open at a time by default: the one holding the current page,
	// which on an area's home is its first. A reader may open more by hand.
	const currentSection = sections.find((section) => section.items.some((item) => item.slug === current))?.title ?? sections[0]?.title
	// A short area (Docs: about twenty pages) shows its whole map on the desktop
	// rail. A long one (Components) would run thousands of pixels, and the phone
	// drawer is short, so those keep one section open at a time.
	const expanded = size === "md" && sections.reduce((count, section) => count + section.items.length, 0) <= EXPANDED_LIMIT
	const [open, setOpen] = useState<ReadonlySet<string>>(
		() => new Set(expanded ? sections.map((section) => section.title) : currentSection ? [currentSection] : []),
	)
	// Arriving in another section (a link, search, back) folds the rest and
	// opens that one, so the rail always shows where you are and stays short.
	const lastSection = useRef(currentSection)
	useEffect(() => {
		if (lastSection.current === currentSection) return
		lastSection.current = currentSection
		if (expanded) setOpen((prev) => (currentSection && !prev.has(currentSection) ? new Set(prev).add(currentSection) : prev))
		else setOpen(new Set(currentSection ? [currentSection] : []))
	}, [currentSection, expanded])
	const toggle = (title: string, next: boolean) =>
		setOpen((prev) => {
			const set = new Set(prev)
			if (next) set.add(title)
			else set.delete(title)
			return set
		})
	// A long section runs past the window: arriving on a page whose row is out
	// of sight brings the row into view, once its section has finished opening.
	const nav = useRef<HTMLDivElement>(null)
	useEffect(() => {
		let live = true
		const frame = requestAnimationFrame(() => {
			const moving = nav.current?.getAnimations({ subtree: true }) ?? []
			void Promise.allSettled(moving.map((animation) => animation.finished)).then(() => {
				if (live && nav.current) revealCurrentRow(nav.current)
			})
		})
		return () => {
			live = false
			cancelAnimationFrame(frame)
		}
	}, [current])
	return (
		<div ref={nav} className="flex flex-col gap-4">
			{showSearch ? (
				// The drawer's own trigger. Its ⌘K listener and the top bar's are both
				// mounted while the drawer is open; the first claims the keystroke, so
				// it fires once.
				<CommandMenuTrigger size={size === "lg" ? "md" : "sm"} onOpen={onOpenSearch} />
			) : null}
			{/* gap-6 separates plain groups. Folding groups sit close: a closed one
			    is a single row, and its label's own top padding spaces an open one. */}
			<SideNav aria-label="Documentation" size={size} className={cn(collapsible ? "gap-1" : "gap-6", size === "lg" && DRAWER_OUTSET)} activeVariant={activeVariant}>
				{sections.map((section) => (
					<SideNavGroup
						key={section.title}
						label={section.title}
						collapsible={collapsible}
						open={!collapsible || open.has(section.title)}
						onOpenChange={(next) => toggle(section.title, next)}
					>
						{section.items.map((item) => (
							<SideNavItem
								key={item.slug}
								className="scroll-my-1"
								label={item.label}
								active={current === item.slug}
								// A real link: crawlable, middle-clickable, copyable. The click
								// is still routed in-app (onSelect also closes the drawer).
								render={<a href={hrefFor(item.slug)} />}
								onClick={(event) => {
									if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
									event.preventDefault()
									onSelect(item.slug)
								}}
							/>
						))}
					</SideNavGroup>
				))}
			</SideNav>
		</div>
	)
}

export function DocsShell({
	areas,
	current,
	max = "content",
	bare = false,
	gallery = false,
	title,
	children,
}: {
	areas: NavArea[]
	current: string
	/**
	 * The homepage: the same header (so nothing jumps between home and docs),
	 * with no rail, no area marked current, and the page owning its full width
	 * and entrance.
	 */
	bare?: boolean
	/** A gallery page: the wide pane, with no reading column and no section rail. */
	gallery?: boolean
	/** Document title; defaults to the route's h1 followed by "— Sable". */
	title?: string
	/**
	 * Reading width for this route, named by ROLE.
	 *
	 * It used to be `max="64rem"` — a raw value, applied to every route at once.
	 * That is the exact thing `building-a-page.md` tells readers not to do
	 * ("width capped BY ROLE, never globally"), and the docs published that
	 * sentence while doing the opposite one component away. A raw value also
	 * opts the whole site out of theming: `--region-content` is 56rem in
	 * Sable and 960px in Ember, and a hardcoded 64rem ignores both.
	 *
	 * Prose routes take `content`; the catalog and playground take `wide`
	 * because a three-column grid of tiles is a different kind of surface.
	 */
	max?: "prose" | "form" | "feed" | "content" | "wide" | "full" | (string & {})
	children: ReactNode
}) {
	const [mobileOpen, setMobileOpen] = useState(false)
	const customizer = useCustomizerActions()
	const wide = useMediaQuery(WIDE)
	// Focus moves into the panel only when someone opened it (not when the
	// canvas opens it on arrival), and comes back to the visible toggle on close.
	const [focusPanel, setFocusPanel] = useState(false)
	const openedByToggle = useCallback(() => setFocusPanel(true), [])
	const { setOpen: setCustomizeOpen } = customizer
	const closeCustomize = useCallback(() => {
		setCustomizeOpen(false)
		setFocusPanel(false)
		requestAnimationFrame(() => {
			const toggles = document.querySelectorAll<HTMLElement>("[data-customize-toggle]")
			Array.from(toggles).find((toggle) => toggle.offsetParent !== null)?.focus()
		})
	}, [setCustomizeOpen])
	const [searchOpen, setSearchOpen] = useState(false)
	// app.css keeps the page's scrollbar gutter under this shell. On <html> itself
	// and before paint: a :has() there is re-matched on every DOM change.
	useLayoutEffect(() => {
		const root = document.documentElement
		root.toggleAttribute("data-docs-shell", true)
		return () => root.removeAttribute("data-docs-shell")
	}, [])
	// app.css lets off-screen sections skip a look change while the panel is open.
	useLayoutEffect(() => {
		document.documentElement.toggleAttribute("data-customize-open", customizer.open)
		return () => document.documentElement.removeAttribute("data-customize-open")
	}, [customizer.open])
	const routeContent = useRef<HTMLDivElement>(null)
	// A reading page: one text column with its sections in a rail beside it.
	const reading = !bare && !gallery && max !== "full"
	const previousRoute = useRef(current)
	useEffect(() => {
		const changed = previousRoute.current !== current
		previousRoute.current = current
		const content = routeContent.current
		if (!content) return
		const announce = () => {
			const heading = content.querySelector("h1")
			if (!heading) return false
			document.title = title ?? `${heading.textContent?.trim()} — Sable`
			if (changed) {
				heading.tabIndex = -1
				// Focus lands here for screen readers; a title is not a control, so it takes no ring.
				heading.style.outline = "none"
				heading.focus({ preventScroll: true })
			}
			return true
		}
		if (announce()) return
		// A code-split route may still show its loading state when the effect runs.
		const observer = new MutationObserver(() => { if (announce()) observer.disconnect() })
		observer.observe(content, { childList: true, subtree: true })
		return () => observer.disconnect()
	}, [current, title])

	// Which area owns the current route. Falling back to the first area (rather
	// than to an empty rail) keeps an unknown slug — which App resolves to the
	// introduction — looking like the page it actually rendered.
	const activeArea = useMemo(() => {
		const owner = areas.find((area) =>
			area.sections.some((section) =>
				section.items.some((item) => item.slug === current),
			),
		)
		return owner ?? areas[0]
	}, [areas, current])

	const sections = activeArea.sections
	// Every page in a group gets a trail, the area's home included: an area's
	// home is an ordinary page (Components opens on Button), not an overview.
	// A single-page area (Canvas) has nothing to place the page within.
	const trail = useMemo<PageTrail | null>(() => {
		if (activeArea.sections.flatMap((section) => section.items).length < 2) return null
		const group = activeArea.sections.find((section) =>
			section.items.some((item) => item.slug === current),
		)
		return group
			? { area: { label: activeArea.label, href: hrefFor(activeArea.home) }, group: group.title }
			: null
	}, [activeArea, current])
	// An area that is a single page (Canvas) has nothing to browse: no rail.
	const rail = !bare && sections.flatMap((section) => section.items).length > 1
	const allSections = useMemo(
		() => areas.flatMap((area) => area.sections),
		[areas],
	)

	// Every nav entry becomes a command. Selecting one navigates and closes the
	// mobile drawer (the palette closes itself). Component rows carry their
	// summary as `detail`, which is what makes a widened search legible: a query
	// that matched on a keyword otherwise returns rows with no visible reason.
	// The palette searches EVERY area, not the visible rail — narrowing the rail
	// was the point, and a palette that narrowed with it would just move the
	// burial rather than fix it.
	const commandItems = useMemo<CommandItem[]>(
		() =>
			allSections.flatMap((section) =>
				section.items.flatMap((item) => [
					{
						id: item.slug,
						group: section.title,
						label: item.label,
						detail: CATALOG_BY_SLUG[item.slug]?.summary,
						onSelect: () => {
							navigate(item.slug)
							setMobileOpen(false)
						},
					},
					// Section anchors follow their page, so a tie keeps the page first.
					...(item.anchors ?? []).map((anchor) => ({
						id: `${item.slug}#${anchor.id}`,
						group: section.title,
						label: anchor.label,
						detail: anchor.detail,
						onSelect: () => {
							navigate(`${item.slug}#${anchor.id}`)
							setMobileOpen(false)
						},
					})),
				]),
			),
		[allSections],
	)

	// Searchable text per row: the registry's for components, the nav's own
	// keywords for the hand-listed pages and their anchors.
	const { haystacks, anchorIds } = useMemo(() => {
		const map: Record<string, string> = { ...SEARCH_DOCS }
		const anchors = new Set<string>()
		for (const section of allSections) {
			for (const item of section.items) {
				for (const anchor of item.anchors ?? []) {
					const id = `${item.slug}#${anchor.id}`
					anchors.add(id)
					map[id] = [anchor.label, anchor.detail, item.label, ...anchor.keywords].join(" ").toLowerCase()
				}
				if (map[item.slug]) continue
				map[item.slug] = [item.label, section.title, ...(item.keywords ?? [])]
					.join(" ")
					.toLowerCase()
			}
		}
		return { haystacks: map, anchorIds: anchors }
	}, [allSections])

	const filter = useMemo(() => makeDocsFilter(haystacks, anchorIds), [haystacks, anchorIds])

	const openSearch = () => setSearchOpen(true)

	return (
		<AppShell
			header={
				<>
					<TopBar
						areas={areas}
						activeArea={bare ? "" : activeArea.id}
						search={
							// Also owns ⌘K / Ctrl+K for the whole site: the top bar is
							// mounted at every width (only hidden below lg), so the
							// shortcut works on mobile too.
							// Narrower at lg, where the sections would push w-72 off centre.
							<CommandMenuTrigger size="sm" onOpen={openSearch} className="w-64 xl:w-72" />
						}
						actions={
							<>
								<GitHubLink />
								<CustomizeToggle onOpen={openedByToggle} />
							</>
						}
					/>
					<AppHeader
						leading={
							// Mobile: a drawer holds the full nav + search trigger.
							<Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
								<SheetTrigger
									render={
										<Button
											variant="ghost"
											size="icon"
											aria-label="Open navigation"
											// A 40px button; hit-target gives it the 44px touch floor.
											className="hit-target"
										>
											<Icon name="bars" className="text-lg" />
										</Button>
									}
								/>
								<SheetContent
									side="left"
									// The area switcher fills the top row, where the built-in close would sit.
									showCloseButton={false}
									className="w-[320px] overflow-y-auto p-4 scrollbar-quiet"
								>
									<SheetTitle className="sr-only">Documentation navigation</SheetTitle>
									<AreaSwitcher
										areas={areas}
										activeArea={bare ? "" : activeArea.id}
										onSelect={(home) => {
											navigate(home)
											setMobileOpen(false)
										}}
									/>
									<DocsNav
										size="lg"
										sections={sections}
										current={current}
										onSelect={(slug) => {
											navigate(slug)
											setMobileOpen(false)
										}}
										onOpenSearch={() => {
											setMobileOpen(false)
											openSearch()
										}}
									/>
								</SheetContent>
							</Sheet>
						}
						title={<Brand />}
						actions={<><GitHubLink compact /><CustomizeToggle compact onOpen={openedByToggle} /></>}
						className="border-b-0 bg-background/80 backdrop-blur-md"
					/>
				</>
			}
			sidebar={!rail ? undefined : (
				/*
				 * The rail is `sticky top-0 h-screen` by default, which would slide it
				 * under the top bar. Offsetting both the stick point and the height by
				 * the nav height is the whole coupling between the two.
				 */
				// On the page's own surface: a preset's tinted or dark rail (Verdant,
				// Meridian) is for a full-height rail, and starting it under the
				// full-width top bar read as a pasted-on column.
				<Sidebar surface="page" className="lg:top-[var(--nav-height,56px)] lg:h-[calc(100vh-var(--nav-height,56px))]">
					<div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-4 scrollbar-quiet">
						<DocsNav
							// A new area starts from its own open sections.
							key={activeArea.id}
							sections={sections}
							current={current}
							onSelect={navigate}
							onOpenSearch={openSearch}
							showSearch={false}
							activeVariant="content"
						/>
					</div>
				</Sidebar>
			)}
			overlays={
				// The one command palette, opened by ⌘K or either search trigger.
				<CommandMenu
					open={searchOpen}
					onOpenChange={setSearchOpen}
					items={commandItems}
					filter={filter}
					placeholder="Search components and docs…"
					emptyMessage="Nothing matches that."
				/>
			}
		>
			{/* While the inspector is open on desktop, its column is reserved so the
			    page reflows beside it rather than sliding under it — the same
			    arrangement on every page, the canvas included.Padding (not a narrower
			    Region) keeps the reading width rule intact: the Region still caps
			    by role, it just centres in the space that is left. */}
			<div
				className={cn(
					"motion-interactive",
					customizer.open ? "lg:pe-[356px]" : "",
				)}
				style={{ transitionProperty: "padding" }}
			>
				{/* A share link replaced the reader's own look: offer it back. */}
				<SharedLookNotice />
				{bare ? (
					<div key={current} ref={routeContent}>
						<CurrentRouteContext.Provider value={current}>
							<PageTrailContext.Provider value={trail}>{children}</PageTrailContext.Provider>
						</CurrentRouteContext.Provider>
					</div>
				) : (
					<Region max={max} className="box-border py-10 lg:py-14">
						{/* Re-keyed per route so each navigation plays a soft entrance. */}
						{/* The rail gives way to the Customize panel: both will not fit beside the text. */}
						<div className={reading && !customizer.open ? "xl:grid xl:grid-cols-[minmax(0,var(--docs-text))_15rem] xl:gap-12" : undefined}>
							<div key={current} ref={routeContent} className={cn("min-w-0 animate-fade-up", reading && "docs-reading")}>
								<CurrentRouteContext.Provider value={current}>
									<PageTrailContext.Provider value={trail}>{children}</PageTrailContext.Provider>
								</CurrentRouteContext.Provider>
							</div>
							{reading && !customizer.open ? (
								<div className="sticky top-[calc(var(--nav-height,56px)+--spacing(10))] hidden self-start overflow-y-auto scrollbar-quiet xl:block xl:max-h-[calc(100dvh-var(--nav-height,56px)---spacing(20))]">
									<OnThisPage key={current} container={routeContent} />
								</div>
							) : null}
						</div>
					</Region>
				)}
			</div>
			{/* Floating, not docked: the inspector hovers over the page like a
			    design tool's panel. On desktop the page makes room for it (above);
			    on small screens there is no room beside the page, so it is a whole
			    settings view instead: tune, close, see the result. */}
			{wide ? (
				customizer.open ? (
					<Suspense fallback={null}>
						<Inspector
							autoFocus={focusPanel}
							onClose={closeCustomize}
							className="motion-pop fixed top-[calc(var(--nav-height,56px)+12px)] right-4 bottom-4 z-(--z-overlay) w-[340px]"
						/>
					</Suspense>
				) : null
			) : (
				// A bottom sheet that rests at half height, so the canvas stays in
				// view above the controls while you tune; drag it up for the whole
				// panel. Not modal: the page above scrolls and stays live.
				<Sheet
					open={customizer.open}
					onOpenChange={(next) => (next ? customizer.setOpen(true) : closeCustomize())}
					snapPoints={[0.5, 1]}
					defaultSnapPoint={0.5}
					modal={false}
				>
					{/* The sheet keeps its own height, grip and snap padding: zeroing them hid
					    the grip and left a blank strip under the footer. Only the sides go
					    flush, since the panel's bars and rules run edge to edge. */}
					<SheetContent side="bottom" className="gap-2 px-0 [--sheet-p:--spacing(3)]">
						<SheetTitle className="sr-only">Customize</SheetTitle>
						{customizer.open ? (
							<Suspense fallback={null}>
								<Inspector floating={false} onClose={closeCustomize} className="min-h-0 flex-1 ring-0" />
							</Suspense>
						) : null}
					</SheetContent>
				</Sheet>
			)}
		</AppShell>
	)
}
