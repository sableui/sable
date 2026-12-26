import {
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbPage,
	Breadcrumbs,
	BreadcrumbSeparator,
	Button,
	DataTable,
	Density,
	Icon,
	Panel,
	PanelGroup,
	PanelResizer,
	PanelSection,
	PropertyRow,
	ScrubField,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	StatusBar,
	StatusBarGroup,
	StatusBarSeparator,
	Switch,
	Toggle,
	ToggleGroup,
	Toolbar,
	ToolbarButton,
	useMediaQuery,
	usePanelWidth,
	Workspace,
	WorkspaceBar,
	WorkspaceCanvas,
	workspaceMeta,
} from "@sableui/react"
import { useState } from "react"

const ISSUES = [
	{ id: "AES-104", title: "Refine product detail page", status: "In progress" },
	{ id: "AES-105", title: "Build the ingredient library", status: "In progress" },
	{ id: "AES-106", title: "Review mobile navigation", status: "In review" },
	{ id: "AES-107", title: "Define checkout transitions", status: "To do" },
]

/**
 * The tracker shape: no `toolbar` slot (the bar belongs to the list column, so
 * the inspector runs the full height beside it), and an inspector Panel with
 * `narrow="sheet"` — docked here, a sheet below lg. Selecting a row opens it at
 * every width; closing it gives the list its width back.
 */
function TrackerDemo() {
	// Docked, the inspector opens on the first issue. As a sheet it would cover
	// the page on load, so below lg it waits for a row to be picked.
	const docked = useMediaQuery("(min-width: 64rem)")
	const [picked, setSelected] = useState<string | null>()
	const selected = picked === undefined ? (docked ? "AES-104" : null) : picked
	const [tab, setTab] = useState<"issues" | "overview">("issues")
	const issue = ISSUES.find((i) => i.id === selected)
	return (
		<Example flush className="h-105 overflow-hidden">
			<Workspace
				className="h-full"
				statusBar={
					<StatusBar>
						<span>{ISSUES.length} issues</span>
						<StatusBarGroup align="end">
							<span>Saved</span>
						</StatusBarGroup>
					</StatusBar>
				}
			>
				<PanelGroup>
					<WorkspaceCanvas className="flex flex-col">
						<WorkspaceBar>
							<Breadcrumbs className="px-1">
								<BreadcrumbItem>
									<BreadcrumbLink href="#">Studio</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbPage>Digital flagship</BreadcrumbPage>
								</BreadcrumbItem>
							</Breadcrumbs>
							<Toolbar aria-label="View" className="ms-auto">
								<ToggleGroup
									aria-label="View"
									value={[tab]}
									onValueChange={([next]) => next && setTab(next as typeof tab)}
								>
									<ToolbarButton size="xs" render={<Toggle value="issues" />}>
										Issues
									</ToolbarButton>
									<ToolbarButton size="xs" render={<Toggle value="overview" />}>
										Overview
									</ToolbarButton>
								</ToggleGroup>
							</Toolbar>
						</WorkspaceBar>
						<div className="min-h-0 flex-1 overflow-y-auto scrollbar-quiet">
							{tab === "issues" ? (
								<DataTable
									columns={[
										{ key: "id", header: "ID", className: "w-24" },
										{ key: "title", header: "Issue" },
										{ key: "status", header: "Status", className: "w-28" },
									]}
									data={ISSUES}
									rowKey={(i) => i.id}
									onRowClick={(i) => setSelected(i.id)}
									isRowSelected={(i) => i.id === selected}
								/>
							) : (
								// A reading view: the comfortable scope gives prose its page
								// size back inside the compact workspace.
								<Density value="comfortable">
									<article className="max-w-prose p-6">
										<h3 className="text-title-lg">Project overview</h3>
										<p className="mt-3 text-body-md text-muted-foreground">
											A new storefront for everyday rituals, from the first visit to the reorder. The first release covers the
											product pages, the ingredient library and checkout.
										</p>
									</article>
								</Density>
							)}
						</div>
					</WorkspaceCanvas>
					<Panel
						label="Issue details"
						width={280}
						narrow="sheet"
						open={issue !== undefined}
						onOpenChange={(open) => !open && setSelected(null)}
						className="border-s border-hairline"
					>
						{issue ? (
							<PanelSection
								title={issue.id}
								action={
									<Button size="icon-xs" variant="ghost" aria-label="Close issue" onClick={() => setSelected(null)}>
										<Icon name="xmark" />
									</Button>
								}
							>
								<PropertyRow label="Title" stacked>
									<span className="text-ui-body">{issue.title}</span>
								</PropertyRow>
								<PropertyRow label="Status">
									<Select defaultValue={issue.status}>
										<SelectTrigger size="xs" aria-label="Issue status" />
										<SelectContent>
											<SelectItem value="To do">To do</SelectItem>
											<SelectItem value="In progress">In progress</SelectItem>
											<SelectItem value="In review">In review</SelectItem>
										</SelectContent>
									</Select>
								</PropertyRow>
							</PanelSection>
						) : null}
					</Panel>
				</PanelGroup>
			</Workspace>
		</Example>
	)
}
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

