import { Button, Stepper, StepperItem, stepperMeta } from "@sableui/react"
import { useState } from "react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const STEPS = ["Cart", "Shipping", "Payment", "Review"]

/** The stepper reports; the flow's own buttons move it. */
function FlowDemo() {
	const [current, setCurrent] = useState(1)
	return (
		<div className="flex w-full max-w-2xl flex-col gap-6">
			<Stepper current={current} aria-label="Checkout progress">
				{STEPS.map((title, i) => (
					<StepperItem
						key={title}
						title={title}
						onSelect={i < current ? () => setCurrent(i) : undefined}
					/>
				))}
			</Stepper>
			<div className="flex gap-2">
				<Button
					variant="outline"
					disabled={current === 0}
					onClick={() => setCurrent((c) => c - 1)}
				>
					Back
				</Button>
				<Button
					disabled={current === STEPS.length}
					onClick={() => setCurrent((c) => c + 1)}
				>
					{current >= STEPS.length - 1 ? "Place order" : "Continue"}
				</Button>
			</div>
		</div>
	)
}

export function StepperPage() {
	return (
		<>
			<PageHeader
				title="Stepper"
				lede={ledeFor(stepperMeta)}
			/>

			<ComponentPlayground meta={stepperMeta} />

			<Section title="Basic" description="Earlier steps show as done. Click one to go back to it.">
				<Example>
					<FlowDemo />
				</Example>
			</Section>

			<Section
				title="Vertical"
				description="For longer flows and narrow columns, with room for a second line."
			>
				<Example
					code={`<Stepper orientation="vertical" current={2} aria-label="Workspace setup">
	<StepperItem title="Create account" description="Email verified" />
	<StepperItem title="Invite team" description="3 people invited" />
	<StepperItem title="Connect data" description="Choose a source to import from" />
	<StepperItem title="Launch" />
</Stepper>`}
				>
					<div className="w-full max-w-sm">
						<Stepper orientation="vertical" current={2} aria-label="Workspace setup">
							<StepperItem title="Create account" description="Email verified" />
							<StepperItem title="Invite team" description="3 people invited" />
							<StepperItem
								title="Connect data"
								description="Choose a source to import from"
							/>
							<StepperItem title="Launch" />
						</Stepper>
					</div>
				</Example>
			</Section>

			<Section title="With dots" description="For a sequence of events, such as a delivery.">
				<Example
					code={`<Stepper orientation="vertical" indicator="dot" current={2} aria-label="Delivery status">
	<StepperItem title="Order placed" description="Oct 9, 10:14 AM" />
	<StepperItem title="Printed and packed" description="Oct 10, 4:02 PM" />
	<StepperItem title="Out for delivery" description="Arriving today by 6 PM" />
	<StepperItem title="Delivered" />
</Stepper>`}
				>
					<div className="w-full max-w-sm">
						<Stepper
							orientation="vertical"
							indicator="dot"
							current={2}
							aria-label="Delivery status"
						>
							<StepperItem title="Order placed" description="Oct 9, 10:14 AM" />
							<StepperItem title="Printed and packed" description="Oct 10, 4:02 PM" />
							<StepperItem title="Out for delivery" description="Arriving today by 6 PM" />
							<StepperItem title="Delivered" />
						</Stepper>
					</div>
				</Example>
			</Section>

			<Section
				title="In a narrow column"
				description="It compacts on its own width: titles move under their steps, then only the current step keeps its title."
			>
				<Example>
					<div className="flex max-w-full flex-col gap-10">
						<div className="w-88 max-w-full">
							<Stepper current={1} aria-label="Checkout progress">
								<StepperItem title="Shipping details" />
								<StepperItem title="Delivery method" />
								<StepperItem title="Review order" />
							</Stepper>
						</div>
						<div className="w-60 max-w-full">
							<Stepper current={1} aria-label="Checkout progress, narrower">
								<StepperItem title="Shipping details" />
								<StepperItem title="Delivery method" />
								<StepperItem title="Review order" />
							</Stepper>
						</div>
					</div>
				</Example>
			</Section>

			<Section
				title="Error"
				description="A finished step that now needs fixing."
			>
				<Example>
					<div className="w-full max-w-2xl">
						<Stepper current={2} aria-label="Checkout progress">
							<StepperItem title="Cart" />
							<StepperItem
								title="Shipping"
								status="error"
								description="Add a ZIP code"
							/>
							<StepperItem title="Payment" />
							<StepperItem title="Review" />
						</Stepper>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={stepperMeta} />
		</>
	)
}
