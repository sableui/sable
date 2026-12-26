import {
	Button,
	Collapsible,
	collapsibleMeta,
	CollapsibleIndicator,
	CollapsiblePanel,
	CollapsibleTrigger,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function CollapsiblePage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Collapsible"
				lede={ledeFor(collapsibleMeta)}
			/>

			<Section
				title="Basic"
				description="A trigger shows and hides extra content in place."
			>
				<Example>
					<Collapsible className="w-full max-w-sm">
						<CollapsibleTrigger
							render={
								<Button variant="ghost" bleed="start">
									What happens when I archive?
									<CollapsibleIndicator />
								</Button>
							}
						/>
						<CollapsiblePanel>
							<p className="text-body-md text-muted-foreground pt-3">
								Archived projects stay searchable and can be restored at any
								time, but they stop counting toward your plan's project
								limit.
							</p>
						</CollapsiblePanel>
					</Collapsible>
				</Example>
			</Section>

			<Section
				title="Open by default"
				description="Starts expanded, and the trigger still closes it."
			>
				<Example>
					<Collapsible defaultOpen className="w-full max-w-sm">
						<CollapsibleTrigger
							render={
								<Button variant="ghost" bleed="start">
									Release notes
									<CollapsibleIndicator />
								</Button>
							}
						/>
						<CollapsiblePanel>
							<p className="text-body-md text-muted-foreground pt-3">
								Search is faster, and exports keep their column order.
							</p>
						</CollapsiblePanel>
					</Collapsible>
				</Example>
			</Section>

			<Section
				title="Group header"
				description='Set direction="end" to point the caret sideways while closed and down when open, for a grouped list or a tree row.'
			>
				<Example>
					<Collapsible defaultOpen className="w-full max-w-sm">
						<CollapsibleTrigger
							render={
								<Button variant="ghost" size="sm" bleed="start">
									<CollapsibleIndicator direction="end" />
									In progress
									<span className="text-label-sm text-muted-foreground">3</span>
								</Button>
							}
						/>
						<CollapsiblePanel>
							<ul className="sable-list pt-2 text-body-md text-muted-foreground">
								<li>Refine product detail page</li>
								<li>Build the ingredient library</li>
								<li>Resolve keyboard focus order</li>
							</ul>
						</CollapsiblePanel>
					</Collapsible>
				</Example>
			</Section>

			<MetaFooter meta={collapsibleMeta} />
		</>
	)
}
