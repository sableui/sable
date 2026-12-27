import {
	BreadcrumbItem,
	BreadcrumbLink,
	Breadcrumbs,
	BreadcrumbSeparator,
	Button,
	ButtonGroup,
	Code,
	CodeBlock,
	Collapsible,
	CollapsibleIndicator,
	CollapsiblePanel,
	CollapsibleTrigger,
	Icon,
	Menu,
	MenuContent,
	MenuItem,
	MenuLinkItem,
	MenuSeparator,
	MenuTrigger,
	PageHeader as SablePageHeader,
	SectionHeader,
	Tabs,
	TabsList,
	TabsPanel,
	TabsTrigger,
	useCopy,
	cn,
	componentGuidance,
	componentLabel,
	componentSlug,
} from "@sableui/react"
import type { ComponentMeta } from "@sableui/react"
import { brandIconSet } from "@sableui/react/icons/brands"
import { type ComponentType, type ReactNode, Suspense, useContext, useEffect, useState } from "react"
import { DESIGN_NOTES } from "../content/design-notes"
import { CATALOG_BY_SLUG } from "../lib/catalog"
import { markdownTwinFor } from "../lib/markdown-twins"
import { lazyRoute } from "../lib/lazy-route"
import { hasPreview, PREVIEW_LOADERS } from "../lib/previews"
import type { PreviewSlug } from "../lib/preview-index"
import site from "../site-meta.json"
import { CurrentRouteContext, PageTrailContext, hrefFor } from "../lib/router"
import { codeSpans, slugifyHeading } from "./Markdown"
import { PreviewMotionMenu, PreviewMotionScope, PreviewReplayButton, usePreviewMotion } from "./preview-motion"
import { ReadingTable } from "./ReadingTable"

export function PageHeader({
	title,
	lede,
}: {
	title: string
	lede?: string
}) {
	const route = useContext(CurrentRouteContext)
	const trail = useContext(PageTrailContext)
	const twin = route ? markdownTwinFor(route) : null
	return (
		<>
			{/* A breadcrumb, not an eyebrow. The sidebar says where a page
			    lives, but a reader on a direct link (or a narrow screen, where the
			    rail is a drawer) never sees it. The trail names the area and the
			    nav group; the group is text, since groups have no page of their own. */}
			{trail ? (
				<Breadcrumbs className="mb-3">
					<BreadcrumbItem>
						<BreadcrumbLink href={trail.area.href}>{trail.area.label}</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem className="text-muted-foreground">{trail.group}</BreadcrumbItem>
				</Breadcrumbs>
			) : null}
			{/* Sable's own PageHeader (its h1, its wrapping title), dogfooded; the
			    docs only set the measure, the space below, and a page-sized lede. */}
			<SablePageHeader
				title={title}
				description={lede && codeSpans(lede)}
				actions={twin ? <PageActions href={twin} /> : undefined}
				// The lede is set on the header's own paragraph, not a span of another
				// size inside it: two sizes in one line box make the line taller than
				// its line height.
				// The header spans the content column so its actions sit on the column's
				// edge; only the lede keeps the reading measure.
				// `_p`, not `>p`: the header nests its description beside the title.
				// The title's row is one control tall with or without actions, so it
				// sits at the same height on the pages that have none.
				className="mb-12 gap-3 pb-0 [&_h1]:flex [&_h1]:min-h-(--control-md) [&_h1]:items-center sm:[&_h1]:text-heading-1 [&_p]:max-w-(--measure-prose) [&_p]:text-body-lg"
			/>
		</>
	)
}

/**
 * Open a desktop app's deep link, falling back to its web URL.
 *
 * A page cannot ask which apps are installed, so this infers it: launching an
 * app takes focus from the page, and an unregistered scheme does nothing. No
 * blur within the window means no app, and the web URL opens instead. It is a
 * heuristic, and it errs toward opening the web: Chrome asks "Open Claude?"
 * the first time, and a confirm slower than the window opens both. The new tab
 * opens after the click, inside the browser's activation window (about five
 * seconds); if it is blocked anyway, this tab navigates rather than doing
 * nothing.
 */
