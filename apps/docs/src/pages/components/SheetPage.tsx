import { useState } from "react"
import {
	Button,
	Entity,
	Field,
	Input,
	SearchInput,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetList,
	sheetMeta,
	type SheetSnapPoint,
	SheetTitle,
	SheetTrigger,
	SideNav,
	SideNavItem,
	Switch,
} from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

/** Sample content (invented): enough rows that the full stop has to scroll. */
const PLACES = [
	["Juniper Coffee", "120 m"],
	["Northside Books", "240 m"],
	["Harbor Market", "350 m"],
	["Lantern Noodle Bar", "410 m"],
	["Cedar Park", "520 m"],
	["The Print Room", "600 m"],
	["Fig & Olive Deli", "680 m"],
	["Riverside Climbing", "750 m"],
	["Atlas Records", "820 m"],
	["Moss Plant Studio", "900 m"],
	["Second Spin Cycles", "1.1 km"],
	["Quarry Swim Club", "1.3 km"],
].map(([name, distance]) => ({ name, distance }))

function SnapPointsDemo() {
	const [stop, setStop] = useState<SheetSnapPoint | null>(0.4)
	return (
		<Sheet snapPoints={[0.4, 1]} snapPoint={stop} onSnapPointChange={setStop} onOpenChange={(open) => open && setStop(0.4)}>
			<SheetTrigger render={<Button variant="secondary">Nearby</Button>} />
			<SheetContent side="bottom">
				<SheetHeader>
					<SheetTitle>12 places nearby</SheetTitle>
					<SheetDescription>Drag up for the full list.</SheetDescription>
				</SheetHeader>
				<SearchInput aria-label="Filter places" placeholder="Filter places" />
				<SheetList>
					{PLACES.map((place) => (
						<Entity key={place.name} title={place.name} subtitle={place.distance} />
					))}
				</SheetList>
				{stop !== 1 ? (
					<Button variant="secondary" onClick={() => setStop(1)}>
						Show all 12
					</Button>
				) : null}
			</SheetContent>
		</Sheet>
	)
}

/**
 * Opened from a plain Button through controlled `open`, no SheetTrigger: the
 * search field autofocuses, and closing still returns focus to the button.
 */
function OwnButtonDemo() {
	const [open, setOpen] = useState(false)
	return (
		<>
			<Button variant="secondary" onClick={() => setOpen(true)}>
				Find a place
			</Button>
			<Sheet open={open} onOpenChange={setOpen}>
				<SheetContent side="right">
					<SheetHeader>
						<SheetTitle>Find a place</SheetTitle>
					</SheetHeader>
					{/* biome-ignore lint/a11y/noAutofocus: the demo shows focus return past an autofocused field */}
					<SearchInput autoFocus placeholder="Search nearby" aria-label="Search nearby" />
				</SheetContent>
			</Sheet>
		</>
	)
}

