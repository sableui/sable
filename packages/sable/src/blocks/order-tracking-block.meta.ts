import type { BlockMeta } from "../lib/meta"

export const orderTrackingBlockMeta: BlockMeta = {
	name: "OrderTrackingBlock",
	family: "Commerce",
	kind: "card",
	width: { min: "18rem", max: "20rem" },
	summary: "An order status card: order number and item in the header over a vertical dot Stepper of delivery milestones.",
	intent:
		"Reach for this for anything that moves through known stages — a delivery, an application, a review, a deployment. For an open-ended activity log, use a list of Entity rows with timestamps instead.",
	notes: [
		"The Stepper's `current` is the step under way; finished steps show their timestamp and future steps show none.",
		"The Stepper is the one place the status is said. Add a Badge to the header only for an exception, such as a delayed or failed delivery.",
	],
	a11y: [
		"The Stepper is labeled \"Delivery status\" and marks the current step for assistive tech.",
		"Each step's state is in its text and its mark, never in color alone.",
	],
}
