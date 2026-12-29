import { GuardrailSection } from "../components/GuardrailSection"
import { CodeBlock, useSableTheme } from "@sableui/react"
import { useLayoutEffect, useRef, useState } from "react"
import { Example, PageHeader, Section } from "../components/docs-ui"
import { Prose } from "../components/Markdown"
import { useCustomizer } from "../customizer/CustomizerProvider"

interface Spec {
	cls: string
	sample: string
	/** What neither the number nor the section says. */
	note?: string
}

/**
 * The tier as this page renders it: size, line height and weight, read from the
 * sample itself after layout. Hard-coded numbers were the default theme's and
 * went wrong the moment the theme picker, the customizer or --type-base moved
 * (Verdant's heading-1 is 40px at 700, not 36 at 600).
 */
function useRenderedType<T extends HTMLElement>() {
	const ref = useRef<T>(null)
	const { css } = useCustomizer()
	const { themeId, mode } = useSableTheme()
	const [meta, setMeta] = useState<{ size: string; weight: string } | null>(null)
	useLayoutEffect(() => {
		const frame = requestAnimationFrame(() => {
			const el = ref.current
			if (!el) return
			const style = getComputedStyle(el)
			const px = (value: string) => Math.round(Number.parseFloat(value) * 10) / 10
			setMeta({ size: `${px(style.fontSize)} / ${px(style.lineHeight)}px`, weight: style.fontWeight })
		})
		return () => cancelAnimationFrame(frame)
	}, [css, themeId, mode])
	return [ref, meta] as const
}

function SpecRow({ spec }: { spec: Spec }) {
	const [ref, meta] = useRenderedType<HTMLDivElement>()
	return (
		<div className="grid grid-cols-1 items-baseline gap-2 border-b border-border py-4 first:pt-0 last:border-0 last:pb-0 md:grid-cols-12 md:gap-4">
			<code className="text-mono-caption text-muted-foreground md:col-span-3">{spec.cls}</code>
			<div ref={ref} className={`min-w-0 wrap-break-word md:col-span-6 ${spec.cls}`}>
				{spec.sample}
			</div>
			<div className="flex flex-wrap gap-x-4 text-caption tabular-nums text-muted-foreground md:col-span-3">
				<span className="min-w-20">{meta?.size ?? "—"}</span>
				<span>{meta?.weight}</span>
				{spec.note ? <span>{spec.note}</span> : null}
			</div>
		</div>
	)
}

/** One family's tiers, ruled like the lines of a specimen sheet. */
function Specs({ specs }: { specs: Spec[] }) {
	return (
		<div>
			{specs.map((spec) => (
				<SpecRow key={spec.cls} spec={spec} />
			))}
		</div>
	)
}

const display: Spec[] = [
	{ cls: "text-display-4xl", sample: "Art." },
	{ cls: "text-display-3xl", sample: "Work." },
	{ cls: "text-display-2xl", sample: "New art." },
	{ cls: "text-display-xl", sample: "Keep the work." },
	{ cls: "text-display-lg", sample: "Preserve the work." },
]
const heading: Spec[] = [
	{ cls: "text-heading-1", sample: "Discover new work" },
	{ cls: "text-heading-2", sample: "Recently viewed" },
	{ cls: "text-heading-3", sample: "Pricing and billing" },
	{ cls: "text-heading-4", sample: "Notification preferences" },
]
const title: Spec[] = [
	{ cls: "text-title-lg", sample: "Untitled (gold rush)" },
	{ cls: "text-title-sm", sample: "Invoice INV-0042" },
]
const body: Spec[] = [
	{
		cls: "text-body-lg",
		sample: "Choose clear, readable type that helps people understand the page and complete their task.",
	},
	{ cls: "text-body-md", sample: "Save your work, share it with your team, and come back when you're ready." },
	{ cls: "text-body-sm", sample: "You can change this later from privacy settings." },
	{ cls: "text-body-xs", sample: "Queued 3 of 12. Retrying in 20 seconds." },
]
const label: Spec[] = [
	{ cls: "text-label-lg", sample: "Upgrade plan" },
	{ cls: "text-label-md", sample: "12 members" },
	{ cls: "text-label-sm", sample: "Updated today" },
	{ cls: "text-label-xs", sample: "Trending now" },
	{ cls: "text-caption", sample: "Posted 2 hours ago" },
]
const overline: Spec[] = [{ cls: "text-overline", sample: "New this week" }]
const number: Spec[] = [
	{ cls: "text-num-display", sample: "318 km/h", note: "Display face" },
	{ cls: "text-num-2xl", sample: "$48,210.64" },
	{ cls: "text-num-xl", sample: "1,204 orders" },
	{ cls: "text-num-lg", sample: "98.6%" },
	{ cls: "text-num-md", sample: "$1,840.00" },
	{ cls: "text-num-sm", sample: "$312.75" },
]
const mono: Spec[] = [
	{ cls: "text-mono-xl", sample: "SB-2048" },
	{ cls: "text-mono-lg", sample: "v0.33.0-rc.2" },
	{ cls: "text-mono-md", sample: "5J7s…8xQp" },
	{ cls: "text-mono-caption", sample: "eu-west-1" },
	{ cls: "text-mono-sm", sample: "req_5J7s8xQp" },
]
const workspace: Spec[] = [
	{ cls: "text-ui-title", sample: "Layer properties" },
	{ cls: "text-ui-section", sample: "Appearance" },
	{ cls: "text-ui-md", sample: "Opacity" },
	{ cls: "text-ui-body", sample: "Applies to every selected layer." },
	{ cls: "text-ui-sm", sample: "Blend mode" },
	{ cls: "text-ui-micro", sample: "Auto-saved" },
	{ cls: "text-ui-num", sample: "1,280 × 720" },
]

