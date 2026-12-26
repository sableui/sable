import { Entity, Pill, Scroller, scrollerMeta } from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const ITEMS = [
	"Annual report",
	"Brand refresh",
	"Checkout redesign",
	"Customer interviews",
	"Data migration",
	"Field notes",
	"Holiday campaign",
	"Launch plan",
	"Mobile onboarding",
	"Partner portal",
	"Pricing page",
	"Q3 planning",
	"Release notes",
	"Search quality",
	"Support handbook",
	"Usage reports",
]
const TAGS = [
	"Photography",
	"Generative",
	"Music",
	"Writing",
	"Illustration",
	"Animation",
	"3D",
	"Pixel art",
	"Collage",
	"Typography",
]

export function ScrollerPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Scroller"
				lede={ledeFor(scrollerMeta)}
			/>

			<Section title="Basic" description="The edges fade only where there is more to scroll.">
				<Example
					code={`<Scroller label="Projects" className="h-64 w-full max-w-sm">
  <div className="divide-y divide-border">
    {items.map((item) => <Entity key={item} title={item} />)}
  </div>
</Scroller>`}
				>
					<Scroller label="Projects" className="h-64 w-full max-w-sm">
						<div className="divide-y divide-border">
							{ITEMS.map((item) => <Entity key={item} title={item} />)}
						</div>
					</Scroller>
				</Example>
			</Section>

			<Section title="Horizontal" description="The same fade on the left and right edges.">
				<Example
					code={`<Scroller orientation="horizontal" label="Tags" className="w-full max-w-md">
  <div className="flex gap-2">
    {tags.map((tag) => <Pill key={tag}>{tag}</Pill>)}
  </div>
</Scroller>`}
				>
					<Scroller
						orientation="horizontal"
						label="Tags"
						className="w-full max-w-md"
					>
						<div className="flex gap-2">
							{TAGS.map((tag) => <Pill key={tag}>{tag}</Pill>)}
						</div>
					</Scroller>
				</Example>
			</Section>

			<Section
				title="Capped, not fixed"
				description="A short list keeps its own height. A long one scrolls once it passes the cap."
			>
				<Example
					code={`<Scroller label="All projects" className="max-h-64 w-full max-w-xs">
  <div className="divide-y divide-border">
    {items.map((item) => <Entity key={item} title={item} />)}
  </div>
</Scroller>
<Scroller label="Recent projects" className="max-h-64 w-full max-w-xs">
  <div className="divide-y divide-border">
    {items.slice(0, 3).map((item) => <Entity key={item} title={item} />)}
  </div>
</Scroller>`}
				>
					<div className="flex w-full flex-col items-start justify-center gap-8 sm:flex-row">
						<Scroller label="All projects" className="max-h-64 w-full max-w-xs">
							<div className="divide-y divide-border">
								{ITEMS.map((item) => <Entity key={item} title={item} />)}
							</div>
						</Scroller>
						<Scroller label="Recent projects" className="max-h-64 w-full max-w-xs">
							<div className="divide-y divide-border">
								{ITEMS.slice(0, 3).map((item) => <Entity key={item} title={item} />)}
							</div>
						</Scroller>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={scrollerMeta} />
		</>
	)
}
