import { GuardrailSection } from "../components/GuardrailSection"
import { Button, Field, Grid, Input, Scroller, useScrollActivity } from "@sableui/react"
import { FOUNDATIONS_BY_SLUG } from "@sableui/react/foundations"
import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { PageHeader, Section } from "../components/docs-ui"
import { Specimen, TouchTarget } from "./foundation-specimen"

/**
 * Foundation pages: title and live demos only. The rules live in the
 * foundation object (src/foundations/<slug>.ts), served to agents as
 * llms/foundations/<slug>.md and `sable docs <slug>`.
 */
function FoundationPage({ slug, lede, children }: { slug: string; lede: string; children?: ReactNode }) {
	const foundation = FOUNDATIONS_BY_SLUG[slug]
	return (
		<>
			<PageHeader title={foundation.title} lede={lede} />
			{children}
			<GuardrailSection page={slug} />
		</>
	)
}

// Literal class names: Tailwind only emits classes it can read in source.
const RADII = [
	"rounded-none",
	"rounded-xs",
	"rounded-sm",
	"rounded-md",
	"rounded-lg",
	"rounded-xl",
	"rounded-full",
] as const

const EDGES = [
	["Hairline", "border border-border"],
	["Strong", "border border-border-strong"],
	["Floating", "border border-border-floating shadow-md"],
	["Focus", "ring-2 ring-ring"],
] as const

export function ShapePage() {
	return (
		<FoundationPage
			slug="shape"
			lede="Corners say what something is: tight on containers, round on actions. Nested corners share a center."
		>
			<Section title="Radius" description="Seven steps. Customize changes them together.">
				<Grid cols={{ base: 3, sm: 4, lg: 7 }} gap={2}>
					{RADII.map((cls) => (
						<Specimen key={cls} token={cls}>
							<div className={`aspect-square border border-border-strong bg-muted ${cls}`} />
						</Specimen>
					))}
				</Grid>
			</Section>
			<Section title="Concentric nesting" description="The inner corner is the outer corner minus the padding, so the curves stay parallel.">
				<ConcentricDemo />
			</Section>
			<Section title="Edges" description="One edge per boundary: a line, a ring or a shadow, never all three.">
				<Grid cols={{ base: 2, lg: 4 }} gap={2}>
					{EDGES.map(([label, cls]) => (
						<Specimen key={label} name={label}>
							<div className={`h-20 rounded-lg bg-card ${cls}`} />
						</Specimen>
					))}
				</Grid>
			</Section>
		</FoundationPage>
	)
}

/** A container and its rows, nested with rounded-concentric — captioned with the real radii. */
function ConcentricDemo() {
	const outer = useRef<HTMLDivElement>(null)
	const inner = useRef<HTMLDivElement>(null)
	const [caption, setCaption] = useState("")
	useLayoutEffect(() => {
		const read = () => {
			if (!outer.current || !inner.current) return
			const o = Number.parseFloat(getComputedStyle(outer.current).borderTopLeftRadius)
			const i = Number.parseFloat(getComputedStyle(inner.current).borderTopLeftRadius)
			const pad = Number.parseFloat(getComputedStyle(outer.current).paddingTop)
			setCaption(`Outer ${Math.round(o)}px, inset ${Math.round(pad)}px, inner ${Math.round(i)}px`)
		}
		read()
		// The look is a <style> element; re-measure whenever it is rewritten.
		const observer = new MutationObserver(read)
		observer.observe(document.head, { subtree: true, childList: true, characterData: true })
		return () => observer.disconnect()
	}, [])
	return (
		<Specimen note={<span className="tabular-nums">{caption}</span>}>
			<div ref={outer} className="grid max-w-sm gap-2 rounded-lg border border-border bg-card p-2">
				{["Inner row", "Inner row", "Inner row"].map((label, i) => (
					<div key={i} ref={i === 0 ? inner : undefined} className="rounded-concentric-lg/2 bg-muted px-3 py-2 text-body-sm">
						{label}
					</div>
				))}
			</div>
		</Specimen>
	)
}

function QuietList() {
	const ref = useScrollActivity()
	return (
		<div ref={ref} className="h-64 overflow-y-auto scrollbar-quiet rounded-lg border border-border bg-card">
			{Array.from({ length: 40 }, (_, i) => (
				<div key={i} className="border-b border-border px-4 py-2 text-body-sm last:border-0">
					Row {i + 1}
				</div>
			))}
		</div>
	)
}

export function ScrollingPage() {
	return (
		<FoundationPage
			slug="scrolling"
			lede="Scrollbars stay out of the way until you need them. Lists get a quiet bar; strips get a fade at the edge."
		>
			<Section title="Vertical lists" description="The bar appears while you scroll or hover.">
				<QuietList />
			</Section>
			<Section title="Horizontal strips" description="The fade shows there is more. The mouse wheel moves the strip sideways.">
				<Scroller orientation="horizontal" label="Example strip">
					<div className="flex gap-3">
						{Array.from({ length: 16 }, (_, i) => (
							<div key={i} className="grid h-24 w-40 shrink-0 place-items-center rounded-lg border border-border bg-card text-label-md">
								Card {i + 1}
							</div>
						))}
					</div>
				</Scroller>
			</Section>
		</FoundationPage>
	)
}

function Floor({ title, caption, children }: { title: string; caption: string; children: ReactNode }) {
	return (
		<Specimen name={title} note={caption}>
			<div className="grid h-36 place-items-center rounded-lg border border-border bg-card p-4">{children}</div>
		</Specimen>
	)
}

export function AccessibilityPage() {
	return (
		<FoundationPage
			slug="accessibility"
			lede="Components handle keyboard and screen readers for you. Every screen still has to meet these minimums."
		>
			<Section title="Minimums">
				<Grid cols={{ base: 1, sm: 2 }} gap={3}>
					<Floor title="Contrast" caption="4.5:1 for text, 3:1 for icons, controls and large text.">
						<div className="flex items-baseline gap-6">
							<span className="text-heading-1">Aa</span>
							<span className="text-heading-1 text-muted-foreground">Aa</span>
						</div>
					</Floor>
					<Floor title="Visible focus" caption="A full-strength ring on everything you can tab to.">
						{/* design-lint-disable-next-line component-restyle -- a specimen of the focus state: the same ring Button's focus-visible applies, drawn statically */}
						<Button variant="secondary" className="ring-2 ring-ring">
							Focused
						</Button>
					</Floor>
					<Floor title="Touch targets" caption="At least 44 by 44px, even when the control looks smaller.">
						<TouchTarget />
					</Floor>
					<Floor title="Not color alone" caption="Pair color with words or an icon.">
						<Field label="Email" error="Enter a valid email" className="w-full max-w-56">
							<Input type="email" defaultValue="mara@" />
						</Field>
					</Floor>
				</Grid>
			</Section>
		</FoundationPage>
	)
}