export function TypographyPage() {
	return (
		<>
			<PageHeader
				title="Typography"
				lede="A small, fixed set of type styles. Pick one by the job the text does. Beside each are its size, line height and weight, measured on this page."
			/>

			<Section
				title="Type base"
				description="One number scales every size on the page. The default is 16, which this site uses. A reading product might set 17."
			>
				<CodeBlock code={`:root {\n  --type-base: 17;\n}`} />
				<Prose>{"Set it on `:root`, a theme scope or a preset. Leave the root `font-size` alone: changing it also resizes every rem and overrides the reader's browser text size."}</Prose>
			</Section>

			<Section title="Display" description="For a landing page hero. One per view, and never inside a product screen.">
				<Specs specs={display} />
			</Section>
			<Section title="Heading" description="The page outline, from the page title down to a card group.">
				<Specs specs={heading} />
			</Section>
			<Section title="Title" description="Names a card, dialog, sheet or list row.">
				<Specs specs={title} />
			</Section>
			<Section title="Body" description="Reading text, from the lede down to dense metadata.">
				<Specs specs={body} />
			</Section>
			<Section title="Label" description="Short interface text in sentence case: buttons, fields, badges and timestamps.">
				<Specs specs={label} />
			</Section>
			<Section
				title="Overline"
				description="The eyebrow above a marketing heading, at most one per view. In a product, use `text-caption` or `text-label-md`."
			>
				<Specs specs={overline} />
			</Section>
			<Section
				title="Number"
				description="Money, counts and table amounts, with digits of equal width. Use `text-num-2xl` for the one figure a screen is about."
			>
				<Specs specs={number} />
			</Section>
			<Section title="Mono" description="Code, IDs, keys and log lines. Use the two largest when the code is the content.">
				<Specs specs={mono} />
			</Section>
			<Section
				title="Workspace tiers"
				description="Sizes for editors and tools. Inside a Workspace the styles above shrink to these, and they do not follow the type base."
			>
				<Specs specs={workspace} />
			</Section>
			<Section
				title="Lists"
				description="Put the class on a native `ul`, `ol` or `dl`."
			>
				<Example
					code={`<ul className="sable-list">
  <li>Drafts sync across devices</li>
  <li>Offline edits merge when you reconnect</li>
  <li>Version history keeps 30 days</li>
</ul>`}
				>
					<ul className="sable-list max-w-md">
						<li>Drafts sync across devices</li>
						<li>Offline edits merge when you reconnect</li>
						<li>Version history keeps 30 days</li>
					</ul>
				</Example>
				<Example
					code={`<ol className="sable-list-numbered">
  <li>Install @sableui/react</li>
  <li>Import the styles after Tailwind</li>
  <li>Wrap the app in IconProvider</li>
</ol>`}
				>
					<ol className="sable-list-numbered max-w-md">
						<li>Install @sableui/react</li>
						<li>Import the styles after Tailwind</li>
						<li>Wrap the app in IconProvider</li>
					</ol>
				</Example>
				<Example
					code={`<dl className="sable-list-dl">
  <dt>Order</dt>
  <dd className="text-mono-md">SB-2048</dd>
  <dt>Status</dt>
  <dd className="text-success">Shipped</dd>
  <dt>Ship to</dt>
  <dd>Mara Okafor, 14 Rue des Lilas, 75011 Paris</dd>
  <dt>Total</dt>
  <dd>$184.00</dd>
</dl>`}
				>
					<dl className="sable-list-dl w-full max-w-sm">
						<dt>Order</dt>
						<dd className="text-mono-md">SB-2048</dd>
						<dt>Status</dt>
						<dd className="text-success">Shipped</dd>
						<dt>Ship to</dt>
						<dd>Mara Okafor, 14 Rue des Lilas, 75011 Paris</dd>
						<dt>Total</dt>
						<dd>$184.00</dd>
					</dl>
				</Example>
				<Example
					code={`<div className="@container">
  <dl className="sable-list-dl sable-list-dl-2 tabular-nums">
    <dt>Posts</dt><dd>128</dd>
    <dt>Followers</dt><dd>4.2k</dd>
    <dt>Projects</dt><dd>12</dd>
    <dt>Joined</dt><dd>March 2024</dd>
  </dl>
</div>`}
				>
					<div className="@container w-full max-w-lg">
						<dl className="sable-list-dl sable-list-dl-2 tabular-nums">
							<dt>Posts</dt>
							<dd>128</dd>
							<dt>Followers</dt>
							<dd>4.2k</dd>
							<dt>Projects</dt>
							<dd>12</dd>
							<dt>Joined</dt>
							<dd>March 2024</dd>
						</dl>
					</div>
				</Example>
			</Section>
			<GuardrailSection page="typography" />
		</>
	)
}