export function SheetPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Sheet" lede={ledeFor(sheetMeta)} />

			<ComponentPlayground meta={sheetMeta} />

			<Section
				title="Basic"
				description="Slides in from the edge and keeps the page behind it in view."
			>
				<Example>
					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Plan details</Button>} />
						<SheetContent>
							<SheetHeader>
								<SheetTitle>Plan details</SheetTitle>
								<SheetDescription>
									Up to 10 seats, billed monthly per seat.
								</SheetDescription>
							</SheetHeader>
							<p className="text-body-md text-muted-foreground">
								Upgrading starts a new billing period today.
							</p>
							<SheetFooter>
								<SheetClose render={<Button variant="secondary">Cancel</Button>} />
								<SheetClose render={<Button>Upgrade</Button>} />
							</SheetFooter>
						</SheetContent>
					</Sheet>
				</Example>
			</Section>

			<Section
				title="Sides"
				description="Left and right sheets carry a close button. Top and bottom sheets end in their actions. Each swipes closed toward its own edge."
			>
				<Example
					code={`<Sheet>
  <SheetTrigger render={<Button variant="secondary">Right</Button>} />
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Order 1042</SheetTitle>
      <SheetDescription>Shipped Oct 9, arriving today by 6 PM.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>
// side="left" is built the same way; side="top" and side="bottom"
// show no close button, so end them in a SheetFooter with a SheetClose`}
				>
					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Right</Button>} />
						<SheetContent side="right">
							<SheetHeader>
								<SheetTitle>Order 1042</SheetTitle>
								<SheetDescription>Shipped Oct 9, arriving today by 6 PM.</SheetDescription>
							</SheetHeader>
						</SheetContent>
					</Sheet>

					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Left</Button>} />
						<SheetContent side="left">
							<SheetHeader>
								<SheetTitle>Projects</SheetTitle>
							</SheetHeader>
							<SideNav aria-label="Projects">
								<SideNavItem label="Brand refresh" active />
								<SideNavItem label="Launch plan" />
								<SideNavItem label="Q3 planning" />
							</SideNav>
						</SheetContent>
					</Sheet>

					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Top</Button>} />
						<SheetContent side="top">
							<SheetHeader>
								<SheetTitle>What's new</SheetTitle>
								<SheetDescription>Search is faster, and exports include every column you can see.</SheetDescription>
							</SheetHeader>
							<SheetFooter>
								<SheetClose render={<Button variant="secondary">Close</Button>} />
							</SheetFooter>
						</SheetContent>
					</Sheet>

					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Bottom</Button>} />
						<SheetContent side="bottom">
							<SheetHeader>
								<SheetTitle>Link sharing is on</SheetTitle>
								<SheetDescription>Anyone with the link can view this page.</SheetDescription>
							</SheetHeader>
							<SheetFooter>
								<SheetClose render={<Button variant="secondary">Close</Button>} />
							</SheetFooter>
						</SheetContent>
					</Sheet>
				</Example>
			</Section>

			<Section title="With a form" description="Actions sit in a footer at the bottom of the panel.">
				<Example>
					<Sheet>
						<SheetTrigger render={<Button variant="secondary">Filters</Button>} />
						<SheetContent side="right">
							<SheetHeader>
								<SheetTitle>Filter feed</SheetTitle>
								<SheetDescription>
									Show only the posts you want to read.
								</SheetDescription>
							</SheetHeader>
							<div className="flex flex-col gap-4">
								<Field label="Author">
									<Input placeholder="Any author" />
								</Field>
								<Field label="Post type">
									<Select defaultValue="all">
										<SelectTrigger />
										<SelectContent>
											<SelectItem value="all">All posts</SelectItem>
											<SelectItem value="reports">Reports</SelectItem>
											<SelectItem value="events">Events</SelectItem>
										</SelectContent>
									</Select>
								</Field>
								<Field label="Unread only" orientation="horizontal">
									<Switch />
								</Field>
							</div>
							<SheetFooter>
								<SheetClose render={<Button variant="secondary">Reset</Button>} />
								<SheetClose render={<Button>Apply filters</Button>} />
							</SheetFooter>
						</SheetContent>
					</Sheet>
				</Example>
			</Section>

			<Section
				title="Snap points"
				description="A bottom sheet with stops. It opens at the first, and a swipe or the button moves to the next."
			>
				<Example
					code={`const [stop, setStop] = useState<SheetSnapPoint | null>(0.4)

<Sheet snapPoints={[0.4, 1]} snapPoint={stop} onSnapPointChange={setStop}>
  <SheetTrigger render={<Button variant="secondary">Nearby</Button>} />
  <SheetContent side="bottom">
    <SheetHeader>
      <SheetTitle>12 places nearby</SheetTitle>
      <SheetDescription>Drag up for the full list.</SheetDescription>
    </SheetHeader>
    <SearchInput aria-label="Filter places" placeholder="Filter places" />
    <SheetList>
      {places.map((place) => (
        <Entity key={place.id} title={place.name} subtitle={place.distance} />
      ))}
    </SheetList>
    {/* The drag is never the only way: a button reaches the full stop too. */}
    {stop !== 1 ? <Button variant="secondary" onClick={() => setStop(1)}>Show all 12</Button> : null}
  </SheetContent>
</Sheet>`}
				>
					<SnapPointsDemo />
				</Example>
			</Section>

			<Section
				title="Opened from your own button"
				description="Drive open from your own state. On close, focus returns to the button."
			>
				<Example
					code={`const [open, setOpen] = useState(false)

<Button variant="secondary" onClick={() => setOpen(true)}>Find a place</Button>
<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Find a place</SheetTitle>
    </SheetHeader>
    <SearchInput autoFocus placeholder="Search nearby" aria-label="Search nearby" />
  </SheetContent>
</Sheet>`}
				>
					<OwnButtonDemo />
				</Example>
			</Section>

			<MetaFooter meta={sheetMeta} />
		</>
	)
}
