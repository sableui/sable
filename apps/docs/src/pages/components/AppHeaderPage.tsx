import {
	AppHeader,
	appHeaderMeta,
	Avatar,
	Button,
	Entity,
	Icon,
	IconTile,
	NotificationBadge,
} from "@sableui/react"
import {
	Example,
	InlineCode,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

/** AppHeader is sticky + hidden at lg; pin it static and visible for the demo. */
const DEMO_OVERRIDES = "!static lg:!block"

export function AppHeaderPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="App Header"
				lede={ledeFor(appHeaderMeta)}
			/>

			<Section
				title="Mobile only"
				description="App Header disappears at the lg breakpoint, along with anything placed in it."
			>
				<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
					For navigation across the top of a desktop product, pass <InlineCode>{"<TopBar>"}</InlineCode> to AppShell's header slot beside this one. See{" "}
					<a href="/top-bar" className="text-foreground underline underline-offset-4">
						Top Bar
					</a>
					.
				</p>
			</Section>

			<Section
				title="Contextual header"
				description="Back button on the left, title centered, actions on the right."
			>
				<Example flush>
					<div>
						<AppHeader
							className={DEMO_OVERRIDES}
							leading={
								<Button size="icon" variant="ghost" aria-label="Back">
									<Icon name="chevron-left" />
								</Button>
							}
							title="Notifications"
							actions={
								<Button size="icon" variant="ghost" aria-label="Settings">
									<Icon name="gear" />
								</Button>
							}
						/>
						<div className="p-2">
							<Entity leading={<Avatar fallback="MO" alt="" />} title="Mo Ortiz commented on Launch plan" subtitle="10 minutes ago" />
							<Entity leading={<Avatar fallback="AC" alt="" />} title="Ana Chen shared Q4 roadmap" subtitle="Yesterday" />
						</div>
					</div>
				</Example>
			</Section>

			<Section
				title="Brand header"
				description="Brand wordmark with account actions, for top-level screens."
			>
				<Example flush>
					<div>
						<AppHeader
							className={DEMO_OVERRIDES}
							title="Studio"
							actions={
								<>
									<Button
										size="icon"
										variant="ghost"
										aria-label="Notifications"
										badge={<NotificationBadge dot />}
									>
										<Icon name="bell" />
									</Button>
									<Avatar fallback="AM" alt="Alex Morgan" size="sm" />
								</>
							}
						/>
						<div className="p-2">
							<Entity leading={<IconTile icon="folder" />} title="Launch plan" subtitle="Edited today" />
							<Entity leading={<IconTile icon="folder" />} title="Q4 roadmap" subtitle="Edited last week" />
						</div>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={appHeaderMeta} />
		</>
	)
}
