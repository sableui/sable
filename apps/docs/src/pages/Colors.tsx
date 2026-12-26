import {
	APP_SHELL_TOKENS,
	BRAND_TEXT_TOKENS,
	CHART_TOKENS,
	DERIVED_EDGE_TOKENS,
	FIELD_TOKENS,
	Grid,
	MARK_TOKENS,
	PALETTE_SCALES,
	PALETTE_STEPS,
	PALETTE_TONES,
	SEMANTIC_TOKENS,
	Stack,
	WORKSPACE_SURFACE_TOKENS,
} from "@sableui/react"
import { tokenDoc } from "@sableui/react/themes"
import { InlineCode, PageHeader, Section } from "../components/docs-ui"
import { Specimen } from "./foundation-specimen"

/** Neutral and the hue families: everything generated that is not a tone's own scale. */
const families = PALETTE_SCALES.filter((name) => !(PALETTE_TONES as readonly string[]).includes(name))
const hasScale = (token: string) => (PALETTE_TONES as readonly string[]).includes(token)

const tones = [
	{ name: "tone-1", foreground: "tone-1-foreground", label: "Tone 1", desc: "First category color" },
	{ name: "tone-2", foreground: "tone-2-foreground", label: "Tone 2", desc: "Second category color" },
	{ name: "tone-3", foreground: "tone-3-foreground", label: "Tone 3", desc: "Third category color" },
	{ name: "tone-info", foreground: "tone-info-foreground", label: "Info", desc: "Neutral news" },
	{ name: "tone-warning", foreground: "tone-warning-foreground", label: "Warning", desc: "Needs care" },
	{ name: "success", foreground: "success-foreground", label: "Success", desc: "It worked" },
	{ name: "destructive", foreground: "destructive-foreground", label: "Destructive", desc: "Errors and deletion" },
	{ name: "highlight", foreground: "highlight-foreground", label: "Highlight", desc: "Selection and emphasis" },
]
/** The fills and inks the Tones section shows, so the role groups skip them. */
const shownAsTone = new Set(tones.flatMap((t) => [t.name, t.foreground]))

/** A fill's own ink: the token named after it that pairs with that fill and nothing else. */
function inkOf(token: string): string | null {
	const ink = `${token}-foreground`
	const pairs = tokenDoc(ink)?.pairsWith
	return pairs?.length === 1 && pairs[0] === token ? ink : null
}

/**
 * Every colour role in the contract, grouped. The list is the contract itself
 * (SEMANTIC_TOKENS plus the derived groups), and anything a group does not
 * claim lands in "Other" — so a token added to the contract shows up here
 * without anyone remembering this page.
 */
const allRoles = [
	...SEMANTIC_TOKENS,
	...DERIVED_EDGE_TOKENS,
	...FIELD_TOKENS,
	...MARK_TOKENS,
	...BRAND_TEXT_TOKENS,
	...WORKSPACE_SURFACE_TOKENS,
	...APP_SHELL_TOKENS,
].filter((token) => !shownAsTone.has(token))

const groups: { title: string; description: string; match: (token: string) => boolean }[] = [
	{
		title: "Page and surfaces",
		description: "The surfaces from the page up, each with its ink. In dark mode each step up is lighter.",
		match: (t) => /^(background|foreground|card|popover|muted)(-foreground)?$/.test(t),
	},
	{
		title: "Edges and focus",
		description: "Lines around surfaces and controls, and the focus ring.",
		match: (t) => /^(border|border-strong|border-floating|input|control-border|ring)$/.test(t),
	},
	{
		title: "Actions",
		description: "Primary for the one main action, secondary for the rest, accent for hover and selected rows.",
		match: (t) => /^(primary|secondary|accent)(-foreground)?$/.test(t),
	},
	{
		title: "Status and brand on a surface",
		description: "Status and brand colors as text, icons and lines. Utilities such as `text-destructive` already use them.",
		match: (t) => t.endsWith("-text"),
	},
	{
		title: "Marks",
		description: "Stronger status and tone colors for bars, dots and soft tints that carry no text.",
		match: (t) => t.endsWith("-mark"),
	},
	{
		title: "Fields and overlay",
		description: "Text fields, and the dark layer behind dialogs and over images.",
		match: (t) => /^(field|field-hover|field-border|overlay|overlay-foreground)$/.test(t),
	},
	{
		title: "Sidebar",
		description: "The app sidebar, which can sit a step off the page.",
		match: (t) => t.startsWith("sidebar"),
	},
	{
		title: "Workspace",
		description: "Surfaces for editors and tools: the canvas, its panels and the lines between them.",
		match: (t) => /^(canvas|panel|hairline|shell-ground)/.test(t),
	},
]

