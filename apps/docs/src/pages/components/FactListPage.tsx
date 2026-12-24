import { Avatar, Button, FactItem, FactList, factListMeta } from "@sableui/react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"

const DEPLOYMENT = `<FactList aria-label="Deployment">
	<FactItem term="Address" mono copyable>trip-planner-bcc73e6.slipway.example</FactItem>
	<FactItem term="Branch" mono>main</FactItem>
	<FactItem term="Commit" mono copyable>bcc73e6</FactItem>
	<FactItem term="Author">
		<span className="inline-flex items-center gap-2"><Avatar size="2xs" fallback="IO" alt="" />Ines Okafor</span>
	</FactItem>
	<FactItem term="Took">48s</FactItem>
	<FactItem term="Reviewer" />
</FactList>`

const DNS = `<FactList termWidth="7rem" aria-label="DNS record">
	<FactItem term="Type" mono>CNAME</FactItem>
	<FactItem term="Name" mono copyable>fares</FactItem>
	<FactItem term="Value" mono copyable>in.slipway.example</FactItem>
</FactList>`

const REVIEW = `<FactList align="end" divided aria-label="Payment">
	<FactItem term="From">Operating account</FactItem>
	<FactItem term="To">Halden Print Works</FactItem>
	<FactItem term="Arrives">Tomorrow by 5 pm</FactItem>
	<FactItem term="Fee"><span className="text-num-sm">$0.00</span></FactItem>
	<FactItem term="Amount"><span className="text-num-sm">$4,218.50</span></FactItem>
</FactList>`

const STACKED = `<FactList orientation="vertical" aria-label="Company">
	<FactItem term="Website" copyable="https://halden.example">
		<a href="#website" className="underline underline-offset-2">halden.example</a>
	</FactItem>
	<FactItem term="Billing address">Halden Print Works, 14 Tannery Lane, Unit 6, Leith EH6 5NA</FactItem>
	<FactItem term="Image digest" mono copyable truncate="middle">
		sha256:9f2c4e7a1b3d5f60c8e2a4b6d8f0e1c3a5b7d9f2
	</FactItem>
	<FactItem term="Owner"><Button size="sm" variant="secondary">Set owner</Button></FactItem>
</FactList>`

export function FactListPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Fact List" lede={ledeFor(factListMeta)} />

			<Section
				title="A side rail"
				description="Values start on one edge, after the longest term. Copy sits right after the value it takes, and an empty fact says so."
			>
				<Example code={DEPLOYMENT}>
					<div className="w-full max-w-80">
						<FactList aria-label="Deployment">
							<FactItem term="Address" mono copyable>trip-planner-bcc73e6.slipway.example</FactItem>
							<FactItem term="Branch" mono>main</FactItem>
							<FactItem term="Commit" mono copyable>bcc73e6</FactItem>
							<FactItem term="Author">
								<span className="inline-flex items-center gap-2">
									<Avatar size="2xs" fallback="IO" alt="" />
									Ines Okafor
								</span>
							</FactItem>
							<FactItem term="Took">48s</FactItem>
							<FactItem term="Reviewer" />
						</FactList>
					</div>
				</Example>
			</Section>

			<Section
				title="Figures"
				description="For a few numbers that are the picture. Each is set in the display face with tabular digits and its term beneath. A figure never wraps; the columns do, at 8rem or the width you give termWidth."
			>
				<Example
					code={`<FactList appearance="figures" aria-label="Route">
	<FactItem term="Distance">12.4 km</FactItem>
	<FactItem term="Climb">1,180 m</FactItem>
	<FactItem term="Usual time">5 h 20</FactItem>
	<FactItem term="Highest point">2,998 m</FactItem>
</FactList>`}
				>
					<FactList appearance="figures" aria-label="Route" className="w-full">
						<FactItem term="Distance">12.4 km</FactItem>
						<FactItem term="Climb">1,180 m</FactItem>
						<FactItem term="Usual time">5 h 20</FactItem>
						<FactItem term="Highest point">2,998 m</FactItem>
					</FactList>
				</Example>
			</Section>

			<Section
				title="Values to paste elsewhere"
				description="In a wide column the button stays beside a short value. A fixed term width lines this list up with another one."
			>
				<Example code={DNS}>
					<div className="w-full max-w-lg">
						<FactList termWidth="7rem" aria-label="DNS record">
							<FactItem term="Type" mono>CNAME</FactItem>
							<FactItem term="Name" mono copyable>fares</FactItem>
							<FactItem term="Value" mono copyable>in.slipway.example</FactItem>
						</FactList>
					</div>
				</Example>
			</Section>

			<Section title="A review" description="Ruled, with the values at the far edge, for the last look before something is sent.">
				<Example code={REVIEW}>
					<div className="w-full max-w-sm">
						<FactList align="end" divided aria-label="Payment">
							<FactItem term="From">Operating account</FactItem>
							<FactItem term="To">Halden Print Works</FactItem>
							<FactItem term="Arrives">Tomorrow by 5 pm</FactItem>
							<FactItem term="Fee">
								<span className="text-num-sm">$0.00</span>
							</FactItem>
							<FactItem term="Amount">
								<span className="text-num-sm">$4,218.50</span>
							</FactItem>
						</FactList>
					</div>
				</Example>
			</Section>

			<Section
				title="Stacked"
				description="The term above its value, for long text or a narrow column. A long identifier can shorten in the middle, and a link names the text to copy."
			>
				<Example code={STACKED}>
					<div className="w-full max-w-72">
						<FactList orientation="vertical" aria-label="Company">
							<FactItem term="Website" copyable="https://halden.example">
								<a href="#website" className="underline underline-offset-2">
									halden.example
								</a>
							</FactItem>
							<FactItem term="Billing address">Halden Print Works, 14 Tannery Lane, Unit 6, Leith EH6 5NA</FactItem>
							<FactItem term="Image digest" mono copyable truncate="middle">
								sha256:9f2c4e7a1b3d5f60c8e2a4b6d8f0e1c3a5b7d9f2
							</FactItem>
							<FactItem term="Owner">
								<Button size="sm" variant="secondary">
									Set owner
								</Button>
							</FactItem>
						</FactList>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={factListMeta} />
		</>
	)
}
