import { Avatar, Button, Card, CardDescription, CardFooter, CardHeader, CardTitle, Grid, Icon } from "@sableui/react"
import { GradientArt, gradientArtMeta } from "@sableui/react"
import { ComponentPlayground, Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"
import { useTheme } from "../../theme"

const PEOPLE = [
	{ name: "Mara Okafor", initials: "MO" },
	{ name: "Sam Rivera", initials: "SR" },
	{ name: "Juno Avery", initials: "JA" },
	{ name: "Lee Park", initials: "LP" },
	{ name: "Ada Brooks", initials: "AB" },
	{ name: "Kit Moreau", initials: "KM" },
]

const COVERS = ["Low tide, high noon", "Untitled (gold rush)", "Dusk, no. 4", "Field recordings"]

const PROMPTS = ["Summarize this thread", "Draft a reply", "Find the action items"]
const LABEL = { mesh: "Mesh", grain: "Grain", linear: "Linear", vivid: "Vivid", soft: "Soft" } as const
const TOOLS = ["mail", "calendar", "chart"]

export function GradientArtPage() {
	const { themes, mode } = useTheme()
	return (
		<>
			<PageHeader eyebrow="Components" title="Gradient Art" lede={ledeFor(gradientArtMeta)} />

			<ComponentPlayground meta={gradientArtMeta} />

			<Section
				title="Variants"
				description="The same seed in each variant. Mesh is the default, grain adds a printed texture, and linear is two colors for avatar and icon sizes."
			>
				<Example>
					<Grid cols={3} gap={2} className="w-full max-w-2xl">
						{(["mesh", "grain", "linear"] as const).map((variant) => (
							<figure key={variant} className="grid gap-2">
								<GradientArt variant={variant} seed="Untitled (gold rush)" className="aspect-[4/3] rounded-lg" />
								<figcaption className="text-caption text-muted-foreground">{LABEL[variant]}</figcaption>
							</figure>
						))}
					</Grid>
				</Example>
			</Section>

			<Section
				title="Soft"
				description='Set intensity="soft" to wash the art to a pastel. Use it behind a card header, chips or logo tiles, never directly behind text. It stays light in dark mode.'
			>
				<Example>
					<div className="grid w-full max-w-2xl gap-6">
						<Grid cols={2} gap={2}>
							{(["vivid", "soft"] as const).map((intensity) => (
								<figure key={intensity} className="grid gap-2">
									<GradientArt intensity={intensity} seed="Untitled (gold rush)" className="aspect-[4/3] rounded-lg" />
									<figcaption className="text-caption text-muted-foreground">{LABEL[intensity]}</figcaption>
								</figure>
							))}
						</Grid>
						<Grid cols={{ base: 1, sm: 2 }} gap={3}>
							<Card>
								<GradientArt intensity="soft" seed="Integrations" className="flex h-32 items-center justify-center gap-3 rounded-t-lg">
									{TOOLS.map((name) => (
										<span key={name} className="grid size-12 place-items-center rounded-lg border border-border-floating bg-popover text-popover-foreground shadow-md">
											<Icon name={name} className="text-xl" />
										</span>
									))}
								</GradientArt>
								<CardHeader>
									<CardTitle>Connect your tools</CardTitle>
									<CardDescription>Bring mail, calendar and analytics into one place.</CardDescription>
								</CardHeader>
								<CardFooter>
									<Button>Connect</Button>
								</CardFooter>
							</Card>
							<GradientArt intensity="soft" seed="Ask anything" className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-lg p-6">
								{PROMPTS.map((prompt) => (
									<Button key={prompt} variant="floating" size="sm">
										{prompt}
									</Button>
								))}
							</GradientArt>
						</Grid>
					</div>
				</Example>
			</Section>

			<Section
				title="Per preset"
				description="Each preset sets its own art direction through the --art-* tokens. Here is one seed in all of them."
			>
				<Example>
					<Grid cols={{ base: 2, sm: 3 }} gap={2} className="w-full max-w-2xl">
						{themes.map((theme) => (
							<figure key={theme.id} className="grid gap-2">
								{/* Scoped to the preset as shipped, like the Presets page: the art reads that preset's tokens. */}
								<div data-sable-theme={theme.id} data-preset-preview="" className={mode === "dark" ? "dark" : undefined}>
									<GradientArt seed="Untitled (gold rush)" className="aspect-[4/3] rounded-lg" />
								</div>
								<figcaption className="text-caption text-muted-foreground">{theme.label}</figcaption>
							</figure>
						))}
					</Grid>
				</Example>
			</Section>

			<Section
				title="Seeds"
				description="A seed fixes the composition, so each cover stays recognizable in every theme."
			>
				<Example>
					<Grid cols={4} gap={1.5} className="w-full max-w-lg">
						{COVERS.map((title) => (
							<GradientArt key={title} seed={title} className="aspect-square rounded-md" />
						))}
					</Grid>
				</Example>
			</Section>

			<Section
				title="Avatar fallback"
				description='Avatar ships this as variant="art": everyone without a photo gets their own, stable color.'
			>
				<Example>
					<div className="flex flex-wrap gap-3">
						{PEOPLE.map((person) => (
							<Avatar key={person.name} variant="art" fallback={person.initials} alt={person.name} />
						))}
					</div>
				</Example>
			</Section>

			<MetaFooter meta={gradientArtMeta} />
		</>
	)
}