const grouped = (() => {
	const claimed = new Set<string>()
	const out = groups.map((group) => {
		const matched = allRoles.filter((t) => !claimed.has(t) && group.match(t))
		for (const t of matched) claimed.add(t)
		// An ink is shown on its fill, in the fill's own entry.
		const inks = new Set(matched.map(inkOf))
		const tokens = matched.filter((t) => !inks.has(t))
		return { ...group, tokens }
	})
	const rest = allRoles.filter((t) => !claimed.has(t))
	if (rest.length) out.push({ title: "Other", description: "Roles outside the groups above.", match: () => true, tokens: rest })
	return out
})()

const LINES = /^(border|border-strong|border-floating|input|control-border|ring|field-border|sidebar-border|sidebar-ring|hairline|hairline-strong)$/

/** One generated scale, 50 → 950, as the active theme and mode paint it. */
function Scale({ name }: { name: string }) {
	return (
		<Grid cols={11} gap={0.25}>
			{PALETTE_STEPS.map((step) => (
				<div
					key={step}
					className="h-8 min-w-0 rounded-sm"
					style={{ background: `var(--${name}-${step})` }}
					title={`--${name}-${step}`}
				/>
			))}
		</Grid>
	)
}

/** The swatch shows the token doing its job: ink on the surface it pairs with, a line as a line. */
function Swatch({ name, pairsWith }: { name: string; pairsWith?: string[] }) {
	const isInk = name === "foreground" || name.endsWith("-foreground") || name.endsWith("-text")
	if (isInk) {
		const surface = pairsWith?.[0] ?? "background"
		return (
			<div
				className="flex h-11 w-16 items-center justify-center rounded-md border border-border"
				style={{ background: `var(--${surface})` }}
			>
				<span className="text-title-sm" style={{ color: `var(--${name})` }}>
					Aa
				</span>
			</div>
		)
	}
	if (LINES.test(name)) {
		return <div className="h-11 w-16 rounded-md bg-background" style={{ border: `2px solid var(--${name})` }} />
	}
	if (name.endsWith("-mark")) {
		return (
			<div className="flex h-11 w-16 items-center justify-center rounded-md border border-border bg-card">
				<div className="h-2 w-10 rounded-full" style={{ background: `var(--${name})` }} />
			</div>
		)
	}
	const ink = inkOf(name)
	return (
		<div
			className="flex h-11 w-16 items-center justify-center rounded-md border border-border"
			style={{ background: `var(--${name})` }}
		>
			{ink ? (
				<span className="text-title-sm" style={{ color: `var(--${ink})` }}>
					Aa
				</span>
			) : null}
		</div>
	)
}

/** Token-doc prose marks names with backticks; render those as code. */
function Prose({ text }: { text: string }) {
	return (
		<>
			{text.split("`").map((part, i) => (i % 2 ? <InlineCode key={i}>{part}</InlineCode> : part))}
		</>
	)
}

function RoleRow({ name }: { name: string }) {
	const doc = tokenDoc(name)
	const ink = inkOf(name)
	// The surfaces the sentence above does not already name.
	const pairs = doc?.pairsWith?.filter((surface) => !doc.intent.includes(`\`${surface}\``)) ?? []
	return (
		<div className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4">
			<Swatch name={name} pairsWith={doc?.pairsWith} />
			<div className="grid min-w-0 content-start gap-1">
				<h4 className="text-title-sm">{name}</h4>
				{doc ? (
					<p className="text-body-sm text-muted-foreground">
						<Prose text={doc.intent} />
					</p>
				) : null}
				{ink ? (
					<p className="text-body-sm text-muted-foreground">
						Its ink is <InlineCode>{ink}</InlineCode>.
					</p>
				) : null}
				{pairs.length ? <p className="text-body-sm text-muted-foreground">Pairs with {pairs.join(", ")}.</p> : null}
			</div>
		</div>
	)
}