function openPreferringDesktop(appUrl: string, webUrl: string, waitMs = 1500) {
	let left = false
	const onLeave = () => {
		left = true
	}
	window.addEventListener("blur", onLeave, { once: true })
	document.addEventListener("visibilitychange", onLeave, { once: true })
	// The probe navigates a hidden frame, never this tab: a browser that
	// answers an unregistered scheme with an error page (Firefox) would
	// otherwise unload the docs, and the web fallback with them.
	const probe = document.createElement("iframe")
	probe.hidden = true
	probe.src = appUrl
	document.body.append(probe)
	window.setTimeout(() => {
		probe.remove()
		window.removeEventListener("blur", onLeave)
		document.removeEventListener("visibilitychange", onLeave)
		if (left) return
		// Not the "noopener" feature: with it, open() returns null even on
		// success, which reads as blocked and navigates this tab as well.
		const tab = window.open(webUrl, "_blank")
		if (tab) tab.opener = null
		else window.location.href = webUrl
	}, waitMs)
}

/** What a new Sable app runs first; the menu hands it over with the page. */
const SETUP_COMMAND = "pnpm add @sableui/react && pnpm exec sable init"

/**
 * The page, handed to an agent: copy it as markdown, open the file, or start a
 * chat that reads it. A split button, so the common action is one click and
 * the rest sit one click behind the chevron.
 *
 * The file is fetched on click, not on every page view; `useCopy` hands the
 * pending text to the clipboard inside the click. A dev server answers a
 * missing file with the app's HTML, so anything that is not markdown fails the
 * copy rather than putting a page of HTML on the clipboard.
 *
 * The chat links name the public URL, never this tab's origin: an assistant
 * cannot read a localhost page, and the published twin is the same file.
 */
function PageActions({ href }: { href: string }) {
	const { copy, copied } = useCopy(() =>
		fetch(href).then((response) =>
			response.ok && !response.headers.get("content-type")?.includes("text/html")
				? response.text()
				: Promise.reject(new Error(`${href}: ${response.status}`)),
		),
	)
	const setup = useCopy(SETUP_COMMAND)
	const ask = encodeURIComponent(`Read ${site.origin.replace(/\/+$/, "")}${href} so I can ask questions about it.`)
	const claudeMark = brandIconSet({ name: "claude", variant: "brands", title: "" })
	return (
		<ButtonGroup aria-label="Page actions">
			<Button variant="secondary" size="sm" iconStart={<Icon name={copied ? "check" : "copy"} />} onClick={copy}>
				{/* Both labels share one grid cell, so the button keeps the width of
				    the longer one: swapped in place, "Copied" shrank it by 20px and
				    slid the menu button beside it under the pointer. */}
				<span className="grid">
					<span className={cn("col-start-1 row-start-1", copied && "invisible")}>Copy page</span>
					<span className={cn("col-start-1 row-start-1", !copied && "invisible")}>Copied</span>
				</span>
			</Button>
			<Menu>
				<MenuTrigger render={<Button variant="secondary" size="icon-sm" aria-label="More page actions" />}>
					<Icon name="chevron-down" />
				</MenuTrigger>
				<MenuContent align="end" className="w-80">
					<MenuItem icon={<Icon name="copy" />} description="Copy page as Markdown for LLMs" onClick={copy}>
						Copy page
					</MenuItem>
					<MenuLinkItem icon={<Icon name="file" />} description="View this page as plain text" href={href} target="_blank">
						View as Markdown
					</MenuLinkItem>
					<MenuSeparator />
					<MenuLinkItem
						icon={<Icon name="comment" />}
						description="Ask questions about this page"
						href={`https://chatgpt.com/?hints=search&q=${ask}`}
						target="_blank"
					>
						Open in ChatGPT
					</MenuLinkItem>
					<MenuLinkItem
						icon={claudeMark}
						description="Ask questions about this page"
						href={`https://claude.ai/new?q=${ask}`}
						target="_blank"
						onClick={(event) => {
							// A plain click tries the desktop app first; a modified click
							// (new tab, new window) is the user choosing the web, so it
							// stays an ordinary link.
							if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
							event.preventDefault()
							openPreferringDesktop(`claude://claude.ai/new?q=${ask}`, `https://claude.ai/new?q=${ask}`)
						}}
					>
						Open in Claude
					</MenuLinkItem>
					<MenuSeparator />
					<MenuItem
						icon={<Icon name={setup.copied ? "check" : "download"} />}
						description="Install Sable and connect your agent"
						onClick={setup.copy}
					>
						Copy setup command
					</MenuItem>
				</MenuContent>
			</Menu>
		</ButtonGroup>
	)
}

