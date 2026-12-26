import { Button, Field, Icon, Pill, Row, SearchInput, searchInputMeta, Stack } from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const PROJECT_FILTERS = [
	{ id: "all", label: "All" },
	{ id: "products", label: "Products" },
	{ id: "oss", label: "Open source" },
] as const

const POST_TYPES = [
	"Projects",
	"Reports",
	"Standard posts",
	"Messages",
	"Profiles",
]

export function SearchInputPage() {
	const [query, setQuery] = useState("")
	const [filtered, setFiltered] = useState("reports")
	const [project, setProject] = useState<string>("all")
	const [toolbarQuery, setToolbarQuery] = useState("")

	const matches = POST_TYPES.filter((type) =>
		type.toLowerCase().includes(filtered.toLowerCase()),
	)

	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Search Input"
				lede={ledeFor(searchInputMeta)}
			/>

			<Section title="Basic" description="The clear button appears once there's text.">
				<Example
					code={`<Field label="Search posts" className="w-full max-w-80">
  <SearchInput value={query} onValueChange={setQuery} placeholder="Search posts" />
</Field>`}
				>
					<Field label="Search posts" className="w-full max-w-80">
						<SearchInput value={query} onValueChange={setQuery} placeholder="Search posts" />
					</Field>
				</Example>
			</Section>

			<Section title="Live filtering" description="Results narrow as you type.">
				<Example>
					<div className="flex w-full max-w-80 flex-col gap-3">
						<Field label="Filter post types">
							<SearchInput
								value={filtered}
								onValueChange={setFiltered}
								placeholder="Filter results"
							/>
						</Field>
						<ul className="flex flex-col gap-1" aria-live="polite">
							{matches.length > 0 ? (
								matches.map((type) => (
									<li key={type} className="text-body-md text-foreground">
										{type}
									</li>
								))
							) : (
								<li className="text-body-md text-muted-foreground">
									No matches.
								</li>
							)}
						</ul>
					</div>
				</Example>
			</Section>

			<Section title="Uncontrolled" description="With a default value the field tracks its own text.">
				<Example
					code={`<Field label="Search customers" className="w-full max-w-80">
  <SearchInput defaultValue="Morgan" placeholder="Search customers" />
</Field>`}
				>
					<Field label="Search customers" className="w-full max-w-80">
						<SearchInput defaultValue="Morgan" placeholder="Search customers" />
					</Field>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Medium for a form, small for a toolbar, extra small for a tool panel."
			>
				<Example
					code={`<SearchInput size="md" defaultValue="roadmap" aria-label="Search posts" />
<SearchInput size="sm" defaultValue="roadmap" aria-label="Find a project" />
<SearchInput size="xs" defaultValue="roadmap" aria-label="Filter layers" />`}
				>
					<Stack gap={1} className="w-full max-w-80">
						<SearchInput size="md" defaultValue="roadmap" aria-label="Search posts" />
						<SearchInput size="sm" defaultValue="roadmap" aria-label="Find a project" />
						<SearchInput size="xs" defaultValue="roadmap" aria-label="Filter layers" />
					</Stack>
				</Example>
			</Section>

			<Section title="States" description="Error and disabled.">
				<Example>
					<div className="flex w-full max-w-80 flex-col gap-3">
						<Field label="Search posts" error="Search is unavailable right now.">
							<SearchInput aria-invalid placeholder="Search posts" />
						</Field>
						<Field label="Search archive" disabled>
							<SearchInput disabled placeholder="Search archive" />
						</Field>
					</div>
				</Example>
			</Section>

			<Section
				title="Filters with search"
				description="A small field, a large Pill and a small Button share one height."
			>
				<Example
					code={`<Row gap={2} align="center" justify="between" wrap>
  <Row gap={1}>
    <Pill size="lg" selected>All</Pill>
    <Pill size="lg">Products</Pill>
    <Pill size="lg">Open source</Pill>
  </Row>
  <Row gap={1} align="center">
    <SearchInput size="sm" placeholder="Find a project…" aria-label="Find a project" className="max-w-64" />
    <Button size="sm" iconStart={<Icon name="plus" />}>New project</Button>
  </Row>
</Row>`}
				>
					<Row gap={2} align="center" justify="between" wrap className="w-full">
						<Row gap={1}>
							{PROJECT_FILTERS.map((filter) => (
								<Pill
									key={filter.id}
									size="lg"
									selected={project === filter.id}
									onClick={() => setProject(filter.id)}
								>
									{filter.label}
								</Pill>
							))}
						</Row>
						<Row gap={1} align="center">
							<SearchInput
								size="sm"
								value={toolbarQuery}
								onValueChange={setToolbarQuery}
								placeholder="Find a project…"
								aria-label="Find a project"
								className="max-w-64"
							/>
							<Button size="sm" iconStart={<Icon name="plus" />}>
								New project
							</Button>
						</Row>
					</Row>
				</Example>
			</Section>

			<MetaFooter meta={searchInputMeta} />
		</>
	)
}