export function ColorsPage() {
	return (
		<>
			<PageHeader
				title="Color"
				lede="Components take their color from roles, like background or primary. Each preset decides what those roles look like."
			/>

			<Section
				title="Roles"
				description="Each role is a variable, such as `--card`, and a set of utilities, such as `bg-card`."
			>
				<Stack gap={6}>
					<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
						Pick an ink by the surface under it, as in <InlineCode>bg-card text-card-foreground</InlineCode>, and never
						fade it with opacity. Every pair is checked at 4.5:1 in each bundled preset, in light and dark.
					</p>
					{grouped.map((group) => (
						<Stack key={group.title} gap={3}>
							<div className="grid max-w-(--measure-prose) gap-1">
								<h3 className="text-title-lg">{group.title}</h3>
								<p className="text-body-md text-muted-foreground">
									<Prose text={group.description} />
								</p>
							</div>
							<Grid cols={{ base: 1, md: 2 }} gap={3}>
								{group.tokens.map((token) => (
									<RoleRow key={token} name={token} />
								))}
							</Grid>
						</Stack>
					))}
				</Stack>
			</Section>

			<Section
				title="Tones"
				description="Three colors for categories, then the colors that carry a meaning. All but highlight come with a scale from 50 to 950, where the same step is equally deep in every tone."
			>
				{/* Inherits from <html>, unscoped: re-declaring the preset here would
				    shadow the customizer's :root overrides and freeze the tones. */}
				<Grid cols={{ base: 1, sm: 2, lg: 4 }} gap={3}>
					{tones.map((t) => (
						<Stack key={t.name} gap={1}>
							<div
								className="flex min-h-32 flex-col justify-between rounded-lg p-4"
								style={{ background: `var(--${t.name})`, color: `var(--${t.foreground})` }}
							>
								<div>
									<h3 className="text-title-sm">{t.label}</h3>
									<p className="text-body-sm">{t.desc}</p>
								</div>
								<p className="text-heading-2">Aa</p>
							</div>
							{hasScale(t.name) ? <Scale name={t.name} /> : null}
						</Stack>
					))}
				</Grid>
			</Section>

			<Section
				title="Chart palette"
				description="A chart's series take these in order when they name no color. Past eight series, group the rest as Other. A series with a meaning, such as errors, takes that status color instead."
			>
				<Grid cols={{ base: 4, md: 8 }} gap={1}>
					{CHART_TOKENS.map((token) => (
						<Specimen key={token} token={token}>
							<div className="h-16 rounded-md" style={{ background: `var(--${token})` }} />
						</Specimen>
					))}
				</Grid>
				<p className="text-body-md text-muted-foreground">
					Neighbors are checked to stay apart with common color blindness. Read a slot with{" "}
					<InlineCode>chartColor(i)</InlineCode>, <InlineCode>var(--chart-3)</InlineCode> or{" "}
					<InlineCode>bg-chart-3</InlineCode>.
				</p>
			</Section>

			<Section
				title="Palette"
				description="More colors for tags, avatars, labels and illustration, each leaning a little toward the preset's brand color. Low steps stay near the page and high steps far from it, in light and dark."
			>
				<div className="grid gap-x-4 gap-y-3 sm:grid-cols-[4rem_minmax(0,1fr)] sm:items-center">
					<div className="sm:col-start-2">
						<Grid cols={11} gap={0.25}>
							{PALETTE_STEPS.map((step) => (
								<span key={step} className="text-center text-caption tabular-nums text-muted-foreground">
									{step}
								</span>
							))}
						</Grid>
					</div>
					{families.map((name) => (
						<div key={name} className="grid gap-1 sm:col-span-2 sm:grid-cols-subgrid sm:items-center">
							<h3 className="text-title-sm">{name}</h3>
							<Scale name={name} />
						</div>
					))}
				</div>
				<p className="text-body-md text-muted-foreground">
					Use a step as a utility, such as <InlineCode>bg-blue-100</InlineCode> with{" "}
					<InlineCode>text-blue-800</InlineCode>, or as a variable, such as <InlineCode>var(--teal-500)</InlineCode>. A
					preset sets how far the colors lean with <InlineCode>--theme-palette-harmony</InlineCode>, from 0 to 1.
				</p>
			</Section>
		</>
	)
}
