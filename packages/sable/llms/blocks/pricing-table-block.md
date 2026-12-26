# PricingTableBlock

A three-tier pricing section: heading, a Monthly/Yearly ToggleGroup, and three equal-height plan cards with the recommended one outlined in primary and badged "Most popular".

**Intent:** Reach for this on a pricing page or the pricing band of a landing page, to compare plans side by side. A single plan on offer (an upgrade prompt, a paywall) is PricingCardBlock.

**Block:** Commerce · section

## Notes

- One featured tier at most: it takes the primary button and a primary outline; the others take outline buttons so the recommendation is unmistakable.
- Cards stretch to the tallest one and push their buttons to the bottom, so the calls to action line up across the row.
- The yearly saving is stated in the toggle itself, where the choice is made. `onChoose` receives the tier id and the period showing.

## Accessibility

- Each plan is an <article> with an h3 under the section's h2, so the tiers are navigable by heading.
- The ToggleGroup is labeled "Billing period"; prices update in place and stay in the reading order of each card.

## Source

```tsx
"use client"

import { useState, useId } from "react"
import { Badge, Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, cn, Grid, Icon, Region, Stack, Toggle, ToggleGroup } from "@sableui/react"

const tiers = [
	{
		id: "starter",
		name: "Starter",
		blurb: "For one person getting a first project going.",
		monthly: 0,
		yearly: 0,
		cta: "Start for free",
		featured: false,
		features: ["3 active projects", "Shared docs", "Community support"],
	},
	{
		id: "studio",
		name: "Studio",
		blurb: "For small teams shipping on a steady schedule.",
		monthly: 20,
		yearly: 16,
		cta: "Start free trial",
		featured: true,
		features: ["Unlimited projects", "Scheduled reports", "Usage analytics", "Priority support"],
	},
	{
		id: "business",
		name: "Business",
		blurb: "For companies running several teams at once.",
		monthly: 48,
		yearly: 40,
		cta: "Talk to sales",
		featured: false,
		features: ["Everything in Studio", "Up to 10 seats", "SSO and audit log", "Roles and approvals"],
	},
]

// Whole prices stay whole ($16); a price with cents shows both digits.
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const money = (amount: number) => (Number.isInteger(amount) ? dollars : cents).format(amount)

type Period = "monthly" | "yearly"

export interface PricingTableBlockProps {
	className?: string
	/** Called with the chosen tier and the billing period showing. */
	onChoose?: (choice: { tier: string; period: Period }) => void
}

export function PricingTableBlock({ className, onChoose }: PricingTableBlockProps) {
	const [period, setPeriod] = useState<Period>("yearly")
	const titleId = useId()
	return (
		<Region as="section" aria-labelledby={titleId} max="wide" className={cn("w-full py-16", className)}>
			<Stack gap={10}>
				<Stack gap={4} align="center" className="text-center">
					<h2 id={titleId} className="text-balance text-heading-1">
						Plans and pricing
					</h2>
					<p className="max-w-(--measure-prose) text-body-lg text-muted-foreground">
						Every plan includes unlimited guests, and you can switch plans at any time.
					</p>
					<ToggleGroup value={[period]} onValueChange={(v: unknown[]) => v[0] && setPeriod(v[0] as Period)} aria-label="Billing period">
						<Toggle value="monthly">Monthly</Toggle>
						<Toggle value="yearly">
							<span>Yearly</span> <span className="text-muted-foreground">Save 20%</span>
						</Toggle>
					</ToggleGroup>
				</Stack>
				<Grid cols={{ base: 1, md: 3 }} gap={4} className="items-stretch">
					{tiers.map((tier) => (
						<Card key={tier.id} variant={tier.featured ? "featured" : "default"} render={<article />} className="flex flex-col">
							<CardHeader>
								<CardTitle render={<h3 />}>{tier.name}</CardTitle>
								<CardDescription>{tier.blurb}</CardDescription>
								{tier.featured ? (
									<CardAction>
										<Badge tone="1" size="sm">
											Most popular
										</Badge>
									</CardAction>
								) : null}
							</CardHeader>
							<CardContent className="flex flex-1 flex-col gap-5">
								<div className="flex flex-wrap items-baseline gap-x-1.5">
									<span className="text-num-xl">{money(tier[period])}</span>
									<span className="text-body-sm text-muted-foreground">per seat / month</span>
								</div>
								<ul className="flex flex-col gap-2 text-body-sm">
									{tier.features.map((feature) => (
										<li key={feature} className="flex items-center gap-2">
											<Icon name="check" className="shrink-0 text-success" />
											<span className="min-w-0 wrap-anywhere">{feature}</span>
										</li>
									))}
								</ul>
							</CardContent>
							<CardFooter>
								<Button className="w-full" variant={tier.featured ? "primary" : "outline"} onClick={() => onChoose?.({ tier: tier.id, period })}>
									{tier.cta}
								</Button>
							</CardFooter>
						</Card>
					))}
				</Grid>
			</Stack>
		</Region>
	)
}
```
