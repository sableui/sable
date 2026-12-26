import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Tilt, tiltMeta } from "@sableui/react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"

function Membership({ maxAngle, motion }: { maxAngle?: number; motion?: "off" }) {
	return (
		<Tilt maxAngle={maxAngle} motion={motion} className="w-full max-w-xs">
			<Card>
				<CardHeader>
					<CardTitle>Studio membership</CardTitle>
					<CardDescription>A desk, the print room and the library, five days a week.</CardDescription>
				</CardHeader>
				<CardContent>
					<p className="flex items-baseline gap-1.5">
						<span className="text-num-xl text-foreground">$180</span>
						<span className="text-body-sm text-muted-foreground">per month</span>
					</p>
				</CardContent>
				<CardFooter>
					<Button className="w-full">Join the studio</Button>
				</CardFooter>
			</Card>
		</Tilt>
	)
}

export function TiltPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Tilt" lede={ledeFor(tiltMeta)} />

			<Section
				title="Basic"
				description="The card leans toward the mouse, up to 6° on each axis, and settles flat when it leaves."
			>
				<Example code={tiltMeta.examples[0].code}>
					<Membership />
				</Example>
			</Section>

			<Section title="Gentler" description="Lower maxAngle for a card in a stack or a grid.">
				<Example code="<Tilt maxAngle={3}>…</Tilt>">
					<Membership maxAngle={3} />
				</Example>
			</Section>

			<Section
				title="Without animation"
				description="With motion off the surface stays flat. Subtle and reduced motion do the same."
			>
				<Example code={'<Tilt motion="off">…</Tilt>'}>
					<Membership motion="off" />
				</Example>
			</Section>

			<MetaFooter meta={tiltMeta} />
		</>
	)
}
