import { AreaChart, Toggle, ToggleGroup, areaChartMeta } from "@sableui/react"
import { useState } from "react"
import { ComponentPlayground, Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"
import { DAILY, DEVICES, DEVICES_WITH_ICONS, PRICES, VISITORS, shortDate, shortMonth } from "../../content/chart-data"

const RANGES = { "90d": 90, "30d": 30, "7d": 7 } as const

function InteractiveArea() {
	const [range, setRange] = useState<keyof typeof RANGES>("90d")
	return (
		<div className="flex w-full flex-col gap-4">
			<ToggleGroup value={[range]} onValueChange={(v: unknown[]) => v[0] && setRange(v[0] as keyof typeof RANGES)} aria-label="Time range" className="self-end">
				<Toggle value="90d">3 months</Toggle>
				<Toggle value="30d">30 days</Toggle>
				<Toggle value="7d">7 days</Toggle>
			</ToggleGroup>
			<AreaChart
				label="Daily visitors"
				data={DAILY.slice(-RANGES[range])}
				index="date"
				series={DEVICES}
				indexFormatter={shortDate}
				curve="linear"
				stacked
				className="h-72"
			/>
		</div>
	)
}

export function AreaChartPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Area Chart" lede={ledeFor(areaChartMeta)} />
			<ComponentPlayground meta={areaChartMeta} />

			<Section title="Basic" description="One series, joined with straight lines so each value reads exactly.">
				<Example replayable>
					<AreaChart label="Desktop visitors" data={VISITORS} index="month" series={[DEVICES[0]]} indexFormatter={shortMonth} curve="linear" />
				</Example>
			</Section>

			<Section
				title="Curves"
				description="Smooth suits an average or a general trend. Step holds each value until the next."
			>
				<Example replayable>
					<div className="grid w-full gap-6 md:grid-cols-2">
						<AreaChart label="Desktop visitors, smooth" data={VISITORS} index="month" series={[DEVICES[0]]} indexFormatter={shortMonth} curve="smooth" />
						<AreaChart label="Desktop visitors, step" data={VISITORS} index="month" series={[DEVICES[0]]} indexFormatter={shortMonth} curve="step" />
					</div>
				</Example>
			</Section>

			<Section title="Stacked" description="A total and its parts. Two or more series get a legend.">
				<Example replayable>
					<AreaChart label="Visitors by device" data={VISITORS} index="month" series={DEVICES} indexFormatter={shortMonth} curve="linear" stacked tooltip={{ indicator: "dot", showTotal: true }} />
				</Example>
			</Section>

			<Section title="Stacked to 100%" description="Each month as a whole, to compare shares rather than totals.">
				<Example replayable>
					<AreaChart label="Share of visitors by device" data={VISITORS} index="month" series={DEVICES} indexFormatter={shortMonth} curve="linear" stacked="expand" yAxis tooltip={{ indicator: "line" }} />
				</Example>
			</Section>

			<Section
				title="Gradient"
				description="A fade from the series color, for a lighter fill on landing pages and decks."
			>
				<Example replayable>
					<AreaChart label="Visitors by device" data={VISITORS} index="month" series={DEVICES} indexFormatter={shortMonth} gradient />
				</Example>
			</Section>

			<Section
				title="A forecast"
				description="A second, dashed series starts where the first one stops. An auto domain fits the axis to the price, and a reference line marks today."
			>
				<Example replayable>
					<AreaChart
						label="Price with a forecast"
						data={PRICES}
						index="day"
						series={[
							{ key: "price", label: "Price" },
							{ key: "forecast", label: "Forecast", dashed: true },
						]}
						curve="linear"
						domain="auto"
						yAxis
						yAxisSide="right"
						yAxisWidth={48}
						axisFormatter={(v) => `$${Math.round(v / 1000)}K`}
						valueFormatter={(v) => `$${v.toLocaleString("en-US")}`}
						referenceLines={[{ category: "Wed", label: "Today" }]}
					/>
				</Example>
			</Section>

			<Section title="Axes and icons" description="A value axis for reading numbers off, and icons in the legend and tooltip.">
				<Example replayable>
					<AreaChart label="Visitors by device" data={VISITORS} index="month" series={DEVICES_WITH_ICONS} indexFormatter={shortMonth} curve="linear" yAxis stacked />
				</Example>
			</Section>

			<Section title="Interactive" description="Changing the data eases the shape from old to new.">
				<Example replayable>
					<InteractiveArea />
				</Example>
			</Section>

			<MetaFooter meta={areaChartMeta} />
		</>
	)
}