export function Section({
	id,
	title,
	description,
	children,
}: {
	/** An anchor (`/page#id`): the search palette lands on sections that have one. */
	id?: string
	title: string
	/** A string's `code spans` are set as code. */
	description?: ReactNode
	children?: ReactNode
}) {
	return (
		<section id={id ?? slugifyHeading(title)} data-toc={title} className="mt-14 scroll-mt-24 first:mt-0">
			{/* Sable's own SectionHeader, dogfooded; the docs set the measure and a
			    reading-size description. Its tier is the guides' h2 too (Markdown). */}
			<SectionHeader
				title={title}
				description={typeof description === "string" ? codeSpans(description) : description}
				// The line under a section's heading is the section's first paragraph,
				// so it reads in the body colour like the paragraphs after it.
				className="max-w-(--measure-prose) [&_p]:text-body-md [&_p]:text-foreground"
			/>
			{/* Stacked with one gap, so consecutive examples never touch. Example
			    applies its className to the stage INSIDE its frame, so a margin
			    passed to it spaced the content, not the boxes. */}
			{children ? <div className="docs-section-body mt-4 grid min-w-0 gap-4">{children}</div> : null}
		</section>
	)
}

// clip, not hidden: a hidden frame is a scroll container, which holds anything
// sticky inside it (a stacked DataTable's group headings) to itself. min-w-0
// because a clipped grid item no longer shrinks below its content on its own.
const EXAMPLE_FRAME = "min-w-0 overflow-clip rounded-xl border border-border"

/**
 * A live demo frame with an optional code caption beneath.
 *
 * The caption is Sable's own `CodeBlock` — which brings the copy affordance
 * with it. The docs shipped a hand-rolled `<pre>` here for a long time while
 * documenting a copy button two routes away, so the one page in the world that
 * exists to demonstrate the component was the one page not using it. Anything
 * the caption needs (a filename bar, a different scroll cap) belongs in
 * `CodeBlock`, where consumers get it too.
 *
 * A frame with code also carries the preview's motion level (see
 * preview-motion), with the copy button, on the Preview tab only. Replay is
 * opt-in (`replayable` or `onReplay`) and sits beside it: only a preview that
 * plays something on its own has anything to replay.
 *
 * With or without code, a frame is one undivided box: whatever controls it has
 * stand in one row at the top of the stage, and a frame with none is the stage
 * alone. Only a `flush` demo, which runs to the frame's edges, takes a rule
 * under that row.
 *
 * `rounded-none border-0` is a seam override, not a restyle: the frame
 * already owns the outer radius and border, so the block joins it flush.
 */
