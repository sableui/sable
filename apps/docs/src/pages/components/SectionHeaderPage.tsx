import {
	Avatar,
	Button,
	Entity,
	Field,
	Grid,
	Icon,
	SectionHeader,
	Stack,
	Switch,
	sectionHeaderMeta,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const ARTISTS = [
	["LV", "Lena Vale"],
	["HL", "Harbor Lights"],
	["OM", "Okra Moon"],
	["JT", "June Tamsin"],
	["RS", "Rue Sorrel"],
] as const

export function SectionHeaderPage() {
	return (
		<>
			<PageHeader
				title="Section Header"
				lede={ledeFor(sectionHeaderMeta)}
			/>

			<Section
				title="Basic"
				description="A title, a short description and one quiet action that names where it goes."
			>
				<Example
					className="!block"
					code={`<section aria-labelledby="following" className="flex flex-col gap-4">
	<SectionHeader
		titleId="following"
		title="Artists you follow"
		description="New music from these five lands here first."
		actions={
			<Button variant="ghost" size="sm" render={<a href="/following" />} aria-label="View all artists you follow">
				View all
			</Button>
		}
	/>
	<Grid minItemWidth="7rem" gap={2}>
		{artists.map((artist) => (
			<div key={artist.name} className="flex flex-col items-center gap-2 text-center">
				<Avatar variant="art" size="xl" fallback={artist.initials} alt="" />
				<span className="text-label-md">{artist.name}</span>
			</div>
		))}
	</Grid>
</section>`}
				>
					<section aria-labelledby="docs-following" className="flex flex-col gap-4">
						<SectionHeader
							titleId="docs-following"
							titleAs="h3"
							title="Artists you follow"
							description="New music from these five lands here first."
							actions={
								<Button
									variant="ghost"
									size="sm"
									render={<a href="#docs-following" />}
									aria-label="View all artists you follow"
								>
									View all
								</Button>
							}
						/>
						<Grid minItemWidth="7rem" gap={2}>
							{ARTISTS.map(([initials, name]) => (
								<div key={name} className="flex flex-col items-center gap-2 text-center">
									<Avatar variant="art" size="xl" fallback={initials} alt="" />
									<span className="text-label-md">{name}</span>
								</div>
							))}
						</Grid>
					</section>
				</Example>
			</Section>

			<Section
				title="Two actions"
				description="Where the row is too narrow for the title and both actions, they move beneath it."
			>
				<Example
					className="!block"
					code={`<SectionHeader
	title="Your playlists"
	actions={
		<>
			<Button variant="ghost" size="sm" iconStart={<Icon name="filter" />}>Filter</Button>
			<Button size="sm" iconStart={<Icon name="plus" />}>New playlist</Button>
		</>
	}
/>`}
				>
					<Stack gap={4}>
						<section aria-labelledby="docs-playlists" className="flex flex-col gap-4">
							<SectionHeader
								titleId="docs-playlists"
								titleAs="h3"
								title="Your playlists"
								actions={
									<>
										<Button variant="ghost" size="sm" iconStart={<Icon name="filter" />}>
											Filter
										</Button>
										<Button size="sm" iconStart={<Icon name="plus" />}>
											New playlist
										</Button>
									</>
								}
							/>
							<Stack gap={0}>
								<Entity className="[--entity-px:0]" title="Late drives" subtitle="42 tracks" />
								<Entity className="[--entity-px:0]" title="Focus" subtitle="18 tracks" />
							</Stack>
						</section>
						<div className="max-w-72">
							<SectionHeader
								titleAs="h3"
								title="Your playlists"
								actions={
									<>
										<Button variant="ghost" size="sm" iconStart={<Icon name="filter" />}>
											Filter
										</Button>
										<Button size="sm" iconStart={<Icon name="plus" />}>
											New playlist
										</Button>
									</>
								}
							/>
						</div>
					</Stack>
				</Example>
			</Section>

			<Section
				title="A settings section"
				description="Size sets the look. The heading level still follows the page's outline."
			>
				<Example
					className="!block"
					code={`<section aria-labelledby="playback" className="flex flex-col gap-4">
	<SectionHeader
		titleId="playback"
		size="sm"
		title="Playback"
		description="How tracks start, end and blend into each other."
	/>
	<Field label="Crossfade" orientation="horizontal"><Switch defaultChecked /></Field>
	<Field label="Normalize volume" orientation="horizontal"><Switch /></Field>
</section>`}
				>
					<section aria-labelledby="docs-playback" className="mx-auto flex max-w-lg flex-col gap-4">
						<SectionHeader
							titleId="docs-playback"
							titleAs="h3"
							size="sm"
							title="Playback"
							description="How tracks start, end and blend into each other."
						/>
						<Field label="Crossfade" orientation="horizontal">
							<Switch defaultChecked />
						</Field>
						<Field label="Normalize volume" orientation="horizontal">
							<Switch />
						</Field>
					</section>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Large for an editorial page, medium for a page's sections, small for denser groups such as settings."
			>
				<Example
					className="!block"
					code={`<SectionHeader
	size="lg"
	title="Selected work"
	description="Five projects from the last two years."
	actions={<Button variant="ghost" size="sm">View all</Button>}
/>
<SectionHeader
	title="Recently played"
	description="Picks up where you left off."
	actions={<Button variant="ghost" size="sm">View all</Button>}
/>
<SectionHeader
	size="sm"
	title="Playback"
	description="How tracks start, end and blend into each other."
	actions={<Button variant="ghost" size="sm">Reset</Button>}
/>`}
				>
					<Stack gap={6}>
						<SectionHeader
							titleAs="h3"
							size="lg"
							title="Selected work"
							description="Five projects from the last two years."
							actions={
								<Button variant="ghost" size="sm">
									View all
								</Button>
							}
						/>
						<SectionHeader
							titleAs="h3"
							title="Recently played"
							description="Picks up where you left off."
							actions={
								<Button variant="ghost" size="sm">
									View all
								</Button>
							}
						/>
						<SectionHeader
							titleAs="h3"
							size="sm"
							title="Playback"
							description="How tracks start, end and blend into each other."
							actions={
								<Button variant="ghost" size="sm">
									Reset
								</Button>
							}
						/>
					</Stack>
				</Example>
			</Section>

			<MetaFooter meta={sectionHeaderMeta} />
		</>
	)
}
