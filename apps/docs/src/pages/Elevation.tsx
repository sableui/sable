import { GuardrailSection } from "../components/GuardrailSection"
import {
	Button,
	cn,
	Code,
	EmptyState,
	Grid,
	Icon,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@sableui/react"
import { PageHeader, Section } from "../components/docs-ui"
import { Specimen } from "./foundation-specimen"

const SURFACES: [string, string, string][] = [
	["Background", "border-border bg-background", "The page."],
	["Card", "border-border bg-card", "One step up: cards and other sections on the page."],
	["Popover", "border-border-floating bg-popover", "The top step: menus, tooltips, dialogs and sheets."],
	["Muted", "border-border bg-muted", "A quiet fill inside a surface, such as a well."],
]

/** From md up a surface floats, so it takes the popover fill and the faint floating edge. */
const FLOATS = "border-border-floating bg-popover"
const LEVELS: [string, string, string, string][] = [
	["Resting", "shadow-none", "border-border bg-card", "Page content and flat cards."],
	["Raised", "shadow-sm", "border-border bg-card", "A sticky header over scrolled content."],
	["Floating", "shadow-md", FLOATS, "Menus, popovers and selects."],
	["Modal", "shadow-lg", FLOATS, "Dialogs and sheets, over a scrim."],
	["Top", "shadow-xl", FLOATS, "The toast stack."],
]

const LAYERS: [string, string, string][] = [
	["Skip link", "--z-skip-link", "Above everything"],
	["Toasts", "--z-toast", "Above modals, so a confirmation is never hidden"],
	["Overlays", "--z-overlay", "Dialogs, sheets, popovers, menus and tooltips"],
	["App chrome", "--z-nav", "Header, sidebar and bottom nav"],
	["Sticky", "--z-sticky", "Table headers and sticky banners"],
	["Content", "", "The page itself"],
]

/** Rows for the relative-surface demo. */
const ROWS = ["Inbox", "Drafts", "Archive"]

export function ElevationPage() {
	return (
		<>
			<PageHeader
				title="Surfaces"
				lede="Sable is flat by default. Depth comes from the surface color and a hairline edge. Shadows are for things that float."
			/>

			<Section title="Surface ladder" description="In dark mode each step up is lighter. Light mode adds a soft shadow instead.">
				<Grid cols={{ base: 1, sm: 2, lg: 4 }} gap={2}>
					{SURFACES.map(([name, surface, note]) => (
						<div
							key={name}
							className={cn("rounded-lg border p-4", surface)}
						>
							<p className="text-title-sm">{name}</p>
							<p className="text-body-sm text-muted-foreground">{note}</p>
						</div>
					))}
				</Grid>
			</Section>

			<Section
				title="States follow the surface"
				description="Hover, selected and edge colors come from the surface underneath."
			>
				<div className="grid gap-4 md:grid-cols-3">
					<div className="sable-frame sable-surface sable-frame-r-lg sable-frame-p-4">
						<p className="text-title-sm">Card surface</p>
						<p className="text-body-sm text-muted-foreground">
							Hover a row to see its fill.
						</p>
						<div className="mt-3 grid gap-0.5">
							{ROWS.map((row) => (
								<button
									key={row}
									type="button"
									className="sable-surface-interactive sable-frame-inner w-full px-3 py-2 text-left text-body-sm motion-interactive"
								>
									{row}
								</button>
							))}
						</div>
					</div>
					<div className="sable-frame sable-surface sable-surface-muted sable-frame-r-lg sable-frame-p-4">
						<p className="text-title-sm">Muted surface</p>
						<p className="text-body-sm text-muted-foreground">
							The selected row is stronger to match.
						</p>
						<div className="mt-3 grid gap-0.5">
							{ROWS.map((row, i) => (
								<button
									key={row}
									type="button"
									data-selected={i === 1 ? "" : undefined}
									className="sable-surface-interactive sable-frame-inner w-full px-3 py-2 text-left text-body-sm motion-interactive"
								>
									{row}
								</button>
							))}
						</div>
					</div>
					<div className="sable-frame sable-surface sable-surface-popover sable-frame-popover self-start">
						<div className="sable-frame-inner sable-surface-interactive px-3 py-2 text-body-sm">
							Popover item
						</div>
						<div
							data-highlighted
							className="sable-frame-inner sable-surface-interactive px-3 py-2 text-body-sm"
						>
							Highlighted item
						</div>
					</div>
				</div>
			</Section>

			<Section
				title="Shadows"
				description="Pick the shadow by how far a surface floats over the page."
			>
				<Grid cols={{ base: 2, sm: 3, lg: 5 }} gap={[4, 3]}>
					{LEVELS.map(([name, shadow, surface, note]) => (
						<Specimen key={name} name={name} token={shadow} note={note}>
							<div className={cn("h-24 rounded-lg border", surface, shadow)} />
						</Specimen>
					))}
				</Grid>
			</Section>

			<Section
				title="Texture"
				description="A faint field of squares for an empty state or a cover. It is decoration, so keep it behind the content and hidden from screen readers."
			>
				<Grid cols={{ base: 1, md: 2 }} gap={3}>
					<Specimen token="texture-dither">
						<div className="relative isolate grid h-64 place-items-center overflow-hidden rounded-lg border border-border bg-card">
							<div aria-hidden className="texture-dither absolute inset-x-0 top-0 -z-10 h-40" />
							<EmptyState
								icon={<Icon name="inbox" />}
								title="No messages yet"
								description="When someone writes to you, it lands here."
								action={<Button variant="secondary">Invite your team</Button>}
							/>
						</div>
					</Specimen>
					<Specimen token="texture-dither [--dither-fade:to_top]">
						<div className="relative isolate h-64 overflow-hidden rounded-lg border border-border bg-card">
							<div aria-hidden className="texture-dither absolute inset-x-0 bottom-0 -z-10 h-40 [--dither-fade:to_top]" />
						</div>
					</Specimen>
				</Grid>
			</Section>

			<Section
				title="Layers"
				description="What sits on top of what, highest first. Name the layer instead of writing a z-index."
			>
				<Table bleed>
					<TableHeader>
						<TableRow>
							<TableHead>Layer</TableHead>
							<TableHead>Class</TableHead>
							<TableHead>Holds</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{LAYERS.map(([name, token, note]) => (
							<TableRow key={name}>
								<TableCell>{name}</TableCell>
								<TableCell className="whitespace-nowrap">{token ? <Code>{`z-(${token})`}</Code> : "None"}</TableCell>
								<TableCell className="text-muted-foreground">{note}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</Section>
			<GuardrailSection page="elevation" />
		</>
	)
}
