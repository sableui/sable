import {
	Bleed,
	Col,
	Columns,
	Grid,
	GridOverlay,
	Icon,
	Page,
	Row,
	Sidebar,
	SidebarItem,
	SidebarNav,
	SplitPane,
	Stack,
} from "@sableui/react"
import type { ReactNode } from "react"
import { InlineCode, PageHeader, Section } from "../components/docs-ui"
import { useMeasured } from "../customizer/Readouts"
import { useMediaQuery } from "../lib/use-media-query"
import { Specimen } from "./foundation-specimen"

function Box({ children }: { children: ReactNode }) {
	return (
		<div className="text-label-md rounded-md bg-secondary py-3 text-center text-secondary-foreground">
			{children}
		</div>
	)
}

/** The width roles a page picks from, narrowest first. */
const WIDTH_ROWS = [
	{ label: "form", short: "form", token: "--region-form" },
	{ label: "feed", short: "feed", token: "--region-feed" },
	{ label: "content", short: "content", token: "--region-content" },
	{ label: "wide", short: "wide", token: "--region-wide" },
	{ label: "full", short: "full", token: "--region-full" },
]

/** Each width drawn to scale against the widest, measured so a preset's own widths show. */
function ContentWidths() {
	const measured = useMeasured(WIDTH_ROWS)
	const widest = Math.max(1, ...measured.map((px) => px ?? 0))
	return (
		<Stack gap={2}>
			{WIDTH_ROWS.map((row, i) => (
				<div key={row.label} className="grid gap-1">
					<div className="h-6 rounded-sm bg-highlight/20" style={{ width: `${((measured[i] ?? 0) / widest) * 100}%` }} />
					<div className="flex items-baseline gap-2">
						<span className="text-title-sm">{row.label}</span>
						<span className="text-num-sm text-muted-foreground">{measured[i] ?? "—"}px</span>
					</div>
				</div>
			))}
		</Stack>
	)
}

const RHYTHM_ROWS = [
	{ label: "Baseline", short: "Line", token: "--baseline" },
	{ label: "Baseline step", short: "Step", token: "--baseline-step" },
]

/** The line and its steps, measured live, so a Character drag shows them move. */
function RhythmSteps() {
	const [line, step] = useMeasured(RHYTHM_ROWS)
	return (
		<Stack gap={2}>
			<div className="flex gap-6 text-body-sm text-muted-foreground">
				<span>
					Line <span className="text-num-sm text-foreground">{line ?? "—"}px</span>
				</span>
				<span>
					Step <span className="text-num-sm text-foreground">{step ?? "—"}px</span>
				</span>
			</div>
			<Stack gap={1}>
				{[1, 2, 3, 6].map((n) => (
					<div key={n} className="flex items-center gap-3">
						<div className="rounded-sm bg-highlight" style={{ height: "var(--baseline-step)", width: `calc(var(--baseline-step) * ${n * 4})` }} />
						<span className="text-num-sm text-muted-foreground">
							{n} {n === 1 ? "step" : "steps"}
						</span>
					</div>
				))}
			</Stack>
		</Stack>
	)
}

/** The rail is icon-only on a phone, as an app's is, so the content beside it keeps its width. */
function SidebarDemo() {
	const wide = useMediaQuery("(min-width: 40rem)")
	return (
		<div className="flex h-56 overflow-hidden rounded-lg border border-border">
			<Sidebar collapsed={!wide} className="!static !flex !h-full">
				<SidebarNav>
					<SidebarItem icon={<Icon name="user" />} label="Profile" active />
					<SidebarItem icon={<Icon name="gear" />} label="Settings" />
				</SidebarNav>
			</Sidebar>
			<div className="min-w-0 flex-1" style={{ containerType: "inline-size" }}>
				<div className="grid gap-4 p-6">
					<p className="text-body-sm text-muted-foreground">Inset content</p>
					<Bleed>
						<div className="bg-highlight/20 py-4 text-center text-body-sm text-foreground">Edge to edge</div>
					</Bleed>
					<p className="text-body-sm text-muted-foreground">Inset content</p>
				</div>
			</div>
		</div>
	)
}

