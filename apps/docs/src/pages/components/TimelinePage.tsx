import {
	Avatar,
	Code,
	Density,
	MenuItem,
	OverflowMenu,
	PanelSection,
	RelativeTime,
	Timeline,
	timelineMeta,
	TimelineItem,
} from "@sableui/react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

const HOUR = 60 * 60 * 1000
const ago = (hours: number) => new Date(Date.now() - hours * HOUR)

export function TimelinePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Timeline" lede={ledeFor(timelineMeta)} />

			<Section
				title="Activity on a record"
				description="An avatar for what a person did, an icon for a change the system recorded. The line says who and what; the body holds the note itself."
			>
				<Example
					code={`<Timeline aria-label="Activity">
	<TimelineItem
		leading={<Avatar size="xs" fallback="MK" alt="" />}
		author="Mara Kim"
		event="logged a call"
		time={<RelativeTime format="short" date={call.at} />}
	>
		Finance wants the annual price before Friday. Priya joins the next one.
	</TimelineItem>
	<TimelineItem
		icon="kanban"
		author="Mara Kim"
		event="moved the deal to Proposal"
		time={<RelativeTime format="short" date={move.at} />}
	/>
	<TimelineItem
		leading={<Avatar size="xs" fallback="JR" alt="" />}
		author="Jonas Reyes"
		event="added a note"
		time={<RelativeTime format="short" date={note.at} />}
	>
		They run two warehouses and count stock by hand.
	</TimelineItem>
</Timeline>`}
				>
					<Timeline aria-label="Activity" className="max-w-md">
						<TimelineItem
							leading={<Avatar size="xs" fallback="MK" alt="" />}
							author="Mara Kim"
							event="logged a call"
							time={<RelativeTime format="short" date={ago(20)} />}
						>
							Finance wants the annual price before Friday. Priya joins the next one.
						</TimelineItem>
						<TimelineItem
							icon="kanban"
							author="Mara Kim"
							event="moved the deal to Proposal"
							time={<RelativeTime format="short" date={ago(75)} />}
						/>
						<TimelineItem
							leading={<Avatar size="xs" fallback="JR" alt="" />}
							author="Jonas Reyes"
							event="added a note"
							time={<RelativeTime format="short" date={ago(220)} />}
						>
							They run two warehouses and count stock by hand.
						</TimelineItem>
					</Timeline>
				</Example>
			</Section>

			<Section
				title="Deploy history"
				description="Icons when what happened matters more than who did it. Give a tone to the outcome worth finding and leave the rest neutral."
			>
				<Example
					code={`<Timeline aria-label="Deploys">
	<TimelineItem icon="rocket" author="Jonas Reyes" event="deployed to production" time={…} />
	<TimelineItem
		icon="warning"
		tone="destructive"
		author="Jonas Reyes"
		event="deployed to production and the build failed"
		time={…}
	>
		<Code>Type error in checkout/total.ts</Code>
	</TimelineItem>
	<TimelineItem icon="git-branch" author="Ana Sol" event="opened fix/rounding" time={…} />
</Timeline>`}
				>
					<Timeline aria-label="Deploys" className="max-w-md">
						<TimelineItem
							icon="rocket"
							author="Jonas Reyes"
							event="deployed to production"
							time={<RelativeTime format="short" date={ago(2)} />}
						/>
						<TimelineItem
							icon="warning"
							tone="destructive"
							author="Jonas Reyes"
							event="deployed to production and the build failed"
							time={<RelativeTime format="short" date={ago(3)} />}
						>
							<Code>Type error in checkout/total.ts</Code>
						</TimelineItem>
						<TimelineItem
							icon="git-branch"
							author="Ana Sol"
							event="opened fix/rounding"
							time={<RelativeTime format="short" date={ago(5)} />}
						/>
					</Timeline>
				</Example>
			</Section>

			<Section
				title="Actions on an event"
				description="What can be done to an event sits at the end of its line, in one column. It shows on hover or focus, and always on touch."
			>
				<Example
					code={`<TimelineItem
	leading={<Avatar size="xs" fallback="MK" alt="" />}
	author="Mara Kim"
	event="logged a call"
	time={…}
	actions={
		<OverflowMenu size="icon-xs" label="Actions for Mara's call">
			<MenuItem>Edit note</MenuItem>
			<MenuItem variant="destructive">Delete</MenuItem>
		</OverflowMenu>
	}
>
	Finance wants the annual price before Friday.
</TimelineItem>`}
				>
					<Timeline aria-label="Activity" className="max-w-md">
						{(
							[
								["Mara Kim", "MK", "logged a call", 20, "Finance wants the annual price before Friday."],
								["Jonas Reyes", "JR", "sent the quote", 75, null],
							] as const
						).map(([author, initials, event, hours, note]) => (
							<TimelineItem
								key={event}
								leading={<Avatar size="xs" fallback={initials} alt="" />}
								author={author}
								event={event}
								time={<RelativeTime format="short" date={ago(hours)} />}
								actions={
									<OverflowMenu size="icon-xs" label={`Actions: ${author} ${event}`}>
										<MenuItem>Edit</MenuItem>
										<MenuItem variant="destructive">Delete</MenuItem>
									</OverflowMenu>
								}
							>
								{note}
							</TimelineItem>
						))}
					</Timeline>
				</Example>
			</Section>

			<Section title="Dots" description="With no avatar and no icon, each event is a dot: enough for one document's history.">
				<Example
					code={`<Timeline aria-label="Document history">
	<TimelineItem author="Ana Sol" event="published version 4" time="Oct 12" />
	<TimelineItem author="Ana Sol" event="edited the summary" time="Oct 11" />
	<TimelineItem author="Jonas Reyes" event="created the document" time="Oct 9" />
</Timeline>`}
				>
					<Timeline aria-label="Document history" className="max-w-md">
						<TimelineItem author="Ana Sol" event="published version 4" time="Oct 12" />
						<TimelineItem author="Ana Sol" event="edited the summary" time="Oct 11" />
						<TimelineItem author="Jonas Reyes" event="created the document" time="Oct 9" />
					</Timeline>
				</Example>
			</Section>

			<Section
				title="In a panel"
				description="In a compact scope the rail and the type step down to the panel's scale. Use the 2xs avatar there."
			>
				<Example
					code={`<PanelSection title="Activity">
	<Timeline aria-label="Activity">
		<TimelineItem leading={<Avatar size="2xs" fallback="MK" alt="" />} author="Mara Kim" event="logged a call" time={…}>
			Wants the annual price before Friday.
		</TimelineItem>
		<TimelineItem leading={<Avatar size="2xs" fallback="JR" alt="" />} author="Jonas Reyes" event="created the deal" time={…} />
	</Timeline>
</PanelSection>`}
				>
					<Density value="compact" className="w-full max-w-xs">
						<PanelSection title="Activity">
							<Timeline aria-label="Activity">
								<TimelineItem
									leading={<Avatar size="2xs" fallback="MK" alt="" />}
									author="Mara Kim"
									event="logged a call"
									time={<RelativeTime format="short" date={ago(20)} />}
								>
									Wants the annual price before Friday.
								</TimelineItem>
								<TimelineItem
									leading={<Avatar size="2xs" fallback="JR" alt="" />}
									author="Jonas Reyes"
									event="created the deal"
									time={<RelativeTime format="short" date={ago(300)} />}
								/>
							</Timeline>
						</PanelSection>
					</Density>
				</Example>
			</Section>

			<MetaFooter meta={timelineMeta} />
		</>
	)
}
