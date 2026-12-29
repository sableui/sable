import additional from "../generated/guardrail-notes.json"
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger, Button, Grid, CodeBlock, Icon, Pill, SearchInput } from "@sableui/react"
import { useState } from "react"
import { PageHeader, Section } from "../components/docs-ui"
import { rules } from "../components/GuardrailSection"
import { hrefFor } from "../lib/router"

const groups = [...new Set(rules.map(rule => rule.group)), "Other checks"]

export function GuardrailsPage() {
	const [query, setQuery] = useState("")
	const [category, setCategory] = useState("All")
	const search = query.trim().toLowerCase()
	const notes = additional.filter(rule => (category === "All" || category === "Other checks") &&
		[rule.id, rule.why].some(text => text.toLowerCase().includes(search)))
	const matches = rules.filter(rule =>
		(category === "All" || rule.group === category) &&
		[rule.id, rule.group, rule.page, rule.title, rule.why, rule.before, rule.after].some(value => value.toLowerCase().includes(search)),
	)
	return (
		<>
			<PageHeader
				title="Guardrails"
				lede={`Search ${rules.length + additional.length} lint checks. Follow a link to compare a mistake with its fix in the relevant guide.`}
			/>
			<div className="grid gap-4">
				<div className="flex flex-wrap items-center gap-3">
					<SearchInput
						aria-label="Search lint rules"
						placeholder="Search by rule, component or class"
						value={query}
						onValueChange={setQuery}
						className="min-w-0 flex-1 basis-64"
					/>
					<CodeBlock code="pnpm exec sable-lint" prompt="$" />
				</div>
				<div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-1.5">
					{["All", ...groups].map(group => (
						<Pill key={group} size="sm" selected={category === group} onClick={() => setCategory(group)}>
							{group}
						</Pill>
					))}
				</div>
				<span role="status" className="sr-only">{matches.length + notes.length} matching rules</span>
			</div>
			{matches.length + notes.length ? (
				<Grid minItemWidth="28rem" className="mt-12 items-start gap-x-12 gap-y-10">
					{groups.map(group => {
						const results = matches.filter(rule => rule.group === group)
						if (!results.length) return null
						return (
							<section key={group} className="min-w-0">
								<h2 className="mb-3 text-heading-4">{group}</h2>
								<ul>
									{results.map(rule => (
										<li key={rule.id} className="border-b border-border">
											<a href={hrefFor(`${rule.page}#${rule.id}`)}
												className="flex items-center gap-3 rounded-sm py-3 text-foreground motion-interactive hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring">
												<span className="flex min-w-0 flex-1 flex-col gap-1 text-label-lg sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
													{rule.title}
													<code className="text-mono-caption text-muted-foreground">{rule.id}</code>
												</span>
												<Icon name="chevron-right" />
											</a>
										</li>
									))}
								</ul>
							</section>
						)
					})}
					{notes.length > 0 && (
						<section className="min-w-0">
							<h2 className="mb-3 text-heading-4">Other checks</h2>
							<Accordion multiple>
								{notes.map(note => (
									<AccordionItem key={note.id} value={note.id}>
										<AccordionTrigger>{note.id}</AccordionTrigger>
										<AccordionPanel className="[overflow-wrap:anywhere]">{note.why}</AccordionPanel>
									</AccordionItem>
								))}
							</Accordion>
						</section>
					)}
				</Grid>
			) : (
				<div className="mt-10 flex flex-wrap items-center gap-3">
					<p className="text-body-md">No rules match these filters.</p>
					<Button variant="secondary" size="sm" onClick={() => { setQuery(""); setCategory("All") }}>Clear filters</Button>
				</div>
			)}
			<Section title="Run the checks">
				<p>Run the command in your project folder. List every check with pnpm exec sable-lint --rules. By default, Sable checks the src directory and HTML files at the project root. You can also pass specific files and folders.</p>
				<CodeBlock prompt="$" code="pnpm exec sable-lint src index.html" />
				<p>For a necessary exception, give the rule ID and a reason on the line above the code. The check still applies everywhere else.</p>
				<CodeBlock code={`// design-lint-disable-next-line raw-control-height -- The chart key matches a fixed-size marker.
<div className="h-[24px]" />`} />
			</Section>
			<Section title="Check in a browser" description="Source checks can miss values supplied at runtime. Try these examples, then repeat the checks in your app.">
				<p>
					Tab through <a href="/side-nav" className="underline underline-offset-4">Side Nav</a> and check that the focus ring stays visible at both ends.
					On a phone, focus each <a href="/input" className="underline underline-offset-4">Input</a> and check the text size in both densities.
				</p>
				<p>
					Try the same action twice while a <a href="/button" className="underline underline-offset-4">Button</a> is saving.
					Compare the loading and loaded views in <a href="/skeleton" className="underline underline-offset-4">Skeleton</a> with an image still on the way.
				</p>
			</Section>
		</>
	)
}