export function GridLayoutPage() {
	return (
		<>
			<PageHeader
				title="Grid & layout"
				lede="Content lines up to a 12-column grid, inside a margin that grows with the window. Vertical space is measured in lines of body text."
			/>

			<Section
				title="The column grid"
				description="Twelve columns, for content that lines up across rows. Each block spans some of them."
			>
				<div className="relative h-40 overflow-hidden rounded-lg border border-border bg-card">
					<GridOverlay inset={false} />
				</div>
				<Stack gap={1.5}>
					<Columns>
						<Col span={6}>
							<Box>6</Box>
						</Col>
						<Col span={6}>
							<Box>6</Box>
						</Col>
					</Columns>
					<Columns>
						<Col span={4}>
							<Box>4</Box>
						</Col>
						<Col span={4}>
							<Box>4</Box>
						</Col>
						<Col span={4}>
							<Box>4</Box>
						</Col>
					</Columns>
					<Columns>
						<Col span={8}>
							<Box>8</Box>
						</Col>
						<Col span={4}>
							<Box>4</Box>
						</Col>
					</Columns>
				</Stack>
			</Section>

			<Section
				title="Responsive spans"
				description="Stacked on a phone, 8 and 4 on a tablet, 7 and 5 on a desktop."
			>
				<Columns>
					<Col span={{ base: 12, md: 8, lg: 7 }}>
						<Box>Main</Box>
					</Col>
					<Col span={{ base: 12, md: 4, lg: 5 }}>
						<Box>Side</Box>
					</Col>
				</Columns>
			</Section>

			<Section
				title="Responsive column count"
				description="Two columns on a phone, three on a tablet, six on a desktop."
			>
				<Grid cols={{ base: 2, sm: 3, lg: 6 }} gap={1.5}>
					{Array.from({ length: 6 }, (_, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: static demo cells
						<Box key={i}>Cell</Box>
					))}
				</Grid>
			</Section>

			<Section
				title="Flexible column count"
				description="Set the smallest cell width, and cells wrap to fit the space."
			>
				<Grid minItemWidth="11rem">
					{Array.from({ length: 6 }, (_, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: static demo cells
						<Box key={i}>Cell</Box>
					))}
				</Grid>
			</Section>

			<Section
				title="Sparse results"
				description="With few items, cells keep their width. Use `fit` when a fixed set should stretch across the row. For search results and other lists, keep `fill`."
			>
				<Stack gap={3}>
					<Specimen token={'track="fill"'} note="The default.">
						<Grid minItemWidth="11rem">
							<Box>Result</Box>
							<Box>Result</Box>
						</Grid>
					</Specimen>
					<Specimen token={'track="fit"'}>
						<Grid minItemWidth="11rem" track="fit">
							<Box>Stretched</Box>
							<Box>Stretched</Box>
						</Grid>
					</Specimen>
				</Stack>
			</Section>

			<Section
				title="Responsive classes"
				description="A class overrides a layout prop at any breakpoint. On a narrow window this row stacks, and its last cell is hidden."
			>
				<Row gap={1.5} className="max-sm:flex-col max-sm:items-stretch">
					<Stack className="flex-1">
						<Box>Stacks below sm</Box>
					</Stack>
					<Stack className="flex-1">
						<Box>Stacks below sm</Box>
					</Stack>
					<Stack className="flex-1 max-md:hidden">
						<Box>Hidden below md</Box>
					</Stack>
				</Row>
				<p className="text-body-md text-muted-foreground">
					The row has <InlineCode>max-sm:flex-col</InlineCode>, and the last cell{" "}
					<InlineCode>max-md:hidden</InlineCode>.
				</p>
			</Section>

			<Section
				title="Split pane"
				description="Side by side when there is room, stacked when there is not."
			>
				<SplitPane
					collapseBelow="lg"
					ratio="3/2"
					primary={<Box>Primary</Box>}
					secondary={<Box>Secondary</Box>}
				/>
			</Section>

			<Section
				title="Content widths"
				description="Each page picks a width for its job: `form` to fill in, `feed` to scroll, `content` to read, `wide` to compare."
			>
				<ContentWidths />
			</Section>

			<Section
				title="Page margin"
				description="The margin grows with the window."
			>
				<div
					className="rounded-lg border border-border bg-card"
					style={{ paddingInline: "var(--page-inset)" }}
				>
					<div className="bg-highlight/20 py-4 text-center text-body-sm text-foreground">
						<InlineCode>--page-inset</InlineCode>
					</div>
				</div>
			</Section>

			<Section
				title="Bleed"
				description="Runs edge to edge through the page margin, for a cover or a band."
			>
				{/* The container is the frame, not the padded box inside it: Bleed spans
				    its container's content width, so padding here would hold it in. */}
				<div
					className="overflow-hidden rounded-lg border border-border bg-card"
					style={{ containerType: "inline-size" }}
				>
					<div className="grid gap-4 p-6">
						<p className="text-body-sm text-muted-foreground">Inset content</p>
						<Bleed>
							<div className="bg-highlight/20 py-4 text-center text-body-sm text-foreground">Edge to edge</div>
						</Bleed>
						<p className="text-body-sm text-muted-foreground">Inset content</p>
					</div>
				</div>
			</Section>

			<Section
				title="Page shell"
				description="A centered column with even spacing between sections."
			>
				<div className="rounded-lg border border-border bg-card py-4">
					<Page max="prose" gap={3}>
						<Box>Section</Box>
						<Box>Section</Box>
						<Box>Section</Box>
					</Page>
				</div>
			</Section>

			<Section
				title="Sidebar and content"
				description="The sidebar sits outside the grid, and a bleed in the content stops beside it."
			>
				<SidebarDemo />
			</Section>

			<Section
				title="Vertical rhythm"
				description="One line of body text is the baseline, split into three steps. Line heights and gaps are measured in those steps, so they change together."
			>
				<RhythmSteps />
			</Section>
		</>
	)
}
