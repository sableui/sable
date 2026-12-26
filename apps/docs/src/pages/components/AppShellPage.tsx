import { appShellMeta, Button, Grid } from "@sableui/react"
import { PreviewCard } from "../../components/PreviewCard"
import {
	Example,
	InlineCode,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function AppShellPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="App Shell"
				lede={ledeFor(appShellMeta)}
			/>

			<Section title="Basic" description="A sidebar and a wide content area: the standard desktop frame.">
				<Example flush>
					<iframe
						src="/preview/settings-page"
						title="SettingsPage preview"
						loading="lazy"
						className="aspect-video w-full"
					/>
				</Example>
				<Button variant="outline" size="sm" className="justify-self-end" render={<a href="/patterns" />}>
					See all page shells
				</Button>
			</Section>

			<Section
				title="Inset frame"
				description="For dense product apps: main becomes a rounded panel that scrolls inside itself. Below lg both frames share one mobile layout."
			>
				<Grid cols={{ base: 1, sm: 2 }} gap={[5, 3]}>
					<PreviewCard
						href="/preview/settings-page"
						title="Flush"
						caption="The default: main sits on the page and the window scrolls"
					/>
					<PreviewCard
						href="/preview/app-shell-inset"
						title="Inset"
						caption="The rail is the ground; main is a raised panel with its own scroll"
					/>
				</Grid>
				<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
					Inset moves the desktop page scroll from the window to{" "}
					<InlineCode>{'<main id="main-content">'}</InlineCode>, so point
					scroll listeners and scroll restoration there. Keep the Sidebar on <InlineCode>surface="rail"</InlineCode>, where it drops its border.
				</p>
			</Section>

			<Section
				title="A panel beside the page"
				description="AppShellAside docks a queue, a conversation or an inspector at the end of the shell. Below its breakpoint, xl by default, it becomes a Sheet."
			>
				<Grid cols={{ base: 1, sm: 2 }} gap={[5, 3]}>
					<PreviewCard
						href="/preview/media-app"
						title="Docked queue"
						caption="Open it full size, then narrow the window to see the sheet"
					/>
				</Grid>
			</Section>

			<Section
				title="SkipLink without AppShell"
				description="AppShell renders a skip link to #main-content. In a layout of your own, add SkipLink yourself."
			>
				<p className="max-w-(--measure-prose) text-body-md text-muted-foreground">
					Put <InlineCode>{"<SkipLink />"}</InlineCode> first in the body and give your{" "}
					<InlineCode>{"<main>"}</InlineCode> <InlineCode>id="main-content"</InlineCode> and{" "}
					<InlineCode>{"tabIndex={-1}"}</InlineCode>. It stays hidden until it is focused.
				</p>
			</Section>

			<MetaFooter meta={appShellMeta} />
		</>
	)
}
