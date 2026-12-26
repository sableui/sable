import type { BlockMeta } from "../lib/meta"

export const kpiSparklineBlockMeta: BlockMeta = {
	name: "KpiSparklineBlock",
	family: "Dashboard",
	kind: "section",
	summary: "A KPI row with trends: three stat cards, each the value in `text-num-xl`, a Sparkline of its last twelve weeks, and the change as a Badge.",
	intent:
		"Reach for this at the top of a dashboard or a landing page's proof section, where each number needs its recent shape. Without the trend, StatRowBlock is calmer; for one headline trend, TrafficTrendBlock.",
	notes: [
		"One tone per measure, shared by its sparkline and its change Badge. The tone says whether the change is good, not which way it went: churn falling is a success.",
		"The sparklines draw on as the row scrolls into view.",
		"One column on a phone, three from sm.",
	],
	a11y: [
		"Each Sparkline is an image named by the measure and the period, with its range spoken.",
		"The change is stated in text (+8.2% vs last quarter) with an arrow icon; color only reinforces it.",
	],
}
