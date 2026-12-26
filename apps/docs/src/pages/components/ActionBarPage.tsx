import {
	ActionBar,
	actionBarMeta,
	Avatar,
	Button,
	FactItem,
	FactList,
	Field,
	Icon,
	Input,
	Phone,
	Stack,
} from "@sableui/react"
import type { ReactNode } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

const columns = [
	["Account", "Company name"],
	["URL", "Website"],
	["Rep", "Owner"],
	["Town", "City"],
	["Phone", "Phone"],
	["Sector", "Industry"],
	["Created", "First contact"],
	["Legacy ID", "Do not import"],
] as const

const details = [
	["From", "Operating ··4417"],
	["To", "Harbor Community CU ··9031"],
	["Leaves", "Mon, Dec 28"],
	["Arrives", "Wed, Dec 30"],
	["Method", "ACH, no fee"],
	["Memo", "Mount housings, second batch"],
	["Low point", "$600,955 on Jan 5"],
	["Asked by", "Hannah Oduya"],
	["Asked on", "Tue, Dec 22"],
	["Reference", "P-2291"],
] as const

/** A page that scrolls inside the example, so the bar has something to stick to. */
function Scrolls({ children, label }: { children: ReactNode; label: string }) {
	return (
		// biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll region has to be reachable to be scrolled from the keyboard.
		<div role="region" aria-label={label} tabIndex={0} className="h-80 w-full overflow-y-auto overscroll-contain scrollbar-quiet motion-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
			{children}
		</div>
	)
}

function Facts({ label, rows }: { label: string; rows: readonly (readonly [string, string])[] }) {
	return (
		<FactList align="end" divided aria-label={label}>
			{rows.map(([term, value]) => (
				<FactItem key={term} term={term}>
					{value}
				</FactItem>
			))}
		</FactList>
	)
}

export function ActionBarPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Action Bar" lede={ledeFor(actionBarMeta)} />

			<Section
				title="A step in a flow"
				description="Scroll to the end. The bar has a top edge only while content passes beneath it."
			>
				<Example
					flush
					code={`<main className="flex min-h-dvh flex-col">
	<Region max="content" className="flex-1 py-10">…</Region>
	<ActionBar
		max="content"
		start={<Button variant="ghost" onClick={back}>Back</Button>}
		note="Nothing is imported until the last step."
		actions={<Button onClick={next}>Continue</Button>}
	/>
</main>`}
				>
					<Scrolls label="Import companies">
						<div className="flex flex-col gap-2 p-(--page-inset)">
							<h3 className="text-heading-4">Match your columns</h3>
							<Facts label="Columns" rows={columns} />
						</div>
						<ActionBar
							max="full"
							label="Import"
							start={<Button variant="ghost">Back</Button>}
							note="Nothing is imported until the last step."
							actions={<Button>Continue</Button>}
						/>
					</Scrolls>
				</Example>
			</Section>

			<Section
				title="A decision on a phone"
				description="The facts are taller than the screen, so the decision is pinned under them. Set stretch to let the two buttons share the width."
			>
				<Example
										code={`<Page>
	<PaymentDetails />
	<ActionBar
		bleed
		stretch
		staticFrom="lg"
		label="Decide on this payment"
		actions={
			<>
				<Button variant="secondary" onClick={decline}>Decline</Button>
				<Button onClick={approve}>Approve</Button>
			</>
		}
	/>
</Page>`}
				>
					<Phone>
						<div className="px-(--page-inset) pt-6">
							<p className="text-body-sm text-muted-foreground">Bramblewick Fabrication</p>
							<p className="mb-2 text-num-xl">$22,480.00</p>
							<Facts label="Payment" rows={details} />
							<ActionBar
								bleed
								stretch
								// The mockup reports no safe area, so its home indicator needs room here.
								className="pb-6"
								label="Decide on this payment"
								note="Priya can still cancel until Dec 28."
								actions={
									<>
										<Button variant="secondary">Decline</Button>
										<Button>Approve</Button>
									</>
								}
							/>
						</div>
					</Phone>
				</Example>
			</Section>

			<Section
				title="The same decision on a desktop"
				description="With staticFrom, the bar is pinned on a phone and sits beside the evidence from that width up. Narrow the window to see it pin."
			>
				<Example
					className="!block"
					code={`<div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
	<PaymentDetails />
	<ActionBar
		stretch
		staticFrom="lg"
		className="lg:col-start-2 lg:row-start-1"
		note="Bank details changed on Dec 19."
		actions={…}
	/>
</div>`}
				>
					<div className="flex w-full flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
						<Stack gap={2}>
							<div className="flex items-center gap-3">
								<Avatar size="sm" fallback="BF" alt="" />
								<p className="text-title-lg">Bramblewick Fabrication</p>
							</div>
							<Facts label="Payment" rows={details} />
						</Stack>
						<ActionBar
							stretch
							staticFrom="lg"
							className="lg:col-start-2 lg:row-start-1"
							label="Decide on this payment"
							note="Bank details changed on Dec 19."
							actions={
								<>
									<Button variant="secondary">Decline</Button>
									<Button>Approve</Button>
								</>
							}
						/>
					</div>
				</Example>
			</Section>

			<Section title="Unsaved changes" description="With no way back, the note starts the bar.">
				<Example
					flush
					code={`<Page>
	<CompanyFields />
	<ActionBar
		bleed
		label="Unsaved changes"
		note="3 changes not saved"
		actions={
			<>
				<Button variant="ghost" onClick={discard}>Discard</Button>
				<Button iconStart={<Icon name="check" />} onClick={save}>Save changes</Button>
			</>
		}
	/>
</Page>`}
				>
					<Scrolls label="Company details">
						<div className="px-(--page-inset) pt-6">
							<Stack gap={5} className="max-w-md pb-6">
								<Field label="Company name">
									<Input defaultValue="Bramblewick Fabrication" />
								</Field>
								<Field label="Website">
									<Input defaultValue="bramblewick.example" />
								</Field>
								<Field label="Billing email">
									<Input type="email" defaultValue="accounts@bramblewick.example" />
								</Field>
								<Field label="Phone">
									<Input type="tel" defaultValue="0117 496 0233" />
								</Field>
							</Stack>
							<ActionBar
								bleed
								label="Unsaved changes"
								note="3 changes not saved"
								actions={
									<>
										<Button variant="ghost">Discard</Button>
										<Button iconStart={<Icon name="check" />}>Save changes</Button>
									</>
								}
							/>
						</div>
					</Scrolls>
				</Example>
			</Section>

			<MetaFooter meta={actionBarMeta} />
		</>
	)
}
