import {
	Avatar,
	Badge,
	Button,
	Card,
	CardAction,
	CardContent,
	cardMeta,
	CardDescription,
	CardFooter,
	CardHeader,
	CardList,
	CardTitle,
	Entity,
	Icon,
	MenuItem,
	OverflowMenu,
	Toggle,
	ToggleGroup,
} from "@sableui/react"

import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const MEMBERS = [
	{ id: "m1", name: "Ana Chen", initials: "AC", role: "Owner" },
	{ id: "m2", name: "Mo Ortiz", initials: "MO", role: "Editor" },
	{ id: "m3", name: "Sam Reyes", initials: "SR", role: "Viewer" },
]

export function CardPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Card" lede={ledeFor(cardMeta)} />

			<ComponentPlayground meta={cardMeta} />

			<Section title="Anatomy">
				<Example>
					<Card className="w-full max-w-sm">
						<CardHeader>
							<Badge tone="1">New</Badge>
							<CardTitle>Linen throw blanket</CardTitle>
							<CardDescription>
								Washed linen, in four colors. Ships in two days.
							</CardDescription>
						</CardHeader>
						<CardContent className="text-num-md">$64.00</CardContent>
						<CardFooter>
							<Button size="sm">Add to cart</Button>
							<Button size="sm" variant="ghost">
								Details
							</Button>
						</CardFooter>
					</Card>
				</Example>
			</Section>

			<Section
				title="Variants"
				description="Raised with a border and soft shadow, or flat with no surface."
			>
				<Example>
					<Card className="w-40">
						<CardContent>
							<CardTitle className="text-center">Default</CardTitle>
						</CardContent>
					</Card>
					<Card variant="flat" className="w-40">
						<CardContent>
							<CardTitle className="text-center">Flat</CardTitle>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Density"
				description="Compact tightens the padding for denser panels."
			>
				<Example className="items-start">
					<Card className="w-56">
						<CardHeader>
							<CardTitle>Comfortable</CardTitle>
						</CardHeader>
						<CardContent className="text-body-sm text-muted-foreground">
							42 of 100 GB used
						</CardContent>
					</Card>
					<Card density="compact" className="w-56">
						<CardHeader>
							<CardTitle>Compact</CardTitle>
						</CardHeader>
						<CardContent className="text-body-sm text-muted-foreground">
							42 of 100 GB used
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="Header action"
				description="CardAction centers on the title without making the header taller. When the card is narrow, a segmented control moves under the text."
			>
				<Example className="!block">
					<div className="grid gap-4 md:grid-cols-[1fr_18rem]">
						<Card>
							<CardHeader>
								<CardTitle>Spending</CardTitle>
								<CardDescription>All accounts</CardDescription>
								<CardAction>
									<ToggleGroup appearance="segmented" defaultValue={["month"]} aria-label="Spending range">
										<Toggle value="week">Week</Toggle>
										<Toggle value="month">Month</Toggle>
										<Toggle value="year">Year</Toggle>
									</ToggleGroup>
								</CardAction>
							</CardHeader>
							<CardContent className="text-num-xl">$4,280</CardContent>
						</Card>
						<Card>
							<CardHeader>
								<CardTitle>Seats</CardTitle>
								<CardDescription>100 on your plan</CardDescription>
								<CardAction>
									<OverflowMenu label="Seat actions">
										<MenuItem>Invite people</MenuItem>
										<MenuItem>Change plan</MenuItem>
									</OverflowMenu>
								</CardAction>
							</CardHeader>
							<CardContent className="text-num-xl">24 in use</CardContent>
						</Card>
					</div>
				</Example>
			</Section>

			<Section
				title="As a link"
				description="When the whole card goes one place, make the card the link. If anything inside it is clickable, keep the card plain and link the title."
			>
				<Example
										code={`<Card render={<a href="/button" />} className="max-w-sm">
  <CardContent className="flex items-center justify-between gap-4">
    <div className="min-w-0">
      <CardTitle>Button</CardTitle>
      <CardDescription>The primary action, in every size and state.</CardDescription>
    </div>
    <Icon
      name="chevron-right"
      className="text-sm text-muted-foreground motion-interactive group-hover/card:translate-x-0.5 group-hover/card:text-foreground"
    />
  </CardContent>
</Card>`}
				>
					<Card render={<a href="/button" />} className="w-full max-w-sm">
						<CardContent className="flex items-center justify-between gap-4">
							<div className="min-w-0">
								<CardTitle>Button</CardTitle>
								<CardDescription>The primary action, in every size and state.</CardDescription>
							</div>
							<Icon
								name="chevron-right"
								className="text-sm text-muted-foreground motion-interactive group-hover/card:translate-x-0.5 group-hover/card:text-foreground"
							/>
						</CardContent>
					</Card>
				</Example>
			</Section>

			<Section
				title="List card"
				description="Rows run edge to edge, with their dividers and text on the header's edges."
			>
				<Example
										code={`<Card className="max-w-sm">
  <CardHeader>
    <CardTitle>Members</CardTitle>
    <CardDescription>3 people can edit this space.</CardDescription>
  </CardHeader>
  <CardList>
    {members.map((m) => (
      <Entity
        key={m.id}
        interactive
        onSelect={() => open(m)}
        leading={<Avatar size="sm" fallback={m.initials} alt={m.name} />}
        title={m.name}
        subtitle={m.role}
      />
    ))}
  </CardList>
</Card>`}
				>
					<Card className="w-full max-w-sm">
						<CardHeader>
							<CardTitle>Members</CardTitle>
							<CardDescription>3 people can edit this space.</CardDescription>
						</CardHeader>
						<CardList>
							{MEMBERS.map((m) => (
								<Entity
									key={m.id}
									interactive
									onSelect={() => undefined}
									leading={<Avatar size="sm" fallback={m.initials} alt={m.name} />}
									title={m.name}
									subtitle={m.role}
								/>
							))}
						</CardList>
					</Card>
				</Example>
			</Section>

			<MetaFooter meta={cardMeta} />
		</>
	)
}