export function Example({
	children,
	code,
	className,
	flush = false,
	onReplay,
	replayable = false,
	motionControl,
}: {
	children: ReactNode
	/**
	 * The source shown on the Code tab and copied by Copy. A loader instead of
	 * a string fetches it only when the tab opens or Copy is pressed, for a
	 * page of many examples whose source would otherwise ship with the page.
	 */
	code?: string | (() => Promise<string>)
	className?: string
	flush?: boolean
	/**
	 * A time-based demo that restarts itself (a stream, a sequence of steps):
	 * Replay calls this instead of remounting the preview. Implies `replayable`.
	 */
	onReplay?: () => void
	/**
	 * Offer Replay, which remounts the preview so its arrival plays again. Only
	 * for a preview that plays something on its own — a chart drawing on, a
	 * reveal. A demo that moves only when the reader acts has nothing to replay.
	 */
	replayable?: boolean
	/**
	 * Offer the per-preview motion level. On by default for a frame with code
	 * or Replay; a code-less frame asks for it with `motionControl`. Off for a
	 * demo that sets its own levels (the Motion page's side-by-side), where a
	 * scope around both halves would only confuse the comparison.
	 */
	motionControl?: boolean
}) {
	const { copy, copied } = useCopy(code ?? "")
	const motion = usePreviewMotion()
	const [tab, setTab] = useState("preview")
	const replay = onReplay ?? (replayable ? motion.replay : undefined)
	const leveled = motionControl ?? Boolean(code || replay)
	// A caller's onReplay re-keys its own demo; only the generic replay re-keys here.
	const preview = leveled ? (
		<PreviewMotionScope level={motion.level} replayKey={onReplay ? 0 : motion.replayKey}>
			{children}
		</PreviewMotionScope>
	) : (
		children
	)
	const menu = leveled ? <PreviewMotionMenu level={motion.level} onLevelChange={motion.setLevel} /> : null
	const replayButton = replay ? <PreviewReplayButton onReplay={replay} /> : null
	const hasBar = Boolean(code || menu || replayButton)
	const bar = cn("flex items-center justify-between gap-2 px-2 py-2", flush && "border-b border-border")
	const stage = (
		<div
			className={cn(
				flush
					? "bg-background"
					: "flex min-h-40 flex-wrap items-center justify-center gap-4 bg-background p-6 md:p-10",
				// The row above already gives the demo its room.
				hasBar && !flush && "pt-4 md:pt-4",
				className,
			)}
		>
			{preview}
		</div>
	)
	if (!code) {
		return (
			<div data-docs-example className={EXAMPLE_FRAME}>
				{hasBar ? (
					<div className={bar}>
						<div className="ms-auto flex items-center gap-1">
							{menu}
							{replayButton}
						</div>
					</div>
				) : null}
				{stage}
			</div>
		)
	}
	// Preview first, code one click away — browsing stays visual, and the code is
	// still the same copyable CodeBlock (copy lives in the header, both tabs).
	return (
		<Tabs
			data-docs-example
			value={tab}
			onValueChange={(next) => setTab(String(next))}
			className={EXAMPLE_FRAME}
		>
			<div className={bar}>
				{/* Pill tabs take the theme's button shape, so they match the
				    buttons in the preview below and follow Customize's Button shape. */}
				<TabsList variant="pill">
					<TabsTrigger value="preview">Preview</TabsTrigger>
					<TabsTrigger value="code">Code</TabsTrigger>
				</TabsList>
				<div className="flex items-center gap-1">
					{/* Preview-only controls leave with the preview: on the Code tab
					    they would act on something the reader cannot see. */}
					{tab === "preview" ? (
						<>
							{menu}
							{replayButton}
						</>
					) : null}
					<Button variant="ghost" size="icon-sm" aria-label="Copy code" onClick={copy} className="text-muted-foreground">
						<Icon name={copied ? "check" : "copy"} />
					</Button>
				</div>
			</div>
			<TabsPanel value="preview" className="pt-0">
				{stage}
			</TabsPanel>
			<TabsPanel value="code" className="pt-0">
				{typeof code === "string" ? (
					<CodeBlock code={code} showCopy={false} className="max-h-[28rem] rounded-none border-0" />
				) : (
					<LoadedCode load={code} />
				)}
			</TabsPanel>
		</Tabs>
	)
}

/** An Example's source, fetched when its Code tab first opens (the panel mounts then). */
function LoadedCode({ load }: { load: () => Promise<string> }) {
	const [text, setText] = useState<string | null>(null)
	useEffect(() => {
		let live = true
		load().then((next) => {
			if (live) setText(next)
		})
		return () => {
			live = false
		}
	}, [load])
	// While the source loads the panel holds the height it will have: every
	// block's source runs past the 28rem cap, so the loaded panel is that tall.
	// Left at min-h-40, the frame collapsed on the click and jumped open when
	// the source arrived, moving every block below it twice. A min-height, not
	// a height: the Blocks page sets the panel's child to h-full, which wins.
	return (
		<CodeBlock
			code={text ?? ""}
			showCopy={false}
			aria-busy={text === null ? true : undefined}
			className={cn("max-h-[28rem] rounded-none border-0", text === null ? "min-h-[28rem]" : "min-h-40")}
		/>
	)
}

/**
 * The playground for a component, if one is registered — otherwise nothing.
 *
 * Rendering nothing rather than a "playground coming soon" panel is the same
 * rule the Playground page follows: the docs never advertise a surface that
 * does not work. Registering a preview in `lib/previews.tsx` (a module in
 * `lib/preview-entries/`, plus its loader) lights this up on
 * the component's page and in the gallery at the same time.
 */
export function ComponentPlayground({ meta }: { meta: ComponentMeta }) {
	const slug = componentSlug(meta.name)
	if (!hasPreview(slug)) return null
	const Loaded = playgroundFor(slug)
	return (
		<Section title="Playground">
			{/* Holds the playground's usual height while its module loads, so the
			    sections below do not jump when it arrives. */}
			<Suspense fallback={<div aria-busy="true" className="min-h-96 rounded-xl border border-border" />}>
				<Loaded />
			</Suspense>
		</Section>
	)
}

