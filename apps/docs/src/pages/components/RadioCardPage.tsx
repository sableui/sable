import { RadioCard, RadioGroup, radioCardMeta, Icon } from "@sableui/react"
import { useState } from "react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function RadioCardPage() {
	const [plan, setPlan] = useState("pro")
	const [postType, setPostType] = useState("post")

	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Radio Card"
				lede={ledeFor(radioCardMeta)}
			/>

			<ComponentPlayground meta={radioCardMeta} />

			<Section title="Basic" description="The whole card is clickable.">
				<Example
					code={`const [plan, setPlan] = useState("pro")\n<RadioGroup value={plan} onValueChange={setPlan} className="w-full max-w-md">\n  <RadioCard value="free" title="Free" description="For trying things out. Up to 3 projects." />\n  <RadioCard value="pro" title="Pro" description="For growing teams. Unlimited projects and analytics." />\n  <RadioCard value="enterprise" title="Enterprise" description="Custom limits, SSO, and priority support." />\n</RadioGroup>`}
				>
					<RadioGroup
						value={plan}
						onValueChange={(value) => setPlan(value as string)}
						className="w-full max-w-md"
					>
						<RadioCard
							value="free"
							title="Free"
							description="For trying things out. Up to 3 projects."
						/>
						<RadioCard
							value="pro"
							title="Pro"
							description="For growing teams. Unlimited projects and analytics."
						/>
						<RadioCard
							value="enterprise"
							title="Enterprise"
							description="Custom limits, SSO, and priority support."
						/>
					</RadioGroup>
				</Example>
			</Section>

			<Section title="Side by side">
				<Example>
					<RadioGroup
						defaultValue="card"
						className="grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2"
					>
						<RadioCard
							value="card"
							title="Card"
							description="Pay with a credit or debit card."
						/>
						<RadioCard
							value="invoice"
							title="Invoice"
							description="Send an invoice to the billing contact."
						/>
					</RadioGroup>
				</Example>
			</Section>

			<Section
				title="With icons and tones"
				description="An icon makes the card richer. A tone colors its selected state."
			>
				<Example
					code={`const [postType, setPostType] = useState("post")\n<RadioGroup value={postType} onValueChange={setPostType} className="grid w-full max-w-3xl sm:grid-cols-3">\n  <RadioCard value="post" tone="3" icon={<Icon name="file" />}\n    title="Standard" description="Publish to the main feed" />\n  <RadioCard value="featured" tone="2" icon={<Icon name="star" />}\n    title="Featured" description="Pin for the campaign" />\n  <RadioCard value="collection" tone="1" icon={<Icon name="image-stack" />}\n    title="Collection" description="Group with related work" />\n</RadioGroup>`}
				>
					<RadioGroup
						value={postType}
						onValueChange={(value) => setPostType(value as string)}
						className="grid w-full max-w-3xl sm:grid-cols-3"
					>
						<RadioCard
							value="post"
							tone="3"
							icon={<Icon name="file" />}
							title="Standard"
							description="Publish to the main feed"
						/>
						<RadioCard
							value="featured"
							tone="2"
							icon={<Icon name="star" />}
							title="Featured"
							description="Pin for the campaign"
						/>
						<RadioCard
							value="collection"
							tone="1"
							icon={<Icon name="image-stack" />}
							title="Collection"
							description="Group with related work"
						/>
					</RadioGroup>
				</Example>
			</Section>

			<Section title="A trailing value" description="For a price, a delivery date or a count.">
				<Example>
					<RadioGroup defaultValue="standard" className="flex w-full max-w-md flex-col gap-2">
						<RadioCard value="standard" title="Standard" description="3–5 working days" trailing="Free" />
						<RadioCard value="express" title="Express" description="Next working day" trailing="$12.00" />
						<RadioCard value="pickup" title="Pick up in store" description="Ready in 2 hours" trailing="Free" />
					</RadioGroup>
				</Example>
			</Section>

			<Section title="Disabled option" description="Unavailable options stay visible, dimmed.">
				<Example>
					<RadioGroup
						defaultValue="free"
						className="w-full max-w-md"
					>
						<RadioCard
							value="free"
							title="Free"
							description="For trying things out."
						/>
						<RadioCard
							value="enterprise"
							title="Enterprise"
							description="Contact sales to enable this plan."
							disabled
						/>
					</RadioGroup>
				</Example>
			</Section>

			<MetaFooter meta={radioCardMeta} />
		</>
	)
}
