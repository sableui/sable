import {
	Accordion,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
	Button,
	CodeBlock,
	Field,
	Icon,
	Input,
} from "@sableui/react"
import { FOUNDATIONS } from "@sableui/react/foundations"
import { useEffect, useState } from "react"
import { Section } from "./docs-ui"
import { hrefFor } from "../lib/router"

// Most foundations share a slug with their page. Component checks have
// their own destinations even though the CLI lists them together.
const pages: Record<string, string> = {
	color: "colors",
	spacing: "dimensions",
	surfaces: "elevation",
	"hand-rolled-control": "switch",
	"lookalike-control": "button",
	"destructive-item-ink": "menu",
	"native-ui-import": "ios-prototype",
	"unnamed-navigation": "side-nav",
	"multiple-current-pages": "side-nav",
	"manual-button-spinner": "button",
}
export const rules = FOUNDATIONS.flatMap(foundation =>
	foundation.details.flatMap(detail => {
		if (!detail.lintId) return []
		const page = pages[detail.lintId] ?? pages[foundation.slug] ?? foundation.slug
		const group = foundation.slug === "guardrails" ? "Components" : foundation.title
		return [{ ...detail, id: detail.lintId, group, page }]
	}),
)
type Rule = (typeof rules)[number]

// The two inputs share a value so the loss of a visible label is apparent
// as soon as someone types. Both demo controls stay named for assistive tech.
function FieldPreview({ rule }: { rule: Rule }) {
	const [value, setValue] = useState("Nova Reed")
	const input = { value, onChange: (event: React.ChangeEvent<HTMLInputElement>) => setValue(event.target.value) }
	return (
		<>
			<p className="text-body-sm text-muted-foreground">Edit either field to compare the labels.</p>
			<div className="grid gap-4 sm:grid-cols-2">
				<ComparisonSide rule={rule} corrected={false}>
					<Input {...input} placeholder="Display name" aria-label="Display name without a visible label" />
				</ComparisonSide>
				<ComparisonSide rule={rule} corrected>
					<Field label="Display name" className="w-full">
						<Input {...input} placeholder="Nova Reed" />
					</Field>
				</ComparisonSide>
			</div>
		</>
	)
}

// Use inert specimens for controls whose only purpose here is comparison.
// Never mount an inaccessible live control or restrict the actual viewport.
function specimen(id: string, corrected: boolean) {
	switch (id) {
		case "unnamed-icon-button":
			return (
				<div className="flex items-center gap-4">
					<div inert>
						<Button size="icon" aria-label="Close"><Icon name="xmark" /></Button>
					</div>
					<span className="text-body-sm text-muted-foreground">
						{corrected ? "“Close, button”" : "“Button”"}
					</span>
				</div>
			)
		case "text-opacity":
			return (
				<div className="grid gap-1 text-start">
					<span className="text-label-lg">Invoice sent</span>
					<span className={corrected ? "text-caption text-muted-foreground" : "text-foreground opacity-60"}>Updated 2m ago</span>
				</div>
			)
		case "faded-focus-ring":
			return (
				<div inert className="relative">
					<Button variant="secondary">Save changes</Button>
					<span className={`pointer-events-none absolute -inset-0.5 rounded-full ring-2 ring-ring ${corrected ? "" : "opacity-40"}`} />
				</div>
			)
		case "highlight-as-ink":
			return corrected
				? <span className="rounded-sm bg-highlight px-2 py-1 text-label-md text-highlight-foreground">New release</span>
				: <span className="text-label-md" style={{ color: "var(--highlight)" }}>New release</span>
		case "decomposed-type":
			return <span className={corrected ? "text-label-md" : "text-sm"} style={corrected ? undefined : { fontWeight: 500 }}>Owner</span>
		case "component-font-size":
			return (
				<div inert>
					{corrected ? <Button size="sm">Export</Button> : <Button><span style={{ fontSize: 13 }}>Export</span></Button>}
				</div>
			)
		case "floating-surface":
			return (
				<div className={`grid w-full max-w-52 gap-2 rounded-md p-3 text-body-sm shadow-lg ${corrected ? "bg-popover text-popover-foreground" : "bg-card text-card-foreground"}`}>
					<span>Rename</span><span>Duplicate</span><span>Archive</span>
				</div>
			)
		default:
			return null
	}
}

function ComparisonSide({ rule, corrected, children }: {
	rule: Rule
	corrected: boolean
	children?: React.ReactNode
}) {
	const preview = children ?? specimen(rule.id, corrected)
	return (
		<div className="flex min-w-0 flex-col gap-3">
			<div className="flex items-center gap-1.5 text-label-md text-foreground">
				<Icon name={corrected ? "check" : "xmark"} className={corrected ? "text-success" : "text-destructive"} />
				{corrected ? "Passes" : "Fails"}
			</div>
			{preview && (
				<div className="flex min-h-32 items-center justify-center rounded-md bg-muted/40 p-5 text-foreground">
					<div className="flex w-full max-w-xs justify-center">{preview}</div>
				</div>
			)}
			<CodeBlock
				className="min-w-0 flex-1 [&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]"
				code={corrected ? rule.after : rule.before}
				showCopy={corrected}
			/>
		</div>
	)
}

function RuleItem({ rule }: { rule: Rule }) {
	return (
		<AccordionItem value={rule.id} id={rule.id} className="scroll-mt-24">
			<AccordionTrigger>
				<span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
					{rule.title}
					<code className="text-mono-caption text-muted-foreground">{rule.id}</code>
				</span>
			</AccordionTrigger>
			<AccordionPanel>
				<div className="grid min-w-0 gap-4 pb-3">
					<p className="max-w-(--measure-prose) text-pretty">{rule.why}</p>
					{rule.id === "unlabeled-field" ? <FieldPreview rule={rule} /> : (
						<div className="grid gap-4 sm:grid-cols-2">
							<ComparisonSide rule={rule} corrected={false} />
							<ComparisonSide rule={rule} corrected />
						</div>
					)}
				</div>
			</AccordionPanel>
		</AccordionItem>
	)
}

export function GuardrailSection({ page }: { page: string }) {
	const local = rules.filter(rule => rule.page === page)
	const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : ""
	const linked = local.find(rule => rule.id === hash)
	useEffect(() => {
		if (!linked) return
		// The route loads lazily, after native fragment navigation has run.
		const frame = requestAnimationFrame(() => {
			const item = document.getElementById(linked.id)
			item?.scrollIntoView({ block: "start" })
			item?.querySelector("button")?.focus({ preventScroll: true })
		})
		return () => cancelAnimationFrame(frame)
	}, [linked])
	if (!local.length) return null
	return (
		<Section title="Guardrails">
			<Accordion multiple defaultValue={[linked?.id ?? local[0].id]}>
				{local.map(rule => <RuleItem key={rule.id} rule={rule} />)}
			</Accordion>
			<a className="w-fit text-label-md underline underline-offset-4" href={hrefFor("guardrails")}>
				Browse all lint rules
			</a>
		</Section>
	)
}