/**
 * One lazy component per slug, made once so React keeps it across renders.
 * The Playground and the slug's own preview module load together, on demand:
 * every page imports docs-ui, so a static preview table here put a preview
 * for every component on every page.
 */
const PLAYGROUNDS = new Map<PreviewSlug, ComponentType>()
function playgroundFor(slug: PreviewSlug): ComponentType {
	let Loaded = PLAYGROUNDS.get(slug)
	if (!Loaded) {
		Loaded = lazyRoute(async () => {
			const [{ Playground }, { default: entry }] = await Promise.all([import("./Playground"), PREVIEW_LOADERS[slug]()])
			return {
				default: function LoadedPlayground() {
					return (
						<Playground
							meta={entry.meta}
							render={entry.render}
							only={entry.only}
							initial={entry.initial}
							controls={entry.controls}
							text={entry.text}
							stageClassName={entry.stageClassName}
							fixed={entry.fixed}
							slots={entry.slots}
							snippet={entry.snippet}
							replayable={entry.replayable}
						/>
					)
				},
			}
		})
		PLAYGROUNDS.set(slug, Loaded)
	}
	return Loaded
}

/** Shared scaffold for the props / parts tables: a name first, its description last. */
function MetaTable({
	head,
	rows,
}: {
	head: string[]
	rows: { key: string; cells: ReactNode[] }[]
}) {
	return (
		<ReadingTable
			head={head}
			rows={rows.map((row) => row.cells)}
			columnClassName={(index) => (index === head.length - 1 ? "min-w-64 table-stacked:min-w-0" : undefined)}
			unlabeled={[head.length - 1]}
		/>
	)
}

/** A row's name. One row can name several parts ("A / B / C"), which wrap. */
function MetaName({ children }: { children: string }) {
	return (
		<span className="flex flex-wrap gap-1">
			{children.split(" / ").map((name) => (
				<Code key={name} className="whitespace-nowrap">{name}</Code>
			))}
		</span>
	)
}

/** A type or a default. The cell is code already, so a name quoted in backticks loses them; a template literal keeps its own. */
function MetaCode({ children }: { children: string }) {
	const text = children.includes("${") ? children : children.replaceAll("`", "")
	return <Code className="bg-transparent p-0 text-mono-caption text-muted-foreground">{text}</Code>
}

export function PropsTable({ meta }: { meta: ComponentMeta }) {
	return (
		<div className="grid min-w-0 gap-8">
			<DetailBlock title="Props">
				<MetaTable
					head={["Prop", "Type", "Default", "Description"]}
					rows={meta.props.map((p) => ({
						key: p.name,
						cells: [
							<MetaName key="name">{p.name}</MetaName>,
							<MetaCode key="type">{p.type}</MetaCode>,
							p.default ? <MetaCode key="default">{p.default}</MetaCode> : null,
							codeSpans(p.description),
						],
					}))}
				/>
			</DetailBlock>
			{meta.subcomponents?.length ? (
				<DetailBlock title="Subcomponents">
					<MetaTable
						head={["Component", "Props", "Description"]}
						rows={meta.subcomponents.map((s) => ({
							key: s.name,
							cells: [
								<MetaName key="name">{s.name}</MetaName>,
								<MetaCode key="type">{s.type}</MetaCode>,
								codeSpans(s.description),
							],
						}))}
					/>
				</DetailBlock>
			) : null}
		</div>
	)
}

function PracticeList({
	title,
	tone,
	items,
}: {
	title: string
	tone: "success" | "destructive"
	items: string[]
}) {
	if (!items.length) return null

	return (
		<div>
			<h3
				className={cn(
					"text-title-lg mb-3",
					tone === "success" ? "text-success" : "text-destructive",
				)}
			>
				{title}
			</h3>
			<ul className="sable-list max-w-(--measure-prose) text-pretty">
				{items.map((item) => (
					<li key={item}>{codeSpans(item)}</li>
				))}
			</ul>
		</div>
	)
}

function resolveMeta(meta: ComponentMeta): ComponentMeta {
	const guidance = componentGuidance[meta.name]
	return {
		...meta,
		keywords: meta.keywords ?? guidance?.keywords,
		usage: meta.usage ?? guidance?.usage,
		related: meta.related ?? guidance?.related,
	}
}

/**
 * The lede for a component page: when to reach for it, in plain words.
 *
 * The meta's `summary` and `usage` are written for the agent. The site reads
 * its own designer notes first and falls back to the meta only for a
 * component that has none yet.
 */
