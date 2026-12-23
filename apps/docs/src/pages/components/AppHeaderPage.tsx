import {
	AppHeader,
	appHeaderMeta,
	Avatar,
	Button,
	Icon,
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
				description="App Header disappears at the lg breakpoint. These demos force it visible."
			>
				<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
					A brand, nav or search placed here is gone on a laptop. For a product with its navigation across the
					top, pass <InlineCode>{"<TopBar>"}</InlineCode> to AppShell's header slot beside this one. See{" "}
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
				<Example className="!block">
					<div className="overflow-hidden rounded-lg border border-border">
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
						<div className="p-4 text-body-sm text-muted-foreground">
							Screen content scrolls beneath the sticky header.
						</div>
					</div>
				</Example>
			</Section>

			<Section
				title="Brand header"
				description="Brand wordmark with account actions, for top-level screens."
			>
				<Example className="!block">
					<div className="overflow-hidden rounded-lg border border-border">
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
						<div className="p-4 text-body-sm text-muted-foreground">
							The title column stays centered regardless of side content.
						</div>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={appHeaderMeta} />
		</>
	)
}
