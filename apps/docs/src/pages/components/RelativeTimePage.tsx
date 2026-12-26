import { RelativeTime, relativeTimeMeta, TooltipProvider } from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

// Offsets from page load. RelativeTime measures against the real clock, so a
// fixed base date drifted every example to "over 1 year ago".
const BASE = Date.now()
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const minutesAgo = new Date(BASE - 3 * MINUTE)
const hoursAgo = new Date(BASE - 5 * HOUR)
const daysAgo = new Date(BASE - 6 * DAY)

export function RelativeTimePage() {
	return (
		<>
			<PageHeader
				title="Relative time"
				lede={ledeFor(relativeTimeMeta)}
			/>

			<Section
				title="Basic"
				description="Hover or focus to see the exact date and time."
			>
				<Example code="<TooltipProvider><RelativeTime date={minutesAgo} /></TooltipProvider>">
					<TooltipProvider>
						<RelativeTime date={minutesAgo} />
					</TooltipProvider>
				</Example>
			</Section>

			<Section title="Distances" description="Minutes, hours and days ago.">
				<Example>
					<TooltipProvider>
						<div className="flex flex-col gap-3">
							<RelativeTime date={minutesAgo} />
							<RelativeTime date={hoursAgo} />
							<RelativeTime date={daysAgo} />
						</div>
					</TooltipProvider>
				</Example>
			</Section>

			<Section title="Short" description="For dense rows. The full date stays in the tooltip.">
				<Example code={`<TooltipProvider><RelativeTime format="short" date={deploy.createdAt} /></TooltipProvider>`}>
					<TooltipProvider>
						<div className="flex gap-6 text-body-sm text-muted-foreground">
							<RelativeTime format="short" date={BASE} />
							<RelativeTime format="short" date={minutesAgo} />
							<RelativeTime format="short" date={hoursAgo} />
							<RelativeTime format="short" date={daysAgo} />
							<RelativeTime format="short" date={BASE - 120 * DAY} />
						</div>
					</TooltipProvider>
				</Example>
			</Section>

			<Section
				title="Measured from a fixed instant"
				description="Pass now to measure from a known time, such as the request time on a server-rendered page."
			>
				<Example code="<TooltipProvider><RelativeTime date={post.createdAt} now={requestTime} /></TooltipProvider>">
					<TooltipProvider>
						<RelativeTime date={hoursAgo} now={BASE} />
					</TooltipProvider>
				</Example>
			</Section>

			<MetaFooter meta={relativeTimeMeta} />
		</>
	)
}
