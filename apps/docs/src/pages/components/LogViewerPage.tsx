import { Button, type LogLine, LogViewer, logViewerMeta } from "@sableui/react"
import { useEffect, useMemo, useState } from "react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"

const FAILED: LogLine[] = [
	{ time: "0.0s", text: "Cloning github.example/merrow/trip-planner (main, bcc73e6)" },
	{ time: "0.8s", text: "Cloned in 1.4 s" },
	{ time: "1.7s", text: "Restored build cache from the last release (212 MB)" },
	{ time: "3.3s", text: "Using pnpm 10.33 from packageManager" },
	{ time: "5.4s", text: "pnpm install --frozen-lockfile" },
	{ time: "7.5s", text: "Lockfile is up to date, resolution step is skipped" },
	{ time: "9.6s", text: "Packages: +614" },
	{ time: "11.7s", level: "warning", text: "1 deprecated subdependency found: whatwg-encoding@3.1.1" },
	{ time: "13.8s", text: "Done in 9.8 s" },
	{ time: "18.0s", text: "pnpm build" },
	{ time: "24.0s", text: "Creating an optimized production build" },
	{ time: "30.0s", text: "Compiled 214 modules" },
	{ time: "36.0s", text: "Collecting page data" },
	{ time: "47.4s", level: "error", text: "Error: MAP_TILES_KEY is required when NODE_ENV is production" },
	{ time: "47.4s", level: "error", text: "    at src/env.ts:14" },
	{ time: "47.5s", text: "Build stopped after 48 s" },
	{ time: "47.6s", text: "Nothing was published. Release 212 is still live." },
]

const STEPS = ["Compiled src/routes/plan.tsx", "Compiled src/routes/tickets.tsx", "Optimized public/map/base.webp (412 kB to 96 kB)", "Collected page data for /lines/[id]", "Wrote .output/server/chunks/fares.mjs"]

const REQUESTS: LogLine[] = [
	{ time: "14:32:07", tag: "200", text: "GET /api/routes?from=fell-road&to=quayside&depart=2026-12-23T14:30" },
	{ time: "14:32:08", tag: "304", text: "GET /assets/map/base.webp" },
	{ time: "14:32:09", tag: "504", level: "error", text: "GET /api/departures/market-cross/platform-2/live upstream timed out after 10 s" },
	{ time: "14:32:11", tag: "200", text: "POST /api/tickets/checkout" },
	{ time: "14:32:14", tag: "429", level: "warning", text: "GET /api/alerts?line=all rate limit reached for key pk_live_7f3a" },
	{ time: "14:32:15", tag: "200", text: "GET /api/alerts?line=blue" },
]

const FAILED_CODE = `<LogViewer label="Build log" lines={lines} searchable className="max-h-72" />`
const FOLLOW_CODE = `<LogViewer label="Build log" lines={lines} follow={status === "building"} className="h-64" />`
const REQUESTS_CODE = `<LogViewer
	label="Requests"
	lineNumbers={false}
	searchable
	lines={[
		{ time: "14:32:07", tag: "200", text: "GET /api/routes?from=fell-road&to=quayside" },
		{ time: "14:32:09", tag: "504", level: "error", text: "GET /api/departures/… timed out" },
	]}
/>`
const LARGE_CODE = `<LogViewer label="Worker log" lines={lines} searchable searchBehavior="highlight" wrap={false} />`

function FollowDemo() {
	const [running, setRunning] = useState(false)
	const [lines, setLines] = useState<LogLine[]>(() => FAILED.slice(0, 7))
	useEffect(() => {
		if (!running) return
		const timer = setInterval(() => {
			setLines((now) => [...now, { time: `${(9.6 + now.length * 0.4).toFixed(1)}s`, text: STEPS[now.length % STEPS.length] }])
		}, 400)
		return () => clearInterval(timer)
	}, [running])
	return (
		<LogViewer
			label="Running build log"
			lines={lines}
			follow={running}
			className="h-64"
			actions={
				<Button variant="ghost" size="sm" onClick={() => setRunning(!running)}>
					{running ? "Stop" : "Start build"}
				</Button>
			}
		/>
	)
}

function LargeDemo() {
	const lines = useMemo(
		() =>
			Array.from({ length: 50_000 }, (_, i): LogLine => {
				const failed = i === 31_416
				return {
					time: `${String(Math.floor(i / 3600) % 24).padStart(2, "0")}:${String(Math.floor(i / 60) % 60).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`,
					level: failed ? "error" : "info",
					text: failed ? "worker-3 job 31416 failed: tile set north-sea-12 has no source" : `worker-${i % 4} job ${i} rendered tile set ${["harbour", "fell-road", "quayside"][i % 3]}-${i % 40} in ${20 + ((i * 7) % 90)} ms`,
				}
			}),
		[],
	)
	return <LogViewer label="Worker log" lines={lines} searchable searchBehavior="highlight" wrap={false} className="max-h-80" />
}

export function LogViewerPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Log Viewer" lede={ledeFor(logViewerMeta)} />

			<Section
				title="A failed build"
				description="It opens at the first error, with the lines that led to it above. Search filters the log, and clearing it returns to where you were."
			>
				<Example code={FAILED_CODE}>
					<LogViewer label="Build log" lines={FAILED} searchable className="max-h-72" />
				</Example>
			</Section>

			<Section
				title="Following a stream"
				description="Start the build, then scroll up: following lets go and offers a way back. Reaching the end resumes it."
			>
				<Example code={FOLLOW_CODE}>
					<FollowDemo />
				</Example>
			</Section>

			<Section
				title="Requests"
				description="The status code is a tag, so a long path wraps under itself and the code stays beside the time. In a narrow frame the message moves beneath both."
			>
				<Example code={REQUESTS_CODE}>
					<LogViewer label="Requests" lineNumbers={false} searchable lines={REQUESTS} />
				</Example>
				<Example>
					<div className="w-80 max-w-full">
						<LogViewer label="Requests, narrow" lineNumbers={false} lines={REQUESTS} />
					</div>
				</Example>
			</Section>

			<Section
				title="A large log"
				description="50,000 lines, of which a few hundred are in the page at a time. Search here keeps every line and steps through the matches: press Enter for the next one."
			>
				<Example code={LARGE_CODE}>
					<LargeDemo />
				</Example>
			</Section>

			<MetaFooter meta={logViewerMeta} />
		</>
	)
}