export function ledeFor(meta: ComponentMeta): string {
	return (
		DESIGN_NOTES[componentSlug(meta.name)]?.intro ??
		resolveMeta(meta).usage?.description ??
		meta.summary
	)
}

/**
 * Everything below the examples: do / don't, related components, and the
 * technical reference folded into one closed disclosure.
 *
 * The props, anatomy, tokens and accessibility notes are the same contract the
 * agent reads from the registry. A designer browsing the catalog does not need
 * them open, so they stay one click away instead of filling the page.
 */
export function MetaFooter({ meta }: { meta: ComponentMeta }) {
	const resolvedMeta = resolveMeta(meta)
	const notes = DESIGN_NOTES[componentSlug(meta.name)]
	const bestPractices = resolvedMeta.usage?.bestPractices ?? []
	const dos =
		notes?.do ??
		bestPractices.filter((p) => p.guidance === "do").map((p) => p.description)
	const donts =
		notes?.dont ??
		bestPractices.filter((p) => p.guidance === "dont").map((p) => p.description)
	// Only names with a page: related lists can mention families (Field) that
	// are not their own catalog entry, and a link to nowhere is worse than none.
	const related = (resolvedMeta.related?.components ?? []).filter(
		(name) => CATALOG_BY_SLUG[componentSlug(name)],
	)

	return (
		<>
			{resolvedMeta.composition ? (
				<Section
					title="A reference layout"
					description={
						<>
							Use {componentLabel(meta.name)} when its layout fits your product. Otherwise compose your own from{" "}
							{resolvedMeta.composition}.
						</>
					}
				/>
			) : null}

			{dos.length || donts.length ? (
				<Section title="Do's and don'ts">
					<div className="grid gap-8 md:grid-cols-2">
						<PracticeList title="Do" tone="success" items={dos} />
						<PracticeList title="Don't" tone="destructive" items={donts} />
					</div>
				</Section>
			) : null}

			{related.length ? (
				<Section title="Related">
					<div className="flex flex-wrap gap-2">
						{related.map((name) => (
							<Button
								key={name}
								variant="outline"
								size="sm"
								render={<a href={hrefFor(componentSlug(name))} />}
							>
								{componentLabel(name)}
							</Button>
						))}
					</div>
				</Section>
			) : null}

			<DeveloperDetails meta={resolvedMeta} />
		</>
	)
}

function DeveloperDetails({ meta }: { meta: ComponentMeta }) {
	return (
		<Collapsible className="mt-14 rounded-xl border border-border">
			{/* A heading of its own, so the h3s inside are not filed under Related. */}
			<h2>
				<CollapsibleTrigger className="group/collapsible flex w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring">
					<span>
						<span className="text-title-lg block">Developer details</span>
						<span className="text-body-sm text-muted-foreground block">
							Props, parts, tokens and accessibility
						</span>
					</span>
					<CollapsibleIndicator className="text-sm" />
				</CollapsibleTrigger>
			</h2>
			<CollapsiblePanel>
				<div className="grid gap-8 border-t border-border p-5">
					<PropsTable meta={meta} />
					{meta.usage?.anatomy?.length ? (
						<DetailBlock title="Parts">
							<MetaTable
								head={["Part", "Required", "Description"]}
								rows={meta.usage.anatomy.map((part) => ({
									key: part.name,
									cells: [
										<MetaName key="name">{part.name}</MetaName>,
										part.required ? "Yes" : "Optional",
										codeSpans(part.description),
									],
								}))}
							/>
						</DetailBlock>
					) : null}
					{meta.tokensUsed.length ? (
						<DetailBlock title="Tokens">
							<div className="flex flex-wrap gap-2 text-body-sm">
								{meta.tokensUsed.map((token) => (
									<Code key={token}>{token}</Code>
								))}
							</div>
						</DetailBlock>
					) : null}
					{meta.a11y?.length ? (
						<DetailBlock title="Accessibility">
							<ul className="sable-list max-w-(--measure-prose) text-pretty">
								{meta.a11y.map((a) => (
									<li key={a}>{codeSpans(a)}</li>
								))}
							</ul>
						</DetailBlock>
					) : null}
				</div>
			</CollapsiblePanel>
		</Collapsible>
	)
}

function DetailBlock({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div className="min-w-0">
			<h3 className="text-title-lg mb-2">{title}</h3>
			{children}
		</div>
	)
}
