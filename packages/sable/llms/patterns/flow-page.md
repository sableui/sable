# FlowPage

A multi-step task on a page of its own (a three-step CSV import): a pinned bar with the way out, the task's name and a Stepper; one question per step in a readable column; a running summary beside it of what has been decided; a pinned foot with Back and the one way forward; and a finished state.

**Intent:** Reach for this for any task a person leaves the app shell to finish in a few ordered steps: an import, onboarding, sending money, creating a project, a checkout. Not for one short form (use AuthPage's column) or for sections that can be visited in any order (use SettingsPage).

## Notes

- The flow leaves the app shell. The bar holds only what the task needs: the exit, the task's name and the position. Navigation would offer ways out that lose the work.
- The Stepper sits in the bar, not above the heading, so it frames every step without being the largest thing on the page. Below lg it gives way to the words "Step 1 of 3".
- Each step's h1 is the question ("Which file?"), not the step's name again. The step name is already in the bar.
- The content is two columns from lg: the step, capped at a readable width, and a summary of what has been chosen so far. A lone 480px column on a 1440px screen reads as unfinished; the summary gives the rest of the page a job. Below lg it stacks under the step.
- The summary shows values, not instructions: the file, the row count, the columns in use, where the records go. Values not yet set stay in the list in muted ink so the list does not jump as it fills.
- The foot is an ActionBar: Back as a ghost button on the start edge, one primary on the end edge, and a line saying what the step will and will not do. It is pinned, so Continue is never below the fold, on any step, at any height. Its top edge shows only while the step scrolls beneath it, and it pads for the phone's home indicator. On a phone the line sits above the buttons.
- The last step's button says what it does with the number ("Import 48 companies"), and the step before it shows the outcome as figures, including what will be left out and why.
- Earlier steps in the Stepper take `onSelect` so they can be reopened; later ones do not, so nothing looks reachable that is not.
- The primary is disabled only while the step has no answer at all (no file). Wrong answers are reported on the step, not by a dead button.
- The finished state replaces the whole flow: what happened in one heading, the one next place to go, and a way to get at anything that was left out.

## Accessibility

- One <main> with one h1 per step; the bar is a <header>, the foot a group named "Import", and the summary an <aside> labelled "This import so far".
- The Stepper is an ordered list with aria-current="step" and a hidden status word on every step; the phone's "Step 1 of 3" says the same in text.
- The close button's accessible name says that closing discards the import.
- Each column's Select is named for the column it maps, so the list reads without the visual arrow.
- The sticky bar and foot are opaque, so content never shows through them. ActionBar sets the page's bottom scroll padding to its own height, so a field reached with Tab stops above the foot.

## Source

```tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { ActionBar, Attachment, Button, Checkbox, FactItem, FactList, Field, FileDropzone, Icon, Region, Row, Select, SelectContent, SelectItem, SelectTrigger, Stack, Stepper, StepperItem } from "@sableui/react"

const steps = ["File", "Columns", "Check"]

const fields = [
	{ value: "name", label: "Company name" },
	{ value: "site", label: "Website" },
	{ value: "owner", label: "Owner" },
	{ value: "city", label: "City" },
	{ value: "skip", label: "Do not import" },
]

// What the file holds: its header, one real value from it, and the field we guessed.
const columns = [
	{ header: "Account", sample: "Oru Kitchen", guess: "name" },
	{ header: "URL", sample: "orukitchen.example", guess: "site" },
	{ header: "Rep", sample: "Mara Lindqvist", guess: "owner" },
	{ header: "Town", sample: "Bristol", guess: "city" },
	{ header: "Legacy ID", sample: "00481", guess: "skip" },
]

const questions = [
	{ title: "Which file?", lead: "A spreadsheet export or the file your last CRM gave you. One company per row." },
	{ title: "Which column is which?", lead: "We matched what we could from the headings. Change any that are wrong." },
	{ title: "Ready to import", lead: "Nothing has been added yet. This is what will happen." },
]

export function FlowPage() {
	const [step, setStep] = useState(0)
	const [file, setFile] = useState<string | null>(null)
	const [mapping, setMapping] = useState<Record<string, string>>(Object.fromEntries(columns.map((c) => [c.header, c.guess])))
	const [update, setUpdate] = useState(true)
	const [done, setDone] = useState(false)

	const mapped = columns.filter((c) => mapping[c.header] !== "skip").length
	const last = step === steps.length - 1
	const question = questions[step]

	// Each step starts at its question: focus goes there, and the page scrolls with it.
	const heading = useRef<HTMLHeadingElement>(null)
	const moved = useRef(false)
	const go = (to: number) => {
		moved.current = true
		if (to < steps.length) setStep(to)
		else setDone(true)
	}
	useEffect(() => {
		if (moved.current) heading.current?.focus()
	}, [step, done])

	if (done) {
		return (
			<main className="flex min-h-dvh flex-col items-center justify-center bg-background p-6">
				<Stack gap={3} align="center" className="max-w-sm text-center">
					<Icon name="circle-check" className="text-4xl text-success" />
					<h1 ref={heading} tabIndex={-1} className="text-heading-2 outline-none">
						48 companies imported
					</h1>
					<p className="text-body-md text-muted-foreground">
						Three that were already here {update ? "have been updated" : "were left as they are"}. Two rows had no name and were left out.
					</p>
					<Row gap={2} justify="center" wrap className="pt-2">
						<Button>See the companies</Button>
						<Button variant="ghost">Download the two rows</Button>
					</Row>
				</Stack>
			</main>
		)
	}

	return (
		<main className="flex min-h-dvh flex-col bg-background">
			{/* The frame: the way out, what this is, and how far along. It never scrolls away. */}
			<header className="sticky top-0 z-10 border-b border-border bg-background">
				<Region max="content" className="flex h-14 items-center gap-3">
					<Button variant="ghost" size="icon-sm" bleed="start" aria-label="Close and discard this import">
						<Icon name="xmark" />
					</Button>
					<p className="min-w-0 truncate text-title-sm">Import companies</p>
					{/* On a phone the step names would crowd the title, so the count says it. */}
					<p className="ms-auto text-body-sm text-muted-foreground lg:hidden">
						Step {step + 1} of {steps.length}
					</p>
					<Stepper current={step} aria-label="Import steps" className="ms-auto hidden w-lg lg:flex">
						{steps.map((title, i) => (
							<StepperItem key={title} title={title} onSelect={i < step ? () => go(i) : undefined} />
						))}
					</Stepper>
				</Region>
			</header>

			<Region max="content" className="flex-1 py-10 lg:py-14">
				<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-16">
					{/* One question a step. The heading is the question, not the step's name again. */}
					<Stack gap={6} className="min-w-0 max-w-xl">
						<Stack gap={1.5}>
							<h1 ref={heading} tabIndex={-1} className="scroll-mt-24 text-heading-2 outline-none">
								{question.title}
							</h1>
							<p className="text-body-lg text-muted-foreground">{question.lead}</p>
						</Stack>

						{step === 0 ? (
							file ? (
								<Attachment
									name={file}
									meta="53 rows, 5 columns"
									icon="file-text"
									actions={
										<Button variant="ghost" size="sm" onClick={() => setFile(null)}>
											Replace
										</Button>
									}
								/>
							) : (
								<Stack gap={3}>
									<FileDropzone
										accept=".csv"
										acceptLabel="a CSV file"
										label="Drop a CSV here or browse"
										description="Up to 10,000 rows. The first row is read as headings."
										onFilesAccepted={(files) => setFile(files[0]?.name ?? "companies.csv")}
									/>
									<p className="text-body-sm text-muted-foreground">
										No file to hand?{" "}
										<Button variant="link" size="sm" onClick={() => setFile("sample-companies.csv")}>
											Try a sample of 53
										</Button>
									</p>
								</Stack>
							)
						) : null}

						{step === 1 ? (
							<ul className="divide-y divide-border border-y border-border">
								{columns.map((column) => (
									<li key={column.header} className="grid grid-cols-[minmax(0,2fr)_auto_minmax(0,3fr)] items-center gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
										<Stack gap={0} className="min-w-0">
											<span className="truncate text-label-md">{column.header}</span>
											<span className="truncate text-body-sm text-muted-foreground">{column.sample}</span>
										</Stack>
										<Icon name="arrow-right" className="text-muted-foreground rtl:-scale-x-100" />
										<Select
											items={fields}
											value={mapping[column.header]}
											onValueChange={(value) => setMapping({ ...mapping, [column.header]: String(value) })}
										>
											<SelectTrigger aria-label={`Field for ${column.header}`} />
											<SelectContent>
												{fields.map((field) => (
													<SelectItem key={field.value} value={field.value}>
														{field.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</li>
								))}
							</ul>
						) : null}

						{step === 2 ? (
							<Stack gap={5}>
								<dl className="grid grid-cols-3 gap-6 border-y border-border py-5">
									<Outcome figure="48" label="new companies" />
									<Outcome figure="3" label="already here" />
									<Outcome figure="2" label="left out, no name" />
								</dl>
								<Field label="Update the 3 that are already here" description="Their owner and city take the file's values. Notes and deals are untouched." orientation="horizontal">
									<Checkbox checked={update} onCheckedChange={(value: boolean) => setUpdate(value)} />
								</Field>
							</Stack>
						) : null}
					</Stack>

					{/* The running record of what has been decided, so the page is never a lone column in a void. */}
					<aside aria-label="This import so far" className="lg:border-s lg:border-border lg:ps-10">
						<Stack gap={4}>
							<h2 className="text-label-md text-muted-foreground">This import</h2>
							<FactList align="end">
								<FactItem term="File" truncate="middle" emptyLabel="Not chosen yet">
									{file}
								</FactItem>
								<FactItem term="Rows" emptyLabel="–">
									{file ? 53 : null}
								</FactItem>
								<FactItem term="Columns used" emptyLabel="–">
									{step > 0 ? `${mapped} of ${columns.length}` : null}
								</FactItem>
								<FactItem term="Goes to">Companies, owned by you</FactItem>
							</FactList>
						</Stack>
					</aside>
				</div>
			</Region>

			{/* The foot holds the two ways on. It stays in view, so Continue is never below the fold. */}
			<ActionBar
				max="content"
				stretch
				label="Import"
				start={
					step > 0 ? (
						<Button variant="ghost" onClick={() => go(step - 1)}>
							Back
						</Button>
					) : null
				}
				note={last ? "You can undo this for 30 days, from Settings." : "Nothing is imported until the last step."}
				// The last step's button says what it does, with the number.
				actions={
					<Button disabled={!file} onClick={() => go(step + 1)}>
						{last ? "Import 48 companies" : "Continue"}
					</Button>
				}
			/>
		</main>
	)
}

function Outcome({ figure, label }: { figure: string; label: string }) {
	return (
		<div className="flex flex-col-reverse gap-1">
			<dt className="text-body-sm text-muted-foreground">{label}</dt>
			<dd className="text-heading-3 tabular-nums">{figure}</dd>
		</div>
	)
}
```
