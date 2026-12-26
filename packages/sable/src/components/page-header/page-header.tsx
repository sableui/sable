import type { ComponentPropsWithRef, ReactNode } from "react"
import { cn } from "../../lib/cn"
import { HeadingRow } from "../../lib/heading-row"

export interface PageHeaderProps
	extends Omit<ComponentPropsWithRef<"div">, "title"> {
	/** The page title. */
	title?: ReactNode
	/** Supporting copy beneath the title. */
	description?: ReactNode
	/** Leading element before the title — typically a back control. */
	back?: ReactNode
	/** Trailing actions aligned to the title row's end. */
	actions?: ReactNode
	/**
	 * The title's heading element. `h1` — the route's one h1 — unless something
	 * above already owns it: a shell that renders the route title, or a page that
	 * shows a PageHeader as an example, where it may sit a level deeper still.
	 * @default "h1"
	 */
	titleAs?: "h1" | "h2" | "h3"
	/**
	 * The title's scale. `md` (text-heading-2 over a text-body-sm description)
	 * for product pages: settings, lists, dashboards. `lg` (text-display-lg over
	 * a text-body-lg lede) for an editorial page: a personal site, a marketing
	 * page, an article index. Display type is never product chrome, so keep `lg`
	 * off app routes. @default "md"
	 */
	size?: "md" | "lg"
}

// Paired tiers, one per role, never decomposed. lg is the smallest display tier
// over the lede tier (body-lg carries text-wrap: pretty), with more air between
// them and below the block to match the larger type.
const SIZE = {
	md: { root: "gap-2 [--page-header-space:--spacing(4)]", gap: "gap-2", title: "text-heading-2", description: "text-body-sm" },
	lg: { root: "gap-3 [--page-header-space:--spacing(6)]", gap: "gap-3", title: "text-display-lg", description: "max-w-(--measure-prose) text-body-lg" },
} as const

/**
 * The space under the header, less the gap a Page already puts there. Page sets
 * `--page-header-gap` on a header that is its direct child, so the two overlap
 * (the larger wins) instead of adding up. Anywhere else the header brings its own.
 */
const SPACE_BELOW = "pb-[max(0px,calc(var(--page-header-space)-var(--page-header-gap,0px)))]"

/**
 * One filled button on its own fills the row under 26rem, the width where it no
 * longer fits beside the title. The percentage is of the row, so this follows
 * the header's own width: `(26rem - 100%) * 999` is past 100% when the row is
 * narrower and negative when it is wider. Several actions keep their sizes, and
 * so does an icon button (it is named by aria-label, not by its text).
 */
const LONE_PRIMARY = [
	"has-[>[data-variant=primary]:only-child:not([aria-label])]:min-w-[clamp(0px,calc((26rem-100%)*999),100%)]",
	"[&>[data-variant=primary]:only-child:not([aria-label])]:grow",
].join(" ")

/**
 * PageHeader — an in-flow page heading block: a title row (optional back control
 * + actions) over an optional description, with room for arbitrary children
 * (filters, tabs) below. Distinct from AppHeader (the fixed mobile chrome); this
 * lives inside the content region and reads on every breakpoint.
 *
 *   <PageHeader title="Settings" description="Manage your account." actions={<Button>Save</Button>} />
 *
 * The title wraps rather than truncating — a page's name is the one string that
 * must never be cut — and the actions drop under the title and description when
 * the row runs out of room, where a single primary action fills it. The title
 * sits in a band one control tall, with or without controls beside it, so titles
 * line up from page to page: a one-line title centres on the buttons and a
 * wrapped one starts level with them. A title whose line is taller than the
 * controls (`size="lg"`) is lifted by half the difference instead, so its first
 * line still centres on them.
 */
export function PageHeader({
	title,
	description,
	back,
	actions,
	titleAs: Title = "h1",
	size = "md",
	className,
	children,
	...props
}: PageHeaderProps) {
	return (
		<div
			data-slot="page-header"
			data-size={size}
			className={cn("flex flex-col", SIZE[size].root, SPACE_BELOW, className)}
			{...props}
		>
			<HeadingRow
				as={Title}
				title={title}
				titleClassName={SIZE[size].title}
				band="flex min-h-(--control-md) items-center mt-[min(0px,calc((var(--control-md)_-_1lh)/2))]"
				alwaysBand
				titleBasis="basis-[min(100%,20rem)]"
				leading={back}
				actions={actions}
				actionsClassName={LONE_PRIMARY}
				descriptionGap={SIZE[size].gap}
				description={
					description ? (
						<p className={cn(SIZE[size].description, "text-muted-foreground")}>{description}</p>
					) : null
				}
			/>
			{children}
		</div>
	)
}
PageHeader.displayName = "PageHeader"