/**
 * A live, interactive miniature of the workspace register. Scaled into a fixed
 * frame rather than iframed: Workspace is `h-dvh` by design, so it needs a
 * bounded container to be embeddable in a docs page at all.
 */
function WorkspaceDemo() {
	const [leftWidth, setLeftWidth] = usePanelWidth(200, { min: 160, max: 280 })
	const [rightWidth, setRightWidth] = usePanelWidth(220, { min: 180, max: 300 })
	const [opacity, setOpacity] = useState(60)
	const [blockSize, setBlockSize] = useState(32)
	const [visible, setVisible] = useState(true)
	const [offsetX, setOffsetX] = useState(4)
	const [offsetY, setOffsetY] = useState(0)

	return (
		<Example flush className="h-105 overflow-hidden">
			<Workspace
				className="h-full"
				toolbar={
					<WorkspaceBar>
						<span className="px-1 text-ui-md text-foreground">Studio</span>
						<Toolbar aria-label="Studio" className="flex-1">
							<ToolbarButton size="xs">File</ToolbarButton>
							<ToolbarButton size="xs">Edit</ToolbarButton>
							<ToolbarButton size="xs" className="ms-auto">
								Export
							</ToolbarButton>
						</Toolbar>
					</WorkspaceBar>
				}
				statusBar={
					<StatusBar>
						<span className="text-ui-num">1024 × 768</span>
						<StatusBarSeparator />
						<span>2 layers</span>
						<StatusBarGroup align="end">
							<span>Saved</span>
						</StatusBarGroup>
					</StatusBar>
				}
			>
				<PanelGroup>
					<Panel label="Layers" width={leftWidth}>
						<PanelSection
							title="Layers"
							action={
								<Button size="icon-xs" variant="ghost" aria-label="Add layer">
									<Icon name="plus" />
								</Button>
							}
						>
							<PropertyRow label="Backdrop">
								<Switch checked={visible} onCheckedChange={setVisible} />
							</PropertyRow>
							<PropertyRow label="Foreground">
								<Switch defaultChecked />
							</PropertyRow>
						</PanelSection>
					</Panel>

					<PanelResizer
						side="left"
						width={leftWidth}
						onWidthChange={setLeftWidth}
						min={160}
						max={280}
						label="Resize layers panel"
					/>

					<WorkspaceCanvas>
						<div className="grid h-full place-items-center">
							<div
								className="size-32 rounded-sm bg-primary"
								style={{ opacity: visible ? opacity / 100 : 0 }}
							/>
						</div>
					</WorkspaceCanvas>

					<PanelResizer
						side="right"
						width={rightWidth}
						onWidthChange={setRightWidth}
						min={180}
						max={300}
						label="Resize properties panel"
					/>

					<Panel label="Properties" width={rightWidth}>
						<PanelSection title="Blending">
							<PropertyRow label="Opacity">
								<ScrubField
									label="Opacity"
									suffix="%"
									value={opacity}
									min={0}
									max={100}
									className="w-(--field-numeric-width)"
									onValueChange={setOpacity}
								/>
							</PropertyRow>
							<PropertyRow label="Blend">
								<Select defaultValue="normal">
									<SelectTrigger size="xs" aria-label="Blend" />
									<SelectContent>
										<SelectItem value="normal">Normal</SelectItem>
										<SelectItem value="multiply">Multiply</SelectItem>
									</SelectContent>
								</Select>
							</PropertyRow>
						</PanelSection>
						<PanelSection title="Parameters">
							<PropertyRow label="Block size">
								<ScrubField
									label="Block size"
									value={blockSize}
									min={4}
									max={256}
									suffix="px"
									className="w-(--field-numeric-width)"
									onValueChange={setBlockSize}
								/>
							</PropertyRow>
							<PropertyRow label="Offset">
								<ScrubField
									label="Offset X"
									prefix="X"
									value={offsetX}
									onValueChange={setOffsetX}
									className="w-(--field-numeric-width)"
								/>
								<ScrubField
									label="Offset Y"
									prefix="Y"
									value={offsetY}
									onValueChange={setOffsetY}
									className="w-(--field-numeric-width)"
								/>
							</PropertyRow>
						</PanelSection>
					</Panel>
				</PanelGroup>
			</Workspace>
		</Example>
	)
}

export function WorkspacePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Workspace" lede={ledeFor(workspaceMeta)} />

			<Section
				title="Basic"
				description="Drag the panel edges, scrub Opacity, or type into any number."
			>
				<WorkspaceDemo />
			</Section>

			<Section
				title="Issue tracker"
				description="The bar belongs to the list, so the inspector runs the full height beside it. Below lg it becomes a sheet."
			>
				<TrackerDemo />
			</Section>

			<MetaFooter meta={workspaceMeta} />
		</>
	)
}
