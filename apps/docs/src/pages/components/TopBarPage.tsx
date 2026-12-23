import {
	Avatar,
	Button,
	CommandMenuTrigger,
	Icon,
	Stack,
	TopBar,
	TopBarBrand,
	TopBarLink,
	TopBarNav,
	type TopBarSurface,
	topBarMeta,
} from "@sableui/react"
import { useState } from "react"
import { PreviewCard } from "../../components/PreviewCard"
import {
	Example,
	InlineCode,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const AREAS = ["Home", "Payments", "Cards"]
const SURFACES: { surface: TopBarSurface; label: string }[] = [
	{ surface: "page", label: "Page" },
	{ surface: "rail", label: "Rail" },
	{ surface: "ink", label: "Ink" },
	{ surface: "brand", label: "Brand" },
]

/** TopBar is sticky; pin it static inside a framed demo. */
function DemoBar({ surface, name, search = false }: { surface?: TopBarSurface; name: string; search?: boolean }) {
	const [current, setCurrent] = useState("Payments")
	return (
		<div className="overflow-hidden rounded-lg border border-border">
			<TopBar
				className="!static"
				visibility="always"
				divided={false}
				surface={surface}
				brand={<TopBarBrand mark={<Icon name="bank" />} label={name} />}
				nav={
					<TopBarNav aria-label={`${name} demo`}>
						{AREAS.map((area) => (
							<TopBarLink
								key={area}
								href={`#${area.toLowerCase()}`}
								active={area === current}
								onClick={(event) => {
									event.preventDefault()
									setCurrent(area)
								}}
							>
								{area}
							</TopBarLink>
						))}
					</TopBarNav>
				}
				search={search ? <CommandMenuTrigger size="sm" shortcut={false} /> : undefined}
				actions={
					<>
						<Button variant="ghost" size="icon" aria-label="Notifications">
							<Icon name="bell" />
						</Button>
						<Avatar size="sm" fallback="NO" alt="Nadia Osei" />
					</>
				}
			/>
		</div>
	)
}

export function TopBarPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Top Bar" lede={ledeFor(topBarMeta)} />

			<Section
				title="In an app"
				description="Areas across the top, the current area's pages down a Sidebar. Open it to scroll: the rail sticks below the bar."
			>
				<PreviewCard
					href="/preview/top-bar-app"
					title="Ledger"
					caption="TopBar from lg up; AppHeader and BottomNav below it"
				/>
			</Section>

			<Section title="Brand, nav and actions" description="The current link's fill glides when the page changes.">
				<Example className="!block">
					<DemoBar name="Ledger" />
				</Example>
			</Section>

			<Section
				title="Surfaces"
				description="Links, ghost buttons and the search trigger ink against the surface. Ink stays dark in both modes; brand uses the theme's primary."
			>
				<Example className="!block">
					<Stack gap={4}>
						{SURFACES.map(({ surface, label }) => (
							<DemoBar key={surface} surface={surface} name={label} search />
						))}
					</Stack>
				</Example>
			</Section>

			<Section title="On a phone" description="The nav and search are desktop parts. BottomNav carries the destinations below lg.">
				<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
					By default the bar hides below lg, and <InlineCode>{"<AppHeader>"}</InlineCode> takes its place in the
					same header slot. Set <InlineCode>visibility="always"</InlineCode> to keep one bar at every width: it
					shows the brand and actions on a phone. Pair either with{" "}
					<InlineCode>{"<BottomNav>"}</InlineCode>.
				</p>
			</Section>

			<MetaFooter meta={topBarMeta} />
		</>
	)
}
