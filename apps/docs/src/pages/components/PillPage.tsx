import { Pill, pillMeta, Row, SearchInput } from "@sableui/react"
import { useState } from "react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const FILTERS = ["All", "Projects", "Reports", "Docs"]
const PROJECT_FILTERS = [
	{ id: "all", label: "All" },
	{ id: "products", label: "Products" },
	{ id: "oss", label: "Open source" },
] as const

const TOOLBAR_CODE = `<Row gap={2} align="center" justify="between" wrap>
  <Row gap={1}>
    <Pill size="lg" selected>All</Pill>
    <Pill size="lg">Products</Pill>
    <Pill size="lg">Open source</Pill>
  </Row>
  <SearchInput size="sm" placeholder="Find a project…" aria-label="Find a project" className="max-w-64" />
</Row>`
const TAGS = [
	{ label: "Design", tone: "blue" },
	{ label: "Research", tone: "teal" },
	{ label: "Marketing", tone: "orange" },
	{ label: "Launch", tone: "purple" },
] as const

export function PillPage() {
	const [selected, setSelected] = useState("All")
	const [tags, setTags] = useState<string[]>(["Design"])
	const [project, setProject] = useState<string>("all")
	const [query, setQuery] = useState("")
	const toggle = (tag: string) => setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]))

	return (
		<>
			<PageHeader eyebrow="Components" title="Pill" lede={ledeFor(pillMeta)} />

			<ComponentPlayground meta={pillMeta} />

			<Section title="Basic" description="A row of choices. The chosen one fills in.">
				<Example>
					<Row gap={1}>
						{FILTERS.map((filter) => (
							<Pill
								key={filter}
								selected={selected === filter}
								onClick={() => setSelected(filter)}
							>
								{filter}
							</Pill>
						))}
					</Row>
				</Example>
			</Section>

			<Section
				title="Tag colors"
				description="A palette tone colors each chip by category: a wash at rest, solid once chosen."
			>
				<Example
					code={`<Pill tone="blue" selected>Design</Pill>
<Pill tone="teal">Research</Pill>
<Pill tone="orange">Marketing</Pill>`}
				>
					<Row gap={1}>
						{TAGS.map((tag) => (
							<Pill key={tag.label} tone={tag.tone} selected={tags.includes(tag.label)} onClick={() => toggle(tag.label)}>
								{tag.label}
							</Pill>
						))}
					</Row>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Large for a toolbar, medium for a row of its own, small under content."
			>
				<Example
					code={`<Pill size="lg">Large</Pill>
<Pill size="md">Medium</Pill>
<Pill size="sm">Small</Pill>`}
				>
					<Row gap={1} align="center">
						<Pill size="lg">Large</Pill>
						<Pill size="md">Medium</Pill>
						<Pill size="sm">Small</Pill>
					</Row>
				</Example>
			</Section>

			<Section
				title="Filters with search"
				description="Beside a small search field, use the large pill: they share one height."
			>
				<Example code={TOOLBAR_CODE}>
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
						<SearchInput
							size="sm"
							value={query}
							onValueChange={setQuery}
							placeholder="Find a project…"
							aria-label="Find a project"
							className="max-w-64"
						/>
					</Row>
				</Example>
			</Section>

			<MetaFooter meta={pillMeta} />
		</>
	)
}
