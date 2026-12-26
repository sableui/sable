import {
	Avatar,
	Badge,
	Browser,
	browserMeta,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Entity,
	Icon,
	PageHeader as SablePageHeader,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function BrowserPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Browser"
				lede={ledeFor(browserMeta)}
			/>

			<Section title="Basic">
				<Example className="!block">
					<Browser url="studio.example/explore">
						<div className="space-y-6 p-8">
							<SablePageHeader
								titleAs="h2"
								title="New arrivals"
								description="Fresh from the makers you follow."
								actions={
									<Button size="sm" iconStart={<Icon name="plus" />}>
										Create
									</Button>
								}
							/>
							<div className="grid gap-4 sm:grid-cols-2">
								<Card>
									<CardHeader>
										<Badge tone="1">New</Badge>
										<CardTitle>Linen throw blanket</CardTitle>
										<CardDescription>Washed linen, four colors.</CardDescription>
									</CardHeader>
									<CardContent className="text-num-md">$64.00</CardContent>
								</Card>
								<Card>
									<CardHeader>
										<Badge tone="2">Bestseller</Badge>
										<CardTitle>Stoneware mug</CardTitle>
										<CardDescription>Glazed by hand.</CardDescription>
									</CardHeader>
									<CardContent className="text-num-md">$28.00</CardContent>
								</Card>
							</div>
						</div>
					</Browser>
				</Example>
			</Section>

			<Section
				title="Address pill"
				description="Show an address, or leave the field blank."
			>
				<Example className="!block">
					<div className="space-y-6">
						<Browser url="studio.example/u/sam">
							<div className="p-3">
								<Entity
									leading={<Avatar fallback="SR" alt="" />}
									title="Sam Reyes"
									subtitle="12k followers"
								/>
							</div>
						</Browser>
						<Browser>
							<div className="p-3">
								<Entity
									leading={<Icon name="file" className="text-2xl text-muted-foreground" />}
									title="Untitled page"
									subtitle="Not published yet"
								/>
							</div>
						</Browser>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={browserMeta} />
		</>
	)
}
