import type { ComponentMeta } from "../../lib/meta"

export const pageHeaderMeta: ComponentMeta = {
	name: "PageHeader",
	summary:
		"In-flow page heading block: a title row (optional back control + actions) over an optional description, with room for children (filters, tabs) below.",
	status: "stable",
	keywords: [
		"page header",
		"title",
		"lede",
		"page actions",
		"page title size",
		"display title",
		"editorial header",
		"hero title",
	],
	usage: {
		description: "Use PageHeader to establish a page's title, supporting description, and primary page actions.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use one PageHeader per major page or route.",
			},
			{
				guidance: "do",
				description: "Keep the title literal and put explanation in the lede or nearby content.",
			},
			{
				guidance: "do",
				description: "Make it a direct child of Page and let Page's gap set the space below. The header brings its own space anywhere else, and in a Page the two overlap instead of adding up, so it needs no pb-0.",
			},
			{
				guidance: "do",
				description: "Use size=\"lg\" for an editorial page (a personal site, a marketing page, an article index): a display-tier title over a body-lg lede. Pair it with SectionHeader size=\"lg\" for the sections below, so the steps stay display → heading-2 → body.",
			},
			{
				guidance: "dont",
				description: "Use size=\"lg\" on product routes (settings, lists, dashboards). Display type is never product chrome: there it competes with the content it frames. Keep md, and do not restyle the title with a display class through className either.",
			},
			{
				guidance: "dont",
				description: "Do not use PageHeader inside repeated cards, dialogs, or compact panels.",
			},
			{
				guidance: "dont",
				description: "Do not use a second PageHeader for a section of the page. It is the route's one h1; each section below it takes a SectionHeader (an h2 with the same title row, description and actions).",
			},
			{
				guidance: "dont",
				description: "Do not put it outside the Region that holds the page content. It then sits at a different measure from what it introduces, and the page reads as two documents.",
			},
		],
	},
	related: {
		components: [
			"AppHeader",
			"SectionHeader",
			"Breadcrumbs",
			"Button",
		],
	},
	props: [
		{ name: "title", type: "ReactNode", description: "The page title (renders an <h1>)." },
		{
			name: "description",
			type: "ReactNode",
			description: "Supporting copy beneath the title. It stays with the title at every width: actions that wrap go below it.",
		},
		{
			name: "back",
			type: "ReactNode",
			description: "Leading element before the title — typically a back control on drill-in routes. Keep it a ghost icon Button (size=\"icon\", variant=\"ghost\", aria-label=\"Back\") so it stays quieter than the title. A ghost back control bleeds by its inset at the start, so its glyph lines up with the content edge below (Button bleed=\"none\" opts out).",
		},
		{
			name: "actions",
			type: "ReactNode",
			description: "Trailing actions aligned to the title row's end. They drop under the title and its description when those would have less than 20rem beside them (on a phone, nearly always), and the title wraps rather than truncating. On a row under 26rem a single primary button fills it; several actions, or one of another kind, keep their own size. A ghost or link Button at either end of the group bleeds by its own padding, so its label meets the content edge (the end on the title row, the start once wrapped); filled buttons keep their edge on the line. Direct children only.",
		},
		{
			name: "titleAs",
			type: '"h1" | "h2" | "h3"',
			default: '"h1"',
			description:
				"The title's heading element. Keep h1 — the route's one h1. Use h2 only when something above already owns the h1: a shell that renders the route title, or a page showing a PageHeader as an example. h3 is for one inside a section that has its own h2.",
		},
		{
			name: "size",
			type: '"md" | "lg"',
			default: '"md"',
			description:
				"The title's scale. md: text-heading-2 over a text-body-sm description, for product pages. lg: text-display-lg over a text-body-lg lede capped at the prose measure, with more space between and below, for an editorial page (personal site, marketing page, article index). Beside actions or a back control, a title line taller than the controls lifts by half the difference, so its first line stays centered on them.",
		},
	],
	variants: {
		size: ["md", "lg"],
	},
	a11y: ["Renders the title as an <h1>; use one PageHeader per page.",
		"Its title renders the route's `h1`. Do not render another `h1` elsewhere on the page: heading navigation would report two documents, and the outline a screen-reader user builds from it stops matching the page.",
	],
	tokensUsed: ["foreground", "muted-foreground"],
	examples: [
		{
			label: "With actions",
			code: '<PageHeader title="Storage credits" description="Fund permanent storage." actions={<Button>Top up</Button>} />',
		},
		{
			label: "Editorial page title (size lg)",
			code: '<PageHeader size="lg" title="Field notes" description="Essays on making things slowly, from a studio by the sea." actions={<Button variant="outline">Subscribe</Button>} />',
		},
		{
			label: "One per page, inside the region",
			code: `// PageHeader introduces the current route: title, optional description, and the
// actions that act on THIS page.

<Region max="content">
  <PageHeader
    title="Invoices"
    description="Every charge on this account."
    actions={<Button>Export</Button>}
  />
  <p className="text-body-md text-muted-foreground">Page content.</p>
</Region>

// ✗ Outside the Region. The header then sits at a different measure from the
//   content it introduces, and the page reads as two documents.
// ✗ Two on one page. A second one is a section heading: a SectionHeader
//   (an h2 on text-heading-3, same title row and actions), not another PageHeader.
// ✗ Global actions in it (account, search). Those persist across routes and
//   belong in AppHeader.`,
		},
	],
}
